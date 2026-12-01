-- LokAbsensi - Supabase PostgreSQL Schema & RPC Functions
-- Mendukung mode GitHub Pages (direct browser via anon key + RPC) dan mode Express Server.
-- Jalankan seluruh script ini di Supabase SQL Editor (Dashboard -> SQL Editor -> New Query).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Pengaturan Instansi & Lokasi Presensi (Single-row config id = 1)
CREATE TABLE IF NOT EXISTS public.app_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  org_name TEXT NOT NULL DEFAULT 'BA AR RAHMAH',
  org_subtitle TEXT NOT NULL DEFAULT 'TK & PAUD Ceria',
  logo_url TEXT DEFAULT './assets/logo.jpg',
  target_lat DOUBLE PRECISION NOT NULL DEFAULT -7.31533,
  target_lng DOUBLE PRECISION NOT NULL DEFAULT 110.17606,
  radius_meters INTEGER NOT NULL DEFAULT 30000 CHECK (radius_meters >= 10),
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
  checkout_status TEXT CHECK (checkout_status IN ('Tepat Waktu', 'Pulang Awal', 'Pulang', 'Belum')),
  checkout_lat DOUBLE PRECISION,
  checkout_lng DOUBLE PRECISION,
  checkout_distance_m INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, attendance_date)
);

-- 4. Sesi Token Aman untuk Client Statis (GitHub Pages -> Supabase RPC)
CREATE TABLE IF NOT EXISTS public.user_sessions (
  token TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_attendance_logs_date ON public.attendance_logs (attendance_date DESC);
CREATE INDEX IF NOT EXISTS idx_attendance_logs_user_date ON public.attendance_logs (user_id, attendance_date DESC);
CREATE INDEX IF NOT EXISTS idx_users_status ON public.users (status);
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires ON public.user_sessions (expires_at);

-- Row Level Security (RLS) aktif penuh; akses browser hanya melalui fungsi SECURITY DEFINER di bawah.
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;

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
  'BA AR RAHMAH',
  'TK & PAUD Ceria',
  './assets/logo.jpg',
  -7.31533,
  110.17606,
  30000,
  '09:00',
  '15:00'
)
ON CONFLICT (id) DO NOTHING;

-- Seed default Administrator (username: admin, password: admin123)
INSERT INTO public.users (full_name, username, password_hash, role, role_label, status)
VALUES (
  'Administrator',
  'admin',
  crypt('admin123', gen_salt('bf', 10)),
  'admin',
  'Super Admin',
  'active'
)
ON CONFLICT (username) DO NOTHING;

-- ============================================================================
-- HELPER & RPC FUNCTIONS (untuk GitHub Pages + Supabase Anon Key)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.lokabsensi_haversine_m(
  lat1 DOUBLE PRECISION,
  lng1 DOUBLE PRECISION,
  lat2 DOUBLE PRECISION,
  lng2 DOUBLE PRECISION
) RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT ROUND(
    6371000 * 2 * ATAN2(
      SQRT(
        POWER(SIN(RADIANS(lat2 - lat1) / 2), 2) +
        COS(RADIANS(lat1)) * COS(RADIANS(lat2)) * POWER(SIN(RADIANS(lng2 - lng1) / 2), 2)
      ),
      SQRT(
        1 - (
          POWER(SIN(RADIANS(lat2 - lat1) / 2), 2) +
          COS(RADIANS(lat1)) * COS(RADIANS(lat2)) * POWER(SIN(RADIANS(lng2 - lng1) / 2), 2)
        )
      )
    )
  )::INTEGER;
$$;

