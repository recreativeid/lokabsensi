-- LokAbsensi - Supabase PostgreSQL Schema
-- Jalankan script ini di Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Pengaturan Instansi & Lokasi Presensi (Single-row config id = 1)
CREATE TABLE IF NOT EXISTS public.app_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  org_name TEXT NOT NULL DEFAULT 'LokAbsensi',
  org_subtitle TEXT NOT NULL DEFAULT 'Presensi Lokasi Cerdas',
  logo_url TEXT DEFAULT '/assets/logo.jpg',
  target_lat DOUBLE PRECISION NOT NULL DEFAULT -7.31533,
  target_lng DOUBLE PRECISION NOT NULL DEFAULT 110.17606,
  radius_meters INTEGER NOT NULL DEFAULT 100 CHECK (radius_meters >= 10),
  max_checkin_time TEXT NOT NULL DEFAULT '09:00',
  min_checkout_time TEXT NOT NULL DEFAULT '15:00',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Pengguna (Admin & Guru / Pegawai)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  role_label TEXT NOT NULL DEFAULT 'Guru',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Log Absensi Harian (1 record per user per tanggal)
CREATE TABLE IF NOT EXISTS public.attendance_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  attendance_date DATE NOT NULL,
  checkin_time TIMESTAMPTZ,
  checkin_status TEXT CHECK (checkin_status IN ('Tepat Waktu', 'Terlambat')),
  checkin_lat DOUBLE PRECISION,
  checkin_lng DOUBLE PRECISION,
  checkin_distance_m INTEGER,
  checkout_time TIMESTAMPTZ,
  checkout_status TEXT CHECK (checkout_status IN ('Tepat Waktu', 'Pulang Awal')),
  checkout_lat DOUBLE PRECISION,
  checkout_lng DOUBLE PRECISION,
  checkout_distance_m INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, attendance_date)
);

-- Indexes untuk query dashboard & riwayat yang cepat
CREATE INDEX IF NOT EXISTS idx_attendance_logs_date ON public.attendance_logs (attendance_date DESC);
CREATE INDEX IF NOT EXISTS idx_attendance_logs_user_date ON public.attendance_logs (user_id, attendance_date DESC);
CREATE INDEX IF NOT EXISTS idx_users_status ON public.users (status);

-- Row Level Security (RLS)
-- Server Express mengakses Supabase menggunakan SUPABASE_SERVICE_ROLE_KEY (bypass RLS dengan aman di backend).
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_logs ENABLE ROW LEVEL SECURITY;

-- Seed default settings
INSERT INTO public.app_settings (
  id,
  org_name,
  org_subtitle,
  logo_url,
  target_lat,
  target_lng,
  radius_meters,
  max_checkin_time,
  min_checkout_time
)
VALUES (
  1,
  'LokAbsensi',
  'Presensi Lokasi Cerdas',
  '/assets/logo.jpg',
  -7.31533,
  110.17606,
  100,
  '09:00',
  '15:00'
)
ON CONFLICT (id) DO NOTHING;
