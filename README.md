# Sistem Manajemen Event Kampus

Aplikasi web berbasis **Next.js (App Router)** dan **PostgreSQL** untuk mengelola kegiatan atau event kampus secara terpusat. Sistem ini menyediakan fitur publikasi event, pendaftaran peserta, pembuatan tiket, pencatatan kehadiran menggunakan kode tiket maupun QR Code, pemberian ulasan dan rating, serta rekapitulasi laporan evaluasi event.

---

## Fitur Utama

### 1. Autentikasi dan Manajemen Pengguna
- Registrasi akun peserta baru melalui halaman `/register`.
- Login pengguna melalui halaman `/login`.
- Pengelolaan profil pengguna melalui halaman `/profile`.
- Pembatasan akses berdasarkan sesi, JWT, dan peran pengguna menggunakan middleware.

### 2. Katalog Event dan Pencarian
- Menampilkan daftar event kampus pada halaman beranda (`/`) dan katalog event (`/events`).
- Pencarian event berdasarkan kata kunci.
- Filter event berdasarkan kategori dan status.
- Menampilkan detail event, termasuk jadwal, lokasi, kuota, dan ulasan melalui halaman `/events/[id]`.

### 3. Pendaftaran, Tiket, dan Ulasan Peserta
- Pendaftaran peserta ke event yang tersedia.
- Pembuatan kode tiket unik setelah pendaftaran berhasil.
- Melihat riwayat pendaftaran melalui halaman `/riwayat`.
- Menampilkan kartu tiket (`TicketCard`) dan status kehadiran.
- Memberikan rating dan ulasan setelah mengikuti event.

### 4. Dashboard Admin dan Panitia
- Mengelola data event melalui fitur CRUD (Create, Read, Update, Delete).
- Mengelola daftar peserta pada setiap event.
- Memvalidasi kehadiran peserta melalui kode tiket atau pemindaian QR Code.
- Mengelola akun dan peran pengguna.

### 5. Laporan dan Rekapitulasi
- Menampilkan ringkasan statistik event dan peserta.
- Menyajikan jumlah pendaftar dan tingkat kehadiran.
- Menampilkan distribusi rating dan ulasan peserta.
- Menyediakan fitur cetak laporan evaluasi event.

---

## Teknologi yang Digunakan

| Komponen | Teknologi |
|---|---|
| Frontend | React, JavaScript/JSX, CSS |
| Framework | Next.js (App Router) |
| Backend/API | Next.js Server Actions dan Route Handlers |
| Database | PostgreSQL |
| Autentikasi | JWT |
| Password Hashing | Password Hashing |
| Runtime | Node.js |
| Package Manager | npm |
| Code Linting | ESLint |

---

## Struktur Direktori

```text
sistem-manajemen-event-kampus/
├── database.sql
├── .env.local.example
├── src/
│   ├── app/
│   │   ├── actions/              # Server Actions
│   │   ├── api/
│   │   │   └── laporan/[id]/     # API laporan event
│   │   ├── dashboard/            # Halaman dashboard admin/panitia
│   │   ├── events/               # Katalog dan detail event
│   │   ├── login/                # Halaman login
│   │   ├── register/             # Halaman registrasi
│   │   ├── profile/              # Halaman profil pengguna
│   │   └── riwayat/              # Riwayat pendaftaran dan tiket
│   ├── components/               # Komponen antarmuka
│   ├── lib/                      # Database, autentikasi, dan helper
│   ├── middleware.js             # Middleware autentikasi
│   └── scripts/
│       └── hash-password.cjs     # Utilitas hash password
└── README.md
```

---

## Instalasi dan Menjalankan Proyek

### 1. Prasyarat

Pastikan perangkat telah memiliki:
- Node.js (disarankan versi 18 atau lebih baru).
- npm.
- PostgreSQL.
- pgAdmin atau `psql` untuk mengelola database.

### 2. Clone Repository

Jalankan perintah berikut pada terminal:

```bash
git clone https://github.com/mufidah123/sistem-manajemen-event-kampus.git
cd sistem-manajemen-event-kampus
```

### 3. Instalasi Dependensi

Instal seluruh dependensi yang dibutuhkan menggunakan npm:

```bash
npm install
```

### 4. Konfigurasi Database PostgreSQL

Buat database baru melalui PostgreSQL. Contoh:

```sql
CREATE DATABASE manajemen_event;
```

Selanjutnya, impor struktur tabel dan data awal dari file `database.sql`:

```bash
psql -U postgres -d db_event_kampus -f database.sql
```

Sesuaikan nama database dan pengguna PostgreSQL dengan konfigurasi pada perangkat masing-masing.

### 5. Konfigurasi Environment Variable

Salin file `.env.local.example` menjadi `.env.local`:

