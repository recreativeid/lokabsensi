# LokAbsensi

Website presensi berbasis lokasi GPS dengan desain minimalis ala Apple (**Desktop** macOS-inspired & **Mobile** iOS-inspired), dibangun menggunakan **TypeScript**, **JavaScript**, **Express**, dan **Supabase**.

## Fitur Utama

### Mode Anggota / Guru
- **Beranda Presensi GPS**: Radar verifikasi lokasi real-time, deteksi koordinat perangkat, validasi radius Haversine di sisi server, **Absen Datang**, dan **Absen Pulang** (dengan aturan batas jam datang & jam mulai pulang).
- **Riwayat Absensi Pribadi**: Daftar riwayat harian lengkap dengan status `Tepat Waktu` / `Terlambat` / `Pulang Awal`.

### Mode Administrator
- **Dashboard Kehadiran**: Ringkasan KPI hari ini (`Hadir Hari Ini`, `Total Akun Aktif`, `Butuh Verifikasi`) serta tabel kehadiran real-time beserta jarak deteksi.
- **Persetujuan Akun**: Menyetujui atau menolak pengajuan akun baru, serta mengelola atau menghapus akun aktif.
- **Log Absensi & Peta Lokasi**: Pencarian nama/username, filter tanggal, tombol **Lihat Lokasi** (peta pin OpenStreetMap + tautan Google Maps), serta **Ekspor CSV**.
- **Pengaturan Wilayah & Jadwal**: Ubah nama instansi, subjudul, koordinat pusat (`LAT` & `LNG`) lengkap dengan tombol *"Gunakan Lokasi Saya"*, URL logo instansi, radius jangkauan (meter), batas jam datang, dan jam mulai boleh pulang.

---

## Menjalankan Secara Lokal

### 1. Install Dependencies
```bash
npm install
```

### 2. Mode Preview Instan (Tanpa Konfigurasi Awal)
Jika `.env` belum diisi kredensial Supabase, LokAbsensi otomatis berjalan pada **Mode Preview Lokal (In-Memory)** lengkap dengan data contoh agar semua tampilan Desktop & Mobile dapat langsung diuji:
```bash
npm run dev
```
Buka `http://localhost:3000`.
- Akun Admin default: `admin` / `admin123`
- Akun Guru contoh: `sri123` / `guru123`

### 3. Menghubungkan ke Database Supabase
1. Buat project baru di [Supabase](https://supabase.com/).
2. Buka **SQL Editor** di Supabase Dashboard, lalu salin dan jalankan seluruh isi file [`supabase/schema.sql`](./supabase/schema.sql).
3. Salin `.env.example` menjadi `.env` dan isi variabel berikut:
   ```env
   PORT=3000
   JWT_SECRET=kunci_rahasia_panjang_minimal_32_karakter
   SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=eyJ...
   TIMEZONE=Asia/Jakarta
   DEFAULT_ADMIN_PASSWORD=admin123
   ```
4. Jalankan ulang `npm run dev` (atau `npm run build && npm start` untuk production). Server akan otomatis mendeteksi Supabase dan membuat akun `admin` default apabila belum ada.

---

## Perintah Tersedia
- `npm run dev` — Menjalankan watch build frontend (`esbuild`) dan backend (`tsx`) secara bersamaan.
- `npm run typecheck` — Memeriksa tipe TypeScript untuk server dan client.
- `npm run build` — Build production ke `public/assets/app.js` dan `dist/`.
- `npm start` — Menjalankan hasil build production (`dist/server/index.js`).
