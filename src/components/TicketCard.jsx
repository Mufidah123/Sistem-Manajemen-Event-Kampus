import QRCode from 'qrcode';

// Tiket peserta: kode + QR Code yang dipindai penyelenggara saat presensi.
// Isi QR = kode tiket (teks biasa), sehingga bisa juga diketik manual sebagai cadangan.
export default async function TicketCard({ code }) {
  const src = await QRCode.toDataURL(code, {
    width: 360,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#273469', light: '#ffffff' },
  });

  return (
    <div className="my-3 rounded-xl border-2 border-dashed border-steel bg-mist p-3.5 text-center">
      <div className="text-sm text-muted">Kode Tiket</div>
      <div className="font-mono text-[1.05rem] font-extrabold tracking-wide text-navy">{code}</div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={`QR Code tiket ${code}`}
        width={180}
        height={180}
        className="mx-auto mt-3 size-[180px] rounded-lg bg-white p-1.5"
      />
      <p className="mb-0 mt-2 text-sm text-muted">Tunjukkan QR Code ini kepada panitia untuk presensi.</p>
    </div>
  );
}
