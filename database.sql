-- ============================================================================
-- BASIS DATA : SISTEM MANAJEMEN EVENT KAMPUS
-- DBMS       : PostgreSQL (Kompatibel dengan PostgreSQL 13+)
-- Deskripsi  : Skrip DDL (Struktur Tabel, Relasi, Constraint, Index) dan DML
--              (Data Awal / Dummy Data) sesuai rancangan BAB III.
-- ============================================================================

CREATE DATABASE manajemen_event;
-- (Setelah membuat database, sambungkan ke manajemen_event sebelum menjalankan sisa skrip.)

-- Menghapus tabel jika sudah ada (urut dari tabel anak ke tabel induk)
DROP TABLE IF EXISTS ulasan CASCADE;
DROP TABLE IF EXISTS kehadiran CASCADE;
DROP TABLE IF EXISTS pendaftaran CASCADE;
DROP TABLE IF EXISTS events CASCADE;
DROP TABLE IF EXISTS kategori_event CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================================================
-- 1. TABEL MASTER: users
-- ============================================================================
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    nama_lengkap VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    nim_nip VARCHAR(30) UNIQUE,
    no_telepon VARCHAR(20),
    instansi_prodi VARCHAR(100),
    role VARCHAR(20) NOT NULL DEFAULT 'peserta'
        CONSTRAINT chk_users_role CHECK (role IN ('admin', 'penyelenggara', 'peserta')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE users IS 'Menyimpan data akun dan profil seluruh pengguna sistem (admin, penyelenggara, peserta).';

-- ============================================================================
-- 2. TABEL MASTER: kategori_event
-- ============================================================================
CREATE TABLE kategori_event (
    kategori_id SERIAL PRIMARY KEY,
    nama_kategori VARCHAR(50) NOT NULL UNIQUE,
    deskripsi TEXT
);

COMMENT ON TABLE kategori_event IS 'Menyimpan data master kategori kegiatan kampus.';

-- ============================================================================
-- 3. TABEL UTAMA: events
-- ============================================================================
CREATE TABLE events (
    event_id SERIAL PRIMARY KEY,
    penyelenggara_id INT NOT NULL,
    kategori_id INT NOT NULL,
    judul_event VARCHAR(150) NOT NULL,
    deskripsi TEXT NOT NULL,
    lokasi VARCHAR(150) NOT NULL,
    tanggal_mulai TIMESTAMP NOT NULL,
    tanggal_selesai TIMESTAMP NOT NULL,
    kuota INT NOT NULL CONSTRAINT chk_events_kuota CHECK (kuota > 0),
    status_event VARCHAR(20) NOT NULL DEFAULT 'draft'
        CONSTRAINT chk_events_status CHECK (status_event IN ('draft', 'dibuka', 'ditutup', 'selesai')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_events_tanggal CHECK (tanggal_selesai >= tanggal_mulai),
    CONSTRAINT fk_events_penyelenggara FOREIGN KEY (penyelenggara_id)
        REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_events_kategori FOREIGN KEY (kategori_id)
        REFERENCES kategori_event(kategori_id) ON UPDATE CASCADE ON DELETE RESTRICT
);

COMMENT ON TABLE events IS 'Menyimpan informasi kegiatan kampus yang dikelola oleh penyelenggara.';

-- ============================================================================
-- 4. TABEL TRANSAKSI: pendaftaran
-- ============================================================================
CREATE TABLE pendaftaran (
    pendaftaran_id SERIAL PRIMARY KEY,
    event_id INT NOT NULL,
    peserta_id INT NOT NULL,
    kode_tiket VARCHAR(30) NOT NULL UNIQUE,
    tanggal_daftar TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status_pendaftaran VARCHAR(20) NOT NULL DEFAULT 'terdaftar'
        CONSTRAINT chk_pendaftaran_status CHECK (status_pendaftaran IN ('terdaftar', 'dibatalkan')),
    CONSTRAINT uq_pendaftaran_peserta_event UNIQUE (event_id, peserta_id),
    CONSTRAINT fk_pendaftaran_event FOREIGN KEY (event_id)
        REFERENCES events(event_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_pendaftaran_peserta FOREIGN KEY (peserta_id)
        REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT
);

COMMENT ON TABLE pendaftaran IS 'Mencatat transaksi pendaftaran peserta pada suatu event dan mencegah pendaftaran ganda.';

-- ============================================================================
-- 5. TABEL TRANSAKSI: kehadiran
-- ============================================================================
CREATE TABLE kehadiran (
    kehadiran_id SERIAL PRIMARY KEY,
    pendaftaran_id INT NOT NULL UNIQUE,
    diverifikasi_oleh INT,
    status_kehadiran VARCHAR(20) NOT NULL DEFAULT 'tidak_hadir'
        CONSTRAINT chk_kehadiran_status CHECK (status_kehadiran IN ('hadir', 'tidak_hadir')),
    waktu_checkin TIMESTAMP,
    keterangan VARCHAR(255),
    CONSTRAINT fk_kehadiran_pendaftaran FOREIGN KEY (pendaftaran_id)
        REFERENCES pendaftaran(pendaftaran_id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_kehadiran_verifikator FOREIGN KEY (diverifikasi_oleh)
        REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE SET NULL
);

COMMENT ON TABLE kehadiran IS 'Mencatat status dan verifikasi presensi peserta pada saat kegiatan berlangsung.';

-- ============================================================================
-- 6. TABEL TRANSAKSI: ulasan  (fitur Rating & Ulasan Event)
-- ============================================================================
-- Satu ulasan per pendaftaran (UNIQUE pendaftaran_id) => satu peserta hanya bisa
-- memberi satu ulasan per event, dan hanya peserta yang benar-benar terdaftar.
-- Syarat "harus hadir" dan "event sudah selesai" divalidasi di aplikasi.
CREATE TABLE ulasan (
    ulasan_id SERIAL PRIMARY KEY,
    pendaftaran_id INT NOT NULL UNIQUE,
    rating SMALLINT NOT NULL
        CONSTRAINT chk_ulasan_rating CHECK (rating BETWEEN 1 AND 5),
    komentar TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ulasan_pendaftaran FOREIGN KEY (pendaftaran_id)
        REFERENCES pendaftaran(pendaftaran_id) ON UPDATE CASCADE ON DELETE CASCADE
);

COMMENT ON TABLE ulasan IS 'Menyimpan rating (1-5) dan ulasan peserta terhadap event yang telah diikuti.';

-- ============================================================================
-- INDEXING (Optimasi Pencarian, Filter, dan JOIN)
-- ============================================================================
CREATE INDEX idx_events_penyelenggara ON events(penyelenggara_id);
CREATE INDEX idx_events_kategori ON events(kategori_id);
CREATE INDEX idx_events_status_tanggal ON events(status_event, tanggal_mulai);
CREATE INDEX idx_pendaftaran_event ON pendaftaran(event_id);
CREATE INDEX idx_pendaftaran_peserta ON pendaftaran(peserta_id);
CREATE INDEX idx_kehadiran_verifikator ON kehadiran(diverifikasi_oleh);

-- ============================================================================
-- DATA AWAL (DUMMY DATA UNTUK PENGUJIAN & DEMONSTRASI)
-- ============================================================================

-- 1. Data Awal users (user_id 1 s.d. 8)
--    Kata sandi SEMUA akun dummy: password123
INSERT INTO users (nama_lengkap, email, password_hash, nim_nip, no_telepon, instansi_prodi, role) VALUES
('Admin Sistem Kampus', 'admin@kampus-dummy.ac.id', '$2b$10$YvUVuY9R8yTR3djOzFNRa.6fr/WWqVtMjF9lmZgriLqDonvQypi5m', '198501012010011001', '081200000001', 'UPT Teknologi Informasi', 'admin'),
('Himpunan Mahasiswa Informatika', 'hmif@kampus-dummy.ac.id', '$2b$10$YvUVuY9R8yTR3djOzFNRa.6fr/WWqVtMjF9lmZgriLqDonvQypi5m', 'ORG-HMIF-01', '081200000002', 'Teknik Informatika', 'penyelenggara'),
('BEM Fakultas Teknik', 'bemft@kampus-dummy.ac.id', '$2b$10$YvUVuY9R8yTR3djOzFNRa.6fr/WWqVtMjF9lmZgriLqDonvQypi5m', 'ORG-BEMFT-02', '081200000003', 'Fakultas Teknik', 'penyelenggara'),
('Andi Pratama', 'andi.pratama@mhs-dummy.ac.id', '$2b$10$YvUVuY9R8yTR3djOzFNRa.6fr/WWqVtMjF9lmZgriLqDonvQypi5m', '220101001', '081200000004', 'Teknik Informatika', 'peserta'),
('Siti Rahmawati', 'siti.rahma@mhs-dummy.ac.id', '$2b$10$YvUVuY9R8yTR3djOzFNRa.6fr/WWqVtMjF9lmZgriLqDonvQypi5m', '220101002', '081200000005', 'Sistem Informasi', 'peserta'),
('Budi Santoso', 'budi.santoso@mhs-dummy.ac.id', '$2b$10$YvUVuY9R8yTR3djOzFNRa.6fr/WWqVtMjF9lmZgriLqDonvQypi5m', '220102015', '081200000006', 'Teknik Elektro', 'peserta'),
('Dewi Lestari', 'dewi.lestari@mhs-dummy.ac.id', '$2b$10$YvUVuY9R8yTR3djOzFNRa.6fr/WWqVtMjF9lmZgriLqDonvQypi5m', '230101010', '081200000007', 'Teknik Informatika', 'peserta'),
('Rizky Maulana', 'rizky.maulana@mhs-dummy.ac.id', '$2b$10$YvUVuY9R8yTR3djOzFNRa.6fr/WWqVtMjF9lmZgriLqDonvQypi5m', '230103022', '081200000008', 'Teknik Sipil', 'peserta');

-- 2. Data Awal kategori_event (kategori_id 1 s.d. 5)
INSERT INTO kategori_event (nama_kategori, deskripsi) VALUES
('Seminar', 'Kegiatan pemaparan materi akademik, teknologi, atau isu terkini oleh narasumber ahli.'),
('Workshop', 'Pelatihan praktis berbasis praktik langsung untuk meningkatkan keterampilan teknis mahasiswa.'),
('Webinar', 'Seminar daring interaktif yang dilaksanakan melalui platform konferensi video.'),
('Lomba', 'Kompetisi akademik, inovasi teknologi, maupun kreativitas antar mahasiswa.'),
('Pengabdian Masyarakat', 'Kegiatan sosial dan penerapan ilmu pengetahuan kepada masyarakat sekitar kampus.');

-- 3. Data Awal events (event_id 1 s.d. 4)
INSERT INTO events (penyelenggara_id, kategori_id, judul_event, deskripsi, lokasi, tanggal_mulai, tanggal_selesai, kuota, status_event) VALUES
(2, 1, 'Seminar Nasional Kecerdasan Buatan 2026', 'Membahas perkembangan AI generatif dan peluang riset mahasiswa di era digital.', 'Auditorium Utama Gedung Rektorat', '2026-11-10 08:30:00', '2026-11-10 12:30:00', 150, 'selesai'),
(2, 2, 'Workshop Full-Stack Web dengan Laravel & PostgreSQL', 'Pelatihan intensif membangun REST API Laravel yang terintegrasi dengan PostgreSQL.', 'Laboratorium Komputasi Terpadu Lt. 3', '2026-12-15 09:00:00', '2026-12-15 15:00:00', 40, 'dibuka'),
(3, 4, 'Hackathon Inovasi Kampus Hijau', 'Kompetisi pengembangan solusi digital ramah lingkungan selama 24 jam.', 'Aula Fakultas Teknik', '2026-12-20 08:00:00', '2026-12-21 14:00:00', 80, 'dibuka'),
(3, 3, 'Webinar Persiapan Karier & Magang Industri', 'Sesi berbagi pengalaman rekrutmen dan penyusunan portofolio bersama praktisi industri.', 'Zoom Meeting (Tautan dibagikan H-1)', '2027-01-12 13:00:00', '2027-01-12 15:30:00', 200, 'draft');

-- 4. Data Awal pendaftaran (pendaftaran_id 1 s.d. 6)
INSERT INTO pendaftaran (event_id, peserta_id, kode_tiket, tanggal_daftar, status_pendaftaran) VALUES
(1, 4, 'TKT-EVT1-2026001', '2026-11-01 10:15:00', 'terdaftar'),
(1, 5, 'TKT-EVT1-2026002', '2026-11-02 14:20:00', 'terdaftar'),
(1, 6, 'TKT-EVT1-2026003', '2026-11-03 09:05:00', 'terdaftar'),
(2, 4, 'TKT-EVT2-2026001', '2026-12-01 11:00:00', 'terdaftar'),
(2, 7, 'TKT-EVT2-2026002', '2026-12-02 16:45:00', 'terdaftar'),
(2, 8, 'TKT-EVT2-2026003', '2026-12-03 08:30:00', 'dibatalkan');

-- 5. Data Awal kehadiran (untuk event yang sudah selesai / sedang diverifikasi)
INSERT INTO kehadiran (pendaftaran_id, diverifikasi_oleh, status_kehadiran, waktu_checkin, keterangan) VALUES
(1, 2, 'hadir', '2026-11-10 08:15:00', 'Hadir tepat waktu dan melakukan registrasi ulang.'),
(2, 2, 'hadir', '2026-11-10 08:25:00', 'Hadir di sesi utama.'),
(3, 2, 'tidak_hadir', NULL, 'Tidak hadir tanpa keterangan hingga acara selesai.');

-- 6. Data Awal ulasan (hanya peserta yang hadir pada event yang sudah selesai)
INSERT INTO ulasan (pendaftaran_id, rating, komentar) VALUES
(1, 5, 'Materi sangat relevan dan narasumbernya inspiratif. Pengaturan acara rapi.'),
(2, 4, 'Sesi tanya jawab seru, hanya saja ruangan agak penuh.');
