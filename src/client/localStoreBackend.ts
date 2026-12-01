import { calculateHaversineMeters } from '../shared/geo';
import {
  buildSeedAttendanceLogs,
  SEED_SETTINGS,
  SEED_TEACHERS,
} from '../shared/seedData';
import type {
  AdminUsersPayload,
  AppSettings,
  AttendanceLog,
  AttendanceLogWithUser,
  AuthResponse,
  BrandingInfo,
  DashboardSummary,
  PublicUser,
  TodayAttendancePayload,
} from '../shared/types';
import { formatIsoDateDDMMYYYY } from './format';

const OLD_STORAGE_KEY = 'lokabsensi_preview_db_v1';
const STORAGE_KEY = 'lokabsensi_preview_db_v2';
const SESSION_KEY = 'lokabsensi_preview_uid';

interface LocalUser extends PublicUser {
  password: string;
}

interface LocalPreviewDb {
  settings: AppSettings;
  users: LocalUser[];
  logs: AttendanceLog[];
}

function getWibParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }
  return {
    todayIso: `${map.year || '2026'}-${map.month || '01'}-${map.day || '01'}`,
    hhmm: `${map.hour || '00'}:${map.minute || '00'}`,
  };
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function toPublicUser(u: LocalUser): PublicUser {
  const { password: _ignored, ...pub } = u;
  return pub;
}

function createSeedDb(): LocalPreviewDb {
  const now = new Date().toISOString();

  const users: LocalUser[] = [
    {
      id: createId(),
      full_name: 'Administrator',
      username: 'admin',
      password: 'admin123',
      role: 'admin',
      role_label: 'Super Admin',
      status: 'active',
      created_at: now,
      updated_at: now,
    },
  ];

  const userIdByUsername = new Map<string, string>();
  for (const t of SEED_TEACHERS) {
    const id = createId();
    userIdByUsername.set(t.username, id);
    users.push({
      id,
      full_name: t.full_name,
      username: t.username,
      password: 'guru123',
      role: 'member',
      role_label: t.role_label,
      status: 'active',
      created_at: now,
      updated_at: now,
    });
  }

  const logs = buildSeedAttendanceLogs(userIdByUsername, (idx) => `seed-log-${idx + 1}`);

  return {
    settings: {
      id: 1,
      ...SEED_SETTINGS,
      updated_at: now,
    },
    users,
    logs,
  };
}

function loadDb(): LocalPreviewDb {
  try {
    localStorage.removeItem(OLD_STORAGE_KEY);
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as LocalPreviewDb;
    }
  } catch {
    // reset seed
  }
  const seed = createSeedDb();
  saveDb(seed);
  return seed;
}

function saveDb(db: LocalPreviewDb): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function getCurrentSessionUser(db: LocalPreviewDb): LocalUser {
  const uid = localStorage.getItem(SESSION_KEY);
  const user = db.users.find((u) => u.id === uid);
  if (!user || user.status !== 'active') {
    localStorage.removeItem(SESSION_KEY);
    throw new Error('Sesi berakhir. Silakan masuk kembali.');
  }
  return user;
}

