# LokAbsensi

Website presensi berbasis lokasi GPS dengan desain minimalis ala Apple (**Desktop** macOS-inspired & **Mobile** iOS-inspired), dibangun menggunakan **TypeScript**, **JavaScript**, **Express**, dan **Supabase**.

Mendukung dua cara deployment sekaligus:
1. **GitHub Pages (Statis + Supabase Langsung)** — langsung tayang di `https://recreativeid.github.io/lokabsensi/` tanpa server Node.js.
2. **Server Express + TypeScript** — untuk hosting Node.js atau pengembangan lokal.

---

## Cara Pakai di GitHub Pages + Supabase

### 1. Siapkan Database Supabase
1. Buat project baru di [Supabase](https://supabase.com/).
2. Buka **SQL Editor** di Supabase Dashboard, lalu salin dan jalankan seluruh isi file [`supabase/schema.sql`](./supabase/schema.sql).
   - Script ini membuat tabel `app_settings`, `users`, `attendance_logs`, `user_sessions`, fungsi RPC aman (`SECURITY DEFINER`), serta akun Admin default (`admin` / `admin123`).

### 2. Hubungkan GitHub Pages ke Supabase
1. Buka [`assets/config.js`](./assets/config.js) dan isi `supabaseUrl` serta `supabaseAnonKey` dari **Project Settings → API** di Supabase:
   ```js
   window.__LOKABSENSI_CONFIG__ = {
     supabaseUrl: 'https://xxxx.supabase.co',
     supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
   };
   ```
   *(Catatan: Jika `assets/config.js` masih kosong, aplikasi tetap berjalan otomatis dalam **Mode Preview Browser** menggunakan `localStorage`, lengkap dengan tombol **"Hubungkan Supabase"** di layar masuk.)*
2. Commit dan push ke branch `main`. Di **Settings → Pages** repositori GitHub, pastikan Source diset ke **Deploy from a branch (`main` / `(root)`)**.

---

## Menjalankan Lokal dengan Express + TypeScript

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`:
- Akun Admin default: `admin` / `admin123`
- Akun Guru contoh (mode preview): `sri123` / `guru123`

Untuk menghubungkan server Express lokal ke Supabase:
1. Salin `.env.example` menjadi `.env`.
2. Isi `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, dan `JWT_SECRET`.
3. Jalankan ulang `npm run dev` (atau `npm run build && npm start` untuk production).

> **Catatan Build**: Jika Anda mengedit kode di `src/client/`, jalankan `npm run build` agar `assets/app.js` ikut ter-update sebelum push ke GitHub Pages.