```bash
cp .env.local.example .env.local
```

Kemudian, sesuaikan nilai variabel lingkungan berdasarkan konfigurasi database dan autentikasi yang digunakan pada proyek.

Pastikan seluruh variabel yang dibutuhkan telah diisi sebelum menjalankan aplikasi. Jangan membagikan file `.env.local` karena dapat berisi informasi kredensial dan kunci rahasia.

### 6. Menjalankan Server Pengembangan

Jalankan aplikasi menggunakan perintah:

```bash
npm run dev
```

Setelah server berhasil dijalankan, buka browser dan akses:

```text
http://localhost:3000
```

---

## Petunjuk Penggunaan Aplikasi

### A. Pengunjung dan Peserta

#### 1. Registrasi dan Login
- Buka halaman `/register` untuk membuat akun baru.
- Isi formulir registrasi sesuai informasi yang diminta.
- Setelah registrasi berhasil, masuk melalui halaman `/login` menggunakan email dan kata sandi yang telah didaftarkan.

#### 2. Mencari dan Melihat Detail Event
- Buka halaman `/events` untuk melihat daftar event yang tersedia.
- Gunakan fitur pencarian atau filter untuk menemukan event berdasarkan kategori maupun status.
- Pilih salah satu event untuk melihat informasi lebih lengkap pada halaman `/events/[id]`.

#### 3. Mendaftar Event dan Mendapatkan Tiket
- Buka halaman detail event yang ingin diikuti.
- Periksa informasi jadwal, lokasi, dan ketersediaan kuota.
- Klik tombol pendaftaran untuk mengikuti event.
- Setelah pendaftaran berhasil, sistem akan menghasilkan kode tiket unik yang dapat digunakan untuk proses check-in.

#### 4. Melihat Riwayat dan Tiket
- Buka halaman `/riwayat` untuk melihat daftar event yang telah didaftarkan.
- Periksa informasi tiket dan status kehadiran masing-masing event.
- Gunakan kode tiket yang tersedia untuk proses verifikasi kehadiran.

#### 5. Memberikan Rating dan Ulasan
- Setelah mengikuti event, buka bagian ulasan pada halaman detail event atau halaman riwayat.
- Pilih rating bintang dengan skala 1–5.
- Tambahkan komentar atau evaluasi mengenai event, kemudian kirim ulasan.

#### 6. Mengelola Profil
- Buka halaman `/profile` untuk melihat informasi akun.
- Perbarui informasi pribadi atau kontak sesuai kebutuhan.

### B. Admin dan Panitia Event

#### 1. Mengakses Dashboard
- Login menggunakan akun dengan hak akses admin atau panitia.
- Buka halaman `/dashboard` untuk melihat ringkasan statistik dan aktivitas pengelolaan event.

#### 2. Mengelola Data Event
- Buka menu Kelola Event melalui halaman `/dashboard/events`.
- **Tambah Event:** Gunakan halaman `/dashboard/events/new` untuk menambahkan event baru.
- **Ubah Event:** Pilih event yang ingin diperbarui melalui halaman edit.
- **Hapus Event:** Gunakan fitur hapus pada event yang dipilih sesuai ketentuan sistem.

#### 3. Mengelola Peserta dan Kehadiran
- Buka halaman `/dashboard/events/[id]/peserta` untuk melihat daftar peserta pada event tertentu.
- Lakukan verifikasi kehadiran melalui fitur QR Scanner atau dengan memasukkan kode tiket secara manual.
- Sistem akan memperbarui status kehadiran peserta setelah proses verifikasi berhasil.

#### 4. Melihat dan Mencetak Laporan
- Buka menu Laporan melalui halaman `/dashboard/laporan`.
- Lihat rekapitulasi jumlah pendaftar, peserta yang hadir, serta distribusi rating dan ulasan.
- Gunakan fitur cetak untuk menghasilkan laporan evaluasi event.

#### 5. Mengelola Pengguna
- Buka halaman `/dashboard/users` untuk melihat daftar akun yang terdaftar.
- Kelola informasi dan peran pengguna sesuai hak akses yang tersedia.

---

## Skrip Utilitas Tambahan

Proyek menyediakan skrip untuk menghasilkan hash password secara manual, misalnya ketika menambahkan akun admin langsung melalui database.

Jalankan perintah berikut:

```bash
node src/scripts/hash-password.cjs
```

---

## Catatan

- Pastikan PostgreSQL telah berjalan sebelum menjalankan aplikasi.
- Sesuaikan konfigurasi database dan environment variable dengan lingkungan pengembangan masing-masing.
- Jangan mengunggah file `.env.local` atau membagikan kredensial database ke repository publik.
- Pastikan struktur database telah diimpor sebelum mengakses fitur aplikasi.

---