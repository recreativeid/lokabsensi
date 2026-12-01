import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  buildSeedAttendanceLogs,
  SEED_SETTINGS,
  SEED_TEACHERS,
} from '../src/shared/seedData.ts';

function sqlStr(value) {
  if (value === null) return 'NULL';
  return `'${value.replace(/'/g, "''")}'`;
}

const lines = [
  '-- LokAbsensi - Seed Data Lengkap (BA AR RAHMAH)',
  '-- Jalankan setelah supabase/schema.sql di Supabase SQL Editor.',
  '',
  'INSERT INTO public.app_settings (id, org_name, org_subtitle, logo_url, target_lat, target_lng, radius_meters, max_checkin_time, min_checkout_time)',
  `VALUES (1, ${sqlStr(SEED_SETTINGS.org_name)}, ${sqlStr(SEED_SETTINGS.org_subtitle)}, ${sqlStr(SEED_SETTINGS.logo_url)}, ${SEED_SETTINGS.target_lat}, ${SEED_SETTINGS.target_lng}, ${SEED_SETTINGS.radius_meters}, ${sqlStr(SEED_SETTINGS.max_checkin_time)}, ${sqlStr(SEED_SETTINGS.min_checkout_time)})`,
  'ON CONFLICT (id) DO UPDATE SET',
  '  org_name = EXCLUDED.org_name,',
  '  org_subtitle = EXCLUDED.org_subtitle,',
  '  logo_url = EXCLUDED.logo_url,',
  '  target_lat = EXCLUDED.target_lat,',
  '  target_lng = EXCLUDED.target_lng,',
  '  radius_meters = EXCLUDED.radius_meters,',
  '  max_checkin_time = EXCLUDED.max_checkin_time,',
  '  min_checkout_time = EXCLUDED.min_checkout_time,',
  '  updated_at = NOW();',
  '',
  '-- 13 Akun Guru Aktif (password default: guru123)',
  'INSERT INTO public.users (full_name, username, password_hash, role, role_label, status)',
  'VALUES',
  SEED_TEACHERS.map(
    (t) =>
      `  (${sqlStr(t.full_name)}, ${sqlStr(t.username)}, crypt('guru123', gen_salt('bf', 10)), 'member', ${sqlStr(t.role_label)}, 'active')`
  ).join(',\n'),
  'ON CONFLICT (username) DO UPDATE SET',
  '  full_name = EXCLUDED.full_name,',
  '  role_label = EXCLUDED.role_label,',
  '  status = EXCLUDED.status;',
  '',
];

const userMap = new Map(SEED_TEACHERS.map((t) => [t.username, t.username]));
const logs = buildSeedAttendanceLogs(userMap, (i) => String(i + 1));

const seenKeys = new Set();
const dups = [];
for (const l of logs) {
  const k = `${l.user_id}|${l.attendance_date}`;
  if (seenKeys.has(k)) dups.push(k);
  seenKeys.add(k);
}
const todayCount = logs.filter((l) => l.attendance_date === '2026-12-01').length;
const sriCount = logs.filter((l) => l.user_id === 'sri123').length;
if (logs.length === 0 || dups.length > 0) {
  console.error('Seed validation failed', { total: logs.length, dups });
  process.exit(1);
}

lines.push('-- Riwayat Log Absensi');
for (const log of logs) {
  const uname = log.user_id;
  lines.push(
    `INSERT INTO public.attendance_logs (user_id, attendance_date, checkin_time, checkin_status, checkin_lat, checkin_lng, checkin_distance_m, checkout_time, checkout_status, checkout_lat, checkout_lng, checkout_distance_m)` +
      ` SELECT id, ${sqlStr(log.attendance_date)}::DATE, ${sqlStr(log.checkin_time)}::TIMESTAMPTZ, ${sqlStr(log.checkin_status)}, ${log.checkin_lat}, ${log.checkin_lng}, ${log.checkin_distance_m}, ${sqlStr(log.checkout_time)}::TIMESTAMPTZ, ${sqlStr(log.checkout_status)}, ${log.checkout_lat ?? 'NULL'}, ${log.checkout_lng ?? 'NULL'}, ${log.checkout_distance_m ?? 'NULL'}` +
      ` FROM public.users WHERE username = ${sqlStr(uname)}` +
      ` ON CONFLICT (user_id, attendance_date) DO UPDATE SET checkin_time = EXCLUDED.checkin_time, checkin_status = EXCLUDED.checkin_status, checkin_lat = EXCLUDED.checkin_lat, checkin_lng = EXCLUDED.checkin_lng, checkin_distance_m = EXCLUDED.checkin_distance_m, checkout_time = EXCLUDED.checkout_time, checkout_status = EXCLUDED.checkout_status, checkout_lat = EXCLUDED.checkout_lat, checkout_lng = EXCLUDED.checkout_lng, checkout_distance_m = EXCLUDED.checkout_distance_m;`
  );
}

const outPath = path.resolve('supabase/seed_data.sql');
await writeFile(outPath, lines.join('\n') + '\n', 'utf8');
console.log(
  `Generated ${outPath}: teachers=${SEED_TEACHERS.length}, totalLogs=${logs.length}, today=${todayCount}, sri123=${sriCount}, dups=${dups.length}`
);