export const localStoreBackend = {
  async getPublicBranding(): Promise<BrandingInfo> {
    const db = loadDb();
    return {
      org_name: db.settings.org_name,
      org_subtitle: db.settings.org_subtitle,
      logo_url: db.settings.logo_url || './assets/logo.jpg',
      storage_mode: 'memory',
    };
  },

  async login(username: string, password: string): Promise<AuthResponse> {
    const db = loadDb();
    const uname = username.trim().toLowerCase();
    const user = db.users.find((u) => u.username === uname);
    if (!user || user.password !== password) {
      throw new Error('Username atau kata sandi salah.');
    }
    if (user.status === 'pending') {
      throw new Error('Akun Anda masih menunggu verifikasi Admin.');
    }
    if (user.status === 'rejected') {
      throw new Error('Pengajuan akun Anda ditolak oleh Admin.');
    }
    localStorage.setItem(SESSION_KEY, user.id);
    return {
      user: toPublicUser(user),
      branding: await this.getPublicBranding(),
    };
  },

  async register(input: {
    full_name: string;
    username: string;
    role_label: string;
    password: string;
  }): Promise<{ message: string }> {
    const db = loadDb();
    const fullName = input.full_name.trim();
    const username = input.username.trim().toLowerCase();
    const roleLabel = input.role_label.trim() || 'Guru';

    if (fullName.length < 3 || fullName.length > 80) {
      throw new Error('Nama lengkap minimal 3 karakter.');
    }
    if (!/^[a-zA-Z0-9._-]{3,32}$/.test(username)) {
      throw new Error('Username harus 3-32 karakter (huruf, angka, titik, garis bawah, atau hubung).');
    }
    if (input.password.length < 6) {
      throw new Error('Kata sandi minimal 6 karakter.');
    }
    if (db.users.some((u) => u.username === username)) {
      throw new Error('Username sudah digunakan. Pilih username lain.');
    }

    const now = new Date().toISOString();
    db.users.unshift({
      id: createId(),
      full_name: fullName,
      username,
      password: input.password,
      role: 'member',
      role_label: roleLabel.slice(0, 40),
      status: 'pending',
      created_at: now,
      updated_at: now,
    });
    saveDb(db);
    return {
      message: 'Pendaftaran berhasil! Akun Anda menunggu persetujuan Admin sebelum dapat masuk.',
    };
  },

  async logout(): Promise<void> {
    localStorage.removeItem(SESSION_KEY);
  },

  async me(): Promise<AuthResponse> {
    const db = loadDb();
    const user = getCurrentSessionUser(db);
    return {
      user: toPublicUser(user),
      branding: await this.getPublicBranding(),
    };
  },

  async getTodayAttendance(): Promise<TodayAttendancePayload> {
    const db = loadDb();
    const user = getCurrentSessionUser(db);
    const { todayIso, hhmm } = getWibParts();
    const todayLog =
      db.logs.find((l) => l.user_id === user.id && l.attendance_date === todayIso) || null;

    return {
      today_date: todayIso,
      today_display: formatIsoDateDDMMYYYY(todayIso),
      server_time_wib: hhmm,
      settings: db.settings,
      today_log: todayLog,
    };
  },

  async checkin(lat: number, lng: number): Promise<{ message: string }> {
    const db = loadDb();
    const user = getCurrentSessionUser(db);
    const now = new Date();
    const { todayIso, hhmm } = getWibParts(now);

    if (db.logs.some((l) => l.user_id === user.id && l.attendance_date === todayIso && l.checkin_time)) {
      throw new Error('Anda sudah melakukan Absen Datang hari ini.');
    }

    const distance = calculateHaversineMeters(
      lat,
      lng,
      db.settings.target_lat,
      db.settings.target_lng
    );
    if (distance > db.settings.radius_meters) {
      throw new Error(
        `Di luar jangkauan (${distance} m dari titik lokasi, maksimal ${db.settings.radius_meters} m).`
      );
    }

    const status =
      toMinutes(hhmm) <= toMinutes(db.settings.max_checkin_time) ? 'Tepat Waktu' : 'Terlambat';
    const isoNow = now.toISOString();
    db.logs.unshift({
      id: createId(),
      user_id: user.id,
      attendance_date: todayIso,
      checkin_time: isoNow,
      checkin_status: status,
      checkin_lat: lat,
      checkin_lng: lng,
      checkin_distance_m: distance,
      checkout_time: null,
      checkout_status: null,
      checkout_lat: null,
      checkout_lng: null,
      checkout_distance_m: null,
      created_at: isoNow,
      updated_at: isoNow,
    });
    saveDb(db);
    return { message: `Absen Datang berhasil dicatat (${status}).` };
  },

  async checkout(lat: number, lng: number): Promise<{ message: string }> {
    const db = loadDb();
    const user = getCurrentSessionUser(db);
    const now = new Date();
    const { todayIso, hhmm } = getWibParts(now);

    const log = db.logs.find((l) => l.user_id === user.id && l.attendance_date === todayIso);
    if (!log || !log.checkin_time) {
      throw new Error('Anda belum melakukan Absen Datang hari ini.');
    }
    if (log.checkout_time) {
      throw new Error('Anda sudah melakukan Absen Pulang hari ini.');
    }
    if (toMinutes(hhmm) < toMinutes(db.settings.min_checkout_time)) {
      throw new Error(
        `Belum memasuki jam pulang. Absen Pulang dibuka mulai pukul ${db.settings.min_checkout_time} WIB.`
      );
    }

    const distance = calculateHaversineMeters(
      lat,
      lng,
      db.settings.target_lat,
      db.settings.target_lng
    );
    if (distance > db.settings.radius_meters) {
      throw new Error(
        `Di luar jangkauan (${distance} m dari titik lokasi, maksimal ${db.settings.radius_meters} m).`
      );
    }

    log.checkout_time = now.toISOString();
    log.checkout_status = 'Pulang';
    log.checkout_lat = lat;
    log.checkout_lng = lng;
    log.checkout_distance_m = distance;
    log.updated_at = now.toISOString();
    saveDb(db);
    return { message: 'Absen Pulang berhasil dicatat.' };
  },

  async getMyHistory(): Promise<AttendanceLog[]> {
    const db = loadDb();
    const user = getCurrentSessionUser(db);
    return db.logs
      .filter((l) => l.user_id === user.id)
      .sort((a, b) => b.attendance_date.localeCompare(a.attendance_date));
  },

  async getAdminDashboard(): Promise<DashboardSummary> {
    const db = loadDb();
    const admin = getCurrentSessionUser(db);
    if (admin.role !== 'admin') throw new Error('Akses ditolak. Khusus Administrator.');

    const { todayIso } = getWibParts();
    const userMap = new Map(db.users.map((u) => [u.id, u]));
    const todayLogs: AttendanceLogWithUser[] = db.logs
      .filter((l) => l.attendance_date === todayIso)
      .map((l) => {
        const u = userMap.get(l.user_id);
        return {
          ...l,
          user: {
            id: l.user_id,
            full_name: u?.full_name || 'Pengguna',
            username: u?.username || '-',
            role_label: u?.role_label || 'Anggota',
          },
        };
      });

    const members = db.users.filter((u) => u.role === 'member');
    return {
      today_date: todayIso,
      today_display: formatIsoDateDDMMYYYY(todayIso),
      present_today_count: todayLogs.filter((l) => Boolean(l.checkin_time)).length,
      active_members_count: members.filter((u) => u.status === 'active').length,
      pending_verification_count: members.filter((u) => u.status === 'pending').length,
      today_logs: todayLogs,
    };
  },

  async getAdminUsers(): Promise<AdminUsersPayload> {
    const db = loadDb();
    const admin = getCurrentSessionUser(db);
    if (admin.role !== 'admin') throw new Error('Akses ditolak. Khusus Administrator.');

    const members = db.users.filter((u) => u.role !== 'admin').map(toPublicUser);
    return {
      pending: members.filter((u) => u.status === 'pending'),
      active: members.filter((u) => u.status === 'active'),
      rejected: members.filter((u) => u.status === 'rejected'),
    };
  },

  async updateUserStatus(id: string, status: 'active' | 'rejected'): Promise<{ message: string }> {
    const db = loadDb();
    const admin = getCurrentSessionUser(db);
    if (admin.role !== 'admin') throw new Error('Akses ditolak. Khusus Administrator.');

    const target = db.users.find((u) => u.id === id && u.role !== 'admin');
    if (!target) throw new Error('Pengguna tidak ditemukan.');
    target.status = status;
    target.updated_at = new Date().toISOString();
    saveDb(db);
    return {
      message:
        status === 'active'
          ? `${target.full_name} telah disetujui.`
          : `Pengajuan ${target.full_name} ditolak.`,
    };
  },

  async deleteUser(id: string): Promise<{ message: string }> {
    const db = loadDb();
    const admin = getCurrentSessionUser(db);
    if (admin.role !== 'admin') throw new Error('Akses ditolak. Khusus Administrator.');

    const idx = db.users.findIndex((u) => u.id === id);
    if (idx === -1) throw new Error('Pengguna tidak ditemukan.');
    if (db.users[idx].role === 'admin') throw new Error('Akun Administrator tidak dapat dihapus.');
    const name = db.users[idx].full_name;
    db.users.splice(idx, 1);
    db.logs = db.logs.filter((l) => l.user_id !== id);
    saveDb(db);
    return { message: `Akun ${name} telah dihapus.` };
  },

  async getAdminLogs(filter: { search?: string; date?: string }): Promise<AttendanceLogWithUser[]> {
    const db = loadDb();
    const admin = getCurrentSessionUser(db);
    if (admin.role !== 'admin') throw new Error('Akses ditolak. Khusus Administrator.');

    const userMap = new Map(db.users.map((u) => [u.id, u]));
    let list: AttendanceLogWithUser[] = db.logs
      .map((l) => {
        const u = userMap.get(l.user_id);
        return {
          ...l,
          user: {
            id: l.user_id,
            full_name: u?.full_name || 'Pengguna',
            username: u?.username || '-',
            role_label: u?.role_label || 'Anggota',
          },
        };
      })
      .sort((a, b) => {
        const dateCmp = b.attendance_date.localeCompare(a.attendance_date);
        if (dateCmp !== 0) return dateCmp;
        return (b.checkin_time || '').localeCompare(a.checkin_time || '');
      });

    if (filter.date) {
      list = list.filter((l) => l.attendance_date === filter.date);
    }
    if (filter.search?.trim()) {
      const q = filter.search.trim().toLowerCase();
      list = list.filter(
        (l) =>
          l.user.full_name.toLowerCase().includes(q) ||
          l.user.username.toLowerCase().includes(q)
      );
    }
    return list;
  },

  async getAdminSettings(): Promise<AppSettings> {
    const db = loadDb();
    const admin = getCurrentSessionUser(db);
    if (admin.role !== 'admin') throw new Error('Akses ditolak. Khusus Administrator.');
    return { ...db.settings };
  },

  async updateAdminSettings(
    input: Omit<AppSettings, 'id' | 'updated_at'>
  ): Promise<{ message: string; settings: AppSettings }> {
    const db = loadDb();
    const admin = getCurrentSessionUser(db);
    if (admin.role !== 'admin') throw new Error('Akses ditolak. Khusus Administrator.');

    db.settings = {
      id: 1,
      ...input,
      updated_at: new Date().toISOString(),
    };
    saveDb(db);
    return {
      message: 'Pengaturan wilayah & jadwal berhasil disimpan.',
      settings: { ...db.settings },
    };
  },
};
