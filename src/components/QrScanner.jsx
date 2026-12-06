'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import jsQR from 'jsqr';
import { scanCheckin } from '@/app/actions/kehadiran';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Heading } from '@/components/ui/Layout';
import { cn } from '@/lib/cn';

const SCAN_INTERVAL_MS = 120;
const SAME_CODE_COOLDOWN_MS = 5000;

// Pemindai QR Code tiket memakai kamera (getUserMedia + jsQR) untuk check-in otomatis.
export default function QrScanner({ eventId }) {
  const router = useRouter();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(0);
  const busyRef = useRef(false);
  const lastRef = useRef({ code: '', at: 0 });
  const handleRef = useRef(null);

  const [active, setActive] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function handleCode(raw) {
    const code = String(raw).trim();
    const now = Date.now();
    if (!code || busyRef.current) return;
    if (lastRef.current.code === code && now - lastRef.current.at < SAME_CODE_COOLDOWN_MS) return;

    busyRef.current = true;
    lastRef.current = { code, at: now };
    try {
      const res = await scanCheckin(eventId, code);
      setResult({ ...res, at: now });
      if (res.ok) router.refresh();
      navigator.vibrate?.(res.ok ? 80 : [60, 40, 60]);
    } catch {
      setResult({ ok: false, message: 'Gagal menghubungi server. Coba lagi.', at: now });
    } finally {
      busyRef.current = false;
      lastRef.current.at = Date.now();
    }
  }

  useEffect(() => {
    handleRef.current = handleCode;
  });

  function stop() {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActive(false);
  }

  async function start() {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Kamera tidak tersedia. Buka lewat HTTPS (atau localhost), atau gunakan input kode manual.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      setActive(true);

      let last = 0;
      const loop = (ts) => {
        rafRef.current = requestAnimationFrame(loop);
        if (ts - last < SCAN_INTERVAL_MS) return;
        last = ts;
        const v = videoRef.current;
        const c = canvasRef.current;
        if (!v || !c || v.readyState < 2 || !v.videoWidth) return;

        const scale = Math.min(1, 480 / v.videoWidth);
        const w = Math.round(v.videoWidth * scale);
        const h = Math.round(v.videoHeight * scale);
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(v, 0, 0, w, h);
        const img = ctx.getImageData(0, 0, w, h);
        const code = jsQR(img.data, w, h, { inversionAttempts: 'dontInvert' });
        if (code?.data) handleRef.current?.(code.data);
      };
      rafRef.current = requestAnimationFrame(loop);
    } catch (e) {
      stop();
      setError(
        e?.name === 'NotAllowedError'
          ? 'Izin kamera ditolak. Izinkan akses kamera pada browser, lalu coba lagi.'
          : 'Kamera tidak dapat diakses.'
      );
    }
  }

  useEffect(() => stop, []); // matikan kamera saat komponen dilepas

  return (
    <Card className="print:hidden">
      <Heading as="h3">Presensi dengan QR Code</Heading>
      <p className="mb-3 text-sm text-muted">
        Arahkan kamera ke QR Code pada tiket peserta. Check-in tercatat otomatis.
      </p>

      <div
        className={cn(
          'relative mx-auto mb-3 aspect-square w-full max-w-[320px] overflow-hidden rounded-xl bg-ink',
          !active && 'hidden'
        )}
      >
        <video ref={videoRef} autoPlay muted playsInline className="size-full object-cover" />
        <span className="pointer-events-none absolute inset-x-[10%] h-0.5 animate-scan rounded bg-star shadow-[0_0_12px_var(--color-star)]" />
      </div>
      <canvas ref={canvasRef} className="hidden" />

      <Button type="button" variant={active ? 'outline' : 'primary'} onClick={active ? stop : start}>
        {active ? 'Hentikan Kamera' : 'Mulai Pindai'}
      </Button>

      {error && (
        <div role="alert" className="mt-3 rounded-[10px] border border-bad-line bg-bad-bg px-4 py-3 font-medium text-bad">
          {error}
        </div>
      )}
      {result && (
        <div
          key={result.at}
          role="status"
          className={cn(
            'mt-3 animate-pop rounded-[10px] border px-4 py-3 font-medium',
            !result.ok
              ? 'border-bad-line bg-bad-bg text-bad'
              : result.already
                ? 'border-warn-bg bg-warn-bg text-warn'
                : 'border-ok-line bg-ok-bg text-ok'
          )}
        >
          {result.message}
        </div>
      )}
    </Card>
  );
}