CREATE OR REPLACE FUNCTION public._lokabsensi_session_user(p_token TEXT)
RETURNS public.users
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.users;
BEGIN
  IF p_token IS NULL OR LENGTH(TRIM(p_token)) = 0 THEN
    RAISE EXCEPTION 'Sesi berakhir. Silakan masuk kembali.';
  END IF;

  SELECT u.* INTO v_user
  FROM public.user_sessions s
  JOIN public.users u ON u.id = s.user_id
  WHERE s.token = p_token
    AND s.expires_at > NOW()
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Token sesi tidak valid atau telah berakhir. Silakan masuk kembali.';
  END IF;

  IF v_user.status <> 'active' THEN
    RAISE EXCEPTION 'Akun Anda belum aktif atau telah dinonaktifkan.';
  END IF;

  RETURN v_user;
END;
$$;

CREATE OR REPLACE FUNCTION public.lokabsensi_public_branding()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_set public.app_settings;
BEGIN
  SELECT * INTO v_set FROM public.app_settings WHERE id = 1;
  RETURN jsonb_build_object(
    'org_name', COALESCE(v_set.org_name, 'LokAbsensi'),
    'org_subtitle', COALESCE(v_set.org_subtitle, 'Presensi Lokasi Cerdas'),
    'logo_url', COALESCE(NULLIF(v_set.logo_url, ''), './assets/logo.jpg'),
    'storage_mode', 'supabase'
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.lokabsensi_register(
  p_full_name TEXT,
  p_username TEXT,
  p_password TEXT,
  p_role_label TEXT DEFAULT 'Guru'
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_name TEXT := TRIM(COALESCE(p_full_name, ''));
  v_user TEXT := LOWER(TRIM(COALESCE(p_username, '')));
  v_role_label TEXT := COALESCE(NULLIF(TRIM(p_role_label), ''), 'Guru');
  v_created public.users;
BEGIN
  IF LENGTH(v_name) < 3 OR LENGTH(v_name) > 80 THEN
    RAISE EXCEPTION 'Nama lengkap minimal 3 karakter.';
  END IF;

  IF v_user !~ '^[a-zA-Z0-9._-]{3,32}$' THEN
    RAISE EXCEPTION 'Username harus 3-32 karakter (huruf, angka, titik, garis bawah, atau hubung).';
  END IF;

  IF LENGTH(COALESCE(p_password, '')) < 6 THEN
    RAISE EXCEPTION 'Kata sandi minimal 6 karakter.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.users WHERE username = v_user) THEN
    RAISE EXCEPTION 'Username sudah digunakan. Pilih username lain.';
  END IF;

  INSERT INTO public.users (full_name, username, password_hash, role, role_label, status)
  VALUES (
    v_name,
    v_user,
    crypt(p_password, gen_salt('bf', 10)),
    'member',
    LEFT(v_role_label, 40),
    'pending'
  )
  RETURNING * INTO v_created;

  RETURN jsonb_build_object(
    'message', 'Pendaftaran berhasil! Akun Anda menunggu persetujuan Admin sebelum dapat masuk.',
    'user', jsonb_build_object(
      'id', v_created.id,
      'full_name', v_created.full_name,
      'username', v_created.username,
      'role', v_created.role,
      'role_label', v_created.role_label,
      'status', v_created.status,
      'created_at', v_created.created_at,
      'updated_at', v_created.updated_at
    )
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.lokabsensi_login(
  p_username TEXT,
  p_password TEXT
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_uname TEXT := LOWER(TRIM(COALESCE(p_username, '')));
  v_user public.users;
  v_token TEXT;
  v_branding JSONB;
BEGIN
  IF v_uname = '' OR COALESCE(p_password, '') = '' THEN
    RAISE EXCEPTION 'Username dan kata sandi wajib diisi.';
  END IF;

  SELECT * INTO v_user FROM public.users WHERE username = v_uname LIMIT 1;
  IF NOT FOUND OR crypt(p_password, v_user.password_hash) <> v_user.password_hash THEN
    RAISE EXCEPTION 'Username atau kata sandi salah.';
  END IF;

  IF v_user.status = 'pending' THEN
    RAISE EXCEPTION 'Akun Anda masih menunggu verifikasi Admin.';
  END IF;

  IF v_user.status = 'rejected' THEN
    RAISE EXCEPTION 'Pengajuan akun Anda ditolak oleh Admin.';
  END IF;

  DELETE FROM public.user_sessions WHERE expires_at < NOW();
  v_token := encode(gen_random_bytes(32), 'hex');

  INSERT INTO public.user_sessions (token, user_id, expires_at)
  VALUES (v_token, v_user.id, NOW() + INTERVAL '7 days');

  v_branding := public.lokabsensi_public_branding();

  RETURN jsonb_build_object(
    'token', v_token,
    'user', jsonb_build_object(
      'id', v_user.id,
      'full_name', v_user.full_name,
      'username', v_user.username,
      'role', v_user.role,
      'role_label', v_user.role_label,
      'status', v_user.status,
      'created_at', v_user.created_at,
      'updated_at', v_user.updated_at
    ),
    'branding', v_branding
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.lokabsensi_me(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.users;
BEGIN
  v_user := public._lokabsensi_session_user(p_token);
  RETURN jsonb_build_object(
    'user', jsonb_build_object(
      'id', v_user.id,
      'full_name', v_user.full_name,
      'username', v_user.username,
      'role', v_user.role,
      'role_label', v_user.role_label,
      'status', v_user.status,
      'created_at', v_user.created_at,
      'updated_at', v_user.updated_at
    ),
    'branding', public.lokabsensi_public_branding()
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.lokabsensi_logout(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  DELETE FROM public.user_sessions WHERE token = p_token;
  RETURN jsonb_build_object('ok', TRUE);
END;
$$;

CREATE OR REPLACE FUNCTION public.lokabsensi_today(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.users;
  v_set public.app_settings;
  v_now_wib TIMESTAMP := NOW() AT TIME ZONE 'Asia/Jakarta';
  v_today DATE := (NOW() AT TIME ZONE 'Asia/Jakarta')::DATE;
  v_log public.attendance_logs;
BEGIN
  v_user := public._lokabsensi_session_user(p_token);
  SELECT * INTO v_set FROM public.app_settings WHERE id = 1;
  SELECT * INTO v_log FROM public.attendance_logs WHERE user_id = v_user.id AND attendance_date = v_today LIMIT 1;

  RETURN jsonb_build_object(
    'today_date', TO_CHAR(v_today, 'YYYY-MM-DD'),
    'today_display', TO_CHAR(v_today, 'DD/MM/YYYY'),
    'server_time_wib', TO_CHAR(v_now_wib, 'HH24:MI'),
    'settings', to_jsonb(v_set),
    'today_log', CASE WHEN v_log.id IS NULL THEN NULL ELSE to_jsonb(v_log) END
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.lokabsensi_checkin(
  p_token TEXT,
  p_lat DOUBLE PRECISION,
  p_lng DOUBLE PRECISION
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.users;
  v_set public.app_settings;
  v_now_wib TIMESTAMP := NOW() AT TIME ZONE 'Asia/Jakarta';
  v_today DATE := (NOW() AT TIME ZONE 'Asia/Jakarta')::DATE;
  v_existing public.attendance_logs;
  v_dist INTEGER;
  v_now_hhmm TEXT := TO_CHAR(v_now_wib, 'HH24:MI');
  v_status TEXT;
  v_saved public.attendance_logs;
BEGIN
  v_user := public._lokabsensi_session_user(p_token);

  IF p_lat IS NULL OR p_lng IS NULL OR p_lat < -90 OR p_lat > 90 OR p_lng < -180 OR p_lng > 180 THEN
    RAISE EXCEPTION 'Koordinat GPS tidak valid. Aktifkan GPS perangkat Anda.';
  END IF;

  SELECT * INTO v_set FROM public.app_settings WHERE id = 1;
  SELECT * INTO v_existing FROM public.attendance_logs WHERE user_id = v_user.id AND attendance_date = v_today LIMIT 1;

  IF v_existing.checkin_time IS NOT NULL THEN
    RAISE EXCEPTION 'Anda sudah melakukan Absen Datang hari ini.';
  END IF;

  v_dist := public.lokabsensi_haversine_m(p_lat, p_lng, v_set.target_lat, v_set.target_lng);
  IF v_dist > v_set.radius_meters THEN
    RAISE EXCEPTION 'Di luar jangkauan (% m dari titik lokasi, maksimal % m).', v_dist, v_set.radius_meters;
  END IF;

  v_status := CASE WHEN v_now_hhmm <= v_set.max_checkin_time THEN 'Tepat Waktu' ELSE 'Terlambat' END;

  INSERT INTO public.attendance_logs (
    user_id, attendance_date, checkin_time, checkin_status, checkin_lat, checkin_lng, checkin_distance_m, updated_at
  )
  VALUES (
    v_user.id, v_today, NOW(), v_status, p_lat, p_lng, v_dist, NOW()
  )
  RETURNING * INTO v_saved;

  RETURN jsonb_build_object(
    'message', FORMAT('Absen Datang berhasil dicatat (%s).', v_status),
    'log', to_jsonb(v_saved)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.lokabsensi_checkout(
  p_token TEXT,
  p_lat DOUBLE PRECISION,
  p_lng DOUBLE PRECISION
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.users;
  v_set public.app_settings;
  v_now_wib TIMESTAMP := NOW() AT TIME ZONE 'Asia/Jakarta';
  v_today DATE := (NOW() AT TIME ZONE 'Asia/Jakarta')::DATE;
  v_existing public.attendance_logs;
  v_dist INTEGER;
  v_now_hhmm TEXT := TO_CHAR(v_now_wib, 'HH24:MI');
  v_saved public.attendance_logs;
BEGIN
  v_user := public._lokabsensi_session_user(p_token);

  IF p_lat IS NULL OR p_lng IS NULL OR p_lat < -90 OR p_lat > 90 OR p_lng < -180 OR p_lng > 180 THEN
    RAISE EXCEPTION 'Koordinat GPS tidak valid. Aktifkan GPS perangkat Anda.';
  END IF;

  SELECT * INTO v_set FROM public.app_settings WHERE id = 1;
  SELECT * INTO v_existing FROM public.attendance_logs WHERE user_id = v_user.id AND attendance_date = v_today LIMIT 1;

  IF v_existing.id IS NULL OR v_existing.checkin_time IS NULL THEN
    RAISE EXCEPTION 'Anda belum melakukan Absen Datang hari ini.';
  END IF;

  IF v_existing.checkout_time IS NOT NULL THEN
    RAISE EXCEPTION 'Anda sudah melakukan Absen Pulang hari ini.';
  END IF;

  IF v_now_hhmm < v_set.min_checkout_time THEN
    RAISE EXCEPTION 'Belum memasuki jam pulang. Absen Pulang dibuka mulai pukul % WIB.', v_set.min_checkout_time;
  END IF;

  v_dist := public.lokabsensi_haversine_m(p_lat, p_lng, v_set.target_lat, v_set.target_lng);
  IF v_dist > v_set.radius_meters THEN
    RAISE EXCEPTION 'Di luar jangkauan (% m dari titik lokasi, maksimal % m).', v_dist, v_set.radius_meters;
  END IF;

  UPDATE public.attendance_logs
  SET
    checkout_time = NOW(),
    checkout_status = 'Pulang',
    checkout_lat = p_lat,
    checkout_lng = p_lng,
    checkout_distance_m = v_dist,
    updated_at = NOW()
  WHERE id = v_existing.id
  RETURNING * INTO v_saved;

  RETURN jsonb_build_object(
    'message', 'Absen Pulang berhasil dicatat.',
    'log', to_jsonb(v_saved)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.lokabsensi_my_history(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user public.users;
  v_logs JSONB;
BEGIN
  v_user := public._lokabsensi_session_user(p_token);
  SELECT COALESCE(jsonb_agg(to_jsonb(l) ORDER BY l.attendance_date DESC), '[]'::jsonb)
  INTO v_logs
  FROM (
    SELECT * FROM public.attendance_logs
    WHERE user_id = v_user.id
    ORDER BY attendance_date DESC
    LIMIT 90
  ) l;

  RETURN jsonb_build_object('logs', v_logs);
END;
$$;

CREATE OR REPLACE FUNCTION public.lokabsensi_admin_dashboard(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_admin public.users;
  v_today DATE := (NOW() AT TIME ZONE 'Asia/Jakarta')::DATE;
  v_present INTEGER;
  v_active INTEGER;
  v_pending INTEGER;
  v_logs JSONB;
BEGIN
  v_admin := public._lokabsensi_session_user(p_token);
  IF v_admin.role <> 'admin' THEN
    RAISE EXCEPTION 'Akses ditolak. Khusus Administrator.';
  END IF;

  SELECT COUNT(*) INTO v_active FROM public.users WHERE role = 'member' AND status = 'active';
  SELECT COUNT(*) INTO v_pending FROM public.users WHERE role = 'member' AND status = 'pending';
  SELECT COUNT(*) INTO v_present FROM public.attendance_logs WHERE attendance_date = v_today AND checkin_time IS NOT NULL;

  SELECT COALESCE(jsonb_agg(
    to_jsonb(l) || jsonb_build_object(
      'user', jsonb_build_object(
        'id', u.id,
        'full_name', u.full_name,
        'username', u.username,
        'role_label', u.role_label
      )
    )
    ORDER BY l.checkin_time DESC NULLS LAST
  ), '[]'::jsonb)
  INTO v_logs
  FROM public.attendance_logs l
  JOIN public.users u ON u.id = l.user_id
  WHERE l.attendance_date = v_today;

  RETURN jsonb_build_object(
    'today_date', TO_CHAR(v_today, 'YYYY-MM-DD'),
    'today_display', TO_CHAR(v_today, 'DD/MM/YYYY'),
    'present_today_count', v_present,
    'active_members_count', v_active,
    'pending_verification_count', v_pending,
    'today_logs', v_logs
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.lokabsensi_admin_users(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_admin public.users;
  v_pending JSONB;
  v_active JSONB;
  v_rejected JSONB;
BEGIN
  v_admin := public._lokabsensi_session_user(p_token);
  IF v_admin.role <> 'admin' THEN
    RAISE EXCEPTION 'Akses ditolak. Khusus Administrator.';
  END IF;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', id, 'full_name', full_name, 'username', username, 'role', role,
    'role_label', role_label, 'status', status, 'created_at', created_at, 'updated_at', updated_at
  ) ORDER BY created_at DESC), '[]'::jsonb) INTO v_pending
  FROM public.users WHERE role <> 'admin' AND status = 'pending';

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', id, 'full_name', full_name, 'username', username, 'role', role,
    'role_label', role_label, 'status', status, 'created_at', created_at, 'updated_at', updated_at
  ) ORDER BY created_at DESC), '[]'::jsonb) INTO v_active
  FROM public.users WHERE role <> 'admin' AND status = 'active';

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', id, 'full_name', full_name, 'username', username, 'role', role,
    'role_label', role_label, 'status', status, 'created_at', created_at, 'updated_at', updated_at
  ) ORDER BY created_at DESC), '[]'::jsonb) INTO v_rejected
  FROM public.users WHERE role <> 'admin' AND status = 'rejected';

  RETURN jsonb_build_object('pending', v_pending, 'active', v_active, 'rejected', v_rejected);
END;
$$;

CREATE OR REPLACE FUNCTION public.lokabsensi_admin_update_user_status(
  p_token TEXT,
  p_user_id UUID,
  p_status TEXT
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_admin public.users;
  v_updated public.users;
BEGIN
  v_admin := public._lokabsensi_session_user(p_token);
  IF v_admin.role <> 'admin' THEN
    RAISE EXCEPTION 'Akses ditolak. Khusus Administrator.';
  END IF;

  IF p_status NOT IN ('active', 'rejected', 'pending') THEN
    RAISE EXCEPTION 'Status pengguna tidak valid.';
  END IF;

  UPDATE public.users SET status = p_status, updated_at = NOW()
  WHERE id = p_user_id AND role <> 'admin'
  RETURNING * INTO v_updated;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pengguna tidak ditemukan.';
  END IF;

  RETURN jsonb_build_object(
    'message', CASE WHEN p_status = 'active' THEN v_updated.full_name || ' telah disetujui.' ELSE 'Pengajuan ' || v_updated.full_name || ' ditolak.' END,
    'user', jsonb_build_object(
      'id', v_updated.id, 'full_name', v_updated.full_name, 'username', v_updated.username,
      'role', v_updated.role, 'role_label', v_updated.role_label, 'status', v_updated.status,
      'created_at', v_updated.created_at, 'updated_at', v_updated.updated_at
    )
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.lokabsensi_admin_delete_user(
  p_token TEXT,
  p_user_id UUID
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_admin public.users;
  v_target public.users;
BEGIN
  v_admin := public._lokabsensi_session_user(p_token);
  IF v_admin.role <> 'admin' THEN
    RAISE EXCEPTION 'Akses ditolak. Khusus Administrator.';
  END IF;

  SELECT * INTO v_target FROM public.users WHERE id = p_user_id LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pengguna tidak ditemukan.';
  END IF;

  IF v_target.role = 'admin' THEN
    RAISE EXCEPTION 'Akun Administrator tidak dapat dihapus.';
  END IF;

  DELETE FROM public.users WHERE id = p_user_id;
  RETURN jsonb_build_object('message', 'Akun ' || v_target.full_name || ' telah dihapus.');
END;
$$;

CREATE OR REPLACE FUNCTION public.lokabsensi_admin_logs(
  p_token TEXT,
  p_search TEXT DEFAULT NULL,
  p_date TEXT DEFAULT NULL
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_admin public.users;
  v_q TEXT := LOWER(TRIM(COALESCE(p_search, '')));
  v_date DATE := NULLIF(TRIM(COALESCE(p_date, '')), '')::DATE;
  v_logs JSONB;
BEGIN
  v_admin := public._lokabsensi_session_user(p_token);
  IF v_admin.role <> 'admin' THEN
    RAISE EXCEPTION 'Akses ditolak. Khusus Administrator.';
  END IF;

  SELECT COALESCE(jsonb_agg(
    to_jsonb(l) || jsonb_build_object(
      'user', jsonb_build_object(
        'id', u.id,
        'full_name', u.full_name,
        'username', u.username,
        'role_label', u.role_label
      )
    )
    ORDER BY l.attendance_date DESC, l.checkin_time DESC NULLS LAST
  ), '[]'::jsonb)
  INTO v_logs
  FROM public.attendance_logs l
  JOIN public.users u ON u.id = l.user_id
  WHERE (v_date IS NULL OR l.attendance_date = v_date)
    AND (v_q = '' OR LOWER(u.full_name) LIKE '%' || v_q || '%' OR LOWER(u.username) LIKE '%' || v_q || '%');

  RETURN jsonb_build_object('logs', v_logs);
END;
$$;

CREATE OR REPLACE FUNCTION public.lokabsensi_admin_get_settings(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_admin public.users;
  v_set public.app_settings;
BEGIN
  v_admin := public._lokabsensi_session_user(p_token);
  IF v_admin.role <> 'admin' THEN
    RAISE EXCEPTION 'Akses ditolak. Khusus Administrator.';
  END IF;

  SELECT * INTO v_set FROM public.app_settings WHERE id = 1;
  RETURN jsonb_build_object('settings', to_jsonb(v_set));
END;
$$;

CREATE OR REPLACE FUNCTION public.lokabsensi_admin_update_settings(
  p_token TEXT,
  p_org_name TEXT,
  p_org_subtitle TEXT,
  p_logo_url TEXT,
  p_target_lat DOUBLE PRECISION,
  p_target_lng DOUBLE PRECISION,
  p_radius_meters INTEGER,
  p_max_checkin_time TEXT,
  p_min_checkout_time TEXT
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_admin public.users;
  v_org TEXT := TRIM(COALESCE(p_org_name, ''));
  v_sub TEXT := COALESCE(NULLIF(TRIM(p_org_subtitle), ''), 'Presensi Lokasi Cerdas');
  v_logo TEXT := TRIM(COALESCE(p_logo_url, ''));
  v_saved public.app_settings;
BEGIN
  v_admin := public._lokabsensi_session_user(p_token);
  IF v_admin.role <> 'admin' THEN
    RAISE EXCEPTION 'Akses ditolak. Khusus Administrator.';
  END IF;

  IF LENGTH(v_org) < 2 OR LENGTH(v_org) > 80 THEN
    RAISE EXCEPTION 'Nama instansi minimal 2 karakter.';
  END IF;

  IF p_target_lat IS NULL OR p_target_lat < -90 OR p_target_lat > 90 THEN
    RAISE EXCEPTION 'Latitude harus di antara -90 sampai 90.';
  END IF;

  IF p_target_lng IS NULL OR p_target_lng < -180 OR p_target_lng > 180 THEN
    RAISE EXCEPTION 'Longitude harus di antara -180 sampai 180.';
  END IF;

  IF p_radius_meters IS NULL OR p_radius_meters < 10 OR p_radius_meters > 100000 THEN
    RAISE EXCEPTION 'Radius jangkauan harus antara 10 hingga 100.000 meter.';
  END IF;

  IF p_max_checkin_time !~ '^([01]\d|2[0-3]):[0-5]\d$' OR p_min_checkout_time !~ '^([01]\d|2[0-3]):[0-5]\d$' THEN
    RAISE EXCEPTION 'Format jam harus HH:mm (contoh 09:00 dan 15:00).';
  END IF;

  IF v_logo <> '' AND v_logo !~ '^(\./|/|https?://).+' THEN
    RAISE EXCEPTION 'URL logo harus diawali ./, /, http://, atau https://.';
  END IF;

  INSERT INTO public.app_settings (
    id, org_name, org_subtitle, logo_url, target_lat, target_lng, radius_meters, max_checkin_time, min_checkout_time, updated_at
  )
  VALUES (
    1, v_org, v_sub, v_logo, p_target_lat, p_target_lng, p_radius_meters, p_max_checkin_time, p_min_checkout_time, NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    org_name = EXCLUDED.org_name,
    org_subtitle = EXCLUDED.org_subtitle,
    logo_url = EXCLUDED.logo_url,
    target_lat = EXCLUDED.target_lat,
    target_lng = EXCLUDED.target_lng,
    radius_meters = EXCLUDED.radius_meters,
    max_checkin_time = EXCLUDED.max_checkin_time,
    min_checkout_time = EXCLUDED.min_checkout_time,
    updated_at = NOW()
  RETURNING * INTO v_saved;

  RETURN jsonb_build_object(
    'message', 'Pengaturan wilayah & jadwal berhasil disimpan.',
    'settings', to_jsonb(v_saved)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.lokabsensi_public_branding() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lokabsensi_register(TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lokabsensi_login(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lokabsensi_me(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lokabsensi_logout(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lokabsensi_today(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lokabsensi_checkin(TEXT, DOUBLE PRECISION, DOUBLE PRECISION) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lokabsensi_checkout(TEXT, DOUBLE PRECISION, DOUBLE PRECISION) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lokabsensi_my_history(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lokabsensi_admin_dashboard(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lokabsensi_admin_users(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lokabsensi_admin_update_user_status(TEXT, UUID, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lokabsensi_admin_delete_user(TEXT, UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lokabsensi_admin_logs(TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lokabsensi_admin_get_settings(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lokabsensi_admin_update_settings(TEXT, TEXT, TEXT, TEXT, DOUBLE PRECISION, DOUBLE PRECISION, INTEGER, TEXT, TEXT) TO anon, authenticated;
