import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import type {
  AppSettings,
  AttendanceLog,
  AttendanceLogWithUser,
  PublicUser,
  StoredUser,
  UserStatus,
} from '../../shared/types';
import { getTodayDateIso } from '../utils/time';
import type {
  CreateUserInput,
  DataRepository,
  LogQueryFilter,
  UpdateCheckoutInput,
  UpdateSettingsInput,
  UpsertCheckinInput,
} from './types';

function toPublicUser(user: StoredUser): PublicUser {
  const { password_hash: _ignored, ...pub } = user;
  return pub;
}

/**
 * In-memory repository used automatically when Supabase credentials are not yet configured.
 * Allows instant local preview and UI testing of every desktop & mobile screen.
 */
export class MemoryRepository implements DataRepository {
  private settings: AppSettings;
  private users: StoredUser[] = [];
  private logs: AttendanceLog[] = [];
  private seeded = false;

  constructor() {
    this.settings = {
      id: 1,
      org_name: 'LokAbsensi',
      org_subtitle: 'TK BA AR RAHMAH • Mode Preview',
      logo_url: './assets/logo.jpg',
      target_lat: -7.31533,
      target_lng: 110.17606,
      radius_meters: 30000,
      max_checkin_time: '09:00',
      min_checkout_time: '15:00',
      updated_at: new Date().toISOString(),
    };
  }

  async ensureDefaultData(defaultAdminPasswordHash: string): Promise<void> {
    if (this.seeded) return;
    this.seeded = true;

    const now = new Date().toISOString();
    const memberHash = await bcrypt.hash('guru123', 10);

    const adminId = crypto.randomUUID();
    const sriId = crypto.randomUUID();
    const indraId = crypto.randomUUID();
    const fitriId = crypto.randomUUID();
    const pujiId = crypto.randomUUID();
    const pendingId = crypto.randomUUID();

    this.users.push(
      {
        id: adminId,
        full_name: 'Administrator',
        username: 'admin',
        password_hash: defaultAdminPasswordHash,
        role: 'admin',
        role_label: 'Super Admin',
        status: 'active',
        created_at: now,
        updated_at: now,
      },
      {
        id: sriId,
        full_name: 'Sri Rejeki, S.Pd',
        username: 'sri123',
        password_hash: memberHash,
        role: 'member',
        role_label: 'Guru',
        status: 'active',
        created_at: now,
        updated_at: now,
      },
      {
        id: indraId,
        full_name: 'Indra Hardiyanti, S.Pd',
        username: 'indra123',
        password_hash: memberHash,
        role: 'member',
        role_label: 'Guru',
        status: 'active',
        created_at: now,
        updated_at: now,
      },
      {
        id: fitriId,
        full_name: 'Fitriyani, S.Pd',
        username: 'fitri123',
        password_hash: memberHash,
        role: 'member',
        role_label: 'Guru',
        status: 'active',
        created_at: now,
        updated_at: now,
      },
      {
        id: pujiId,
        full_name: 'Puji Setiya Utami, S.Ag',
        username: 'tami123',
        password_hash: memberHash,
        role: 'member',
        role_label: 'Guru',
        status: 'active',
        created_at: now,
        updated_at: now,
      },
      {
        id: pendingId,
        full_name: 'Rina Kusuma, S.Pd',
        username: 'rina2026',
        password_hash: memberHash,
        role: 'member',
        role_label: 'Guru',
        status: 'pending',
        created_at: now,
        updated_at: now,
      }
    );

    const today = getTodayDateIso();
    const yesterdayDate = new Date(Date.now() - 86_400_000);
    const yesterday = getTodayDateIso(yesterdayDate);
    const twoDaysAgo = getTodayDateIso(new Date(Date.now() - 2 * 86_400_000));

    this.logs.push(
      {
        id: crypto.randomUUID(),
        user_id: indraId,
        attendance_date: today,
        checkin_time: `${today}T00:26:00.000Z`,
        checkin_status: 'Tepat Waktu',
        checkin_lat: -7.3148,
        checkin_lng: 110.1759,
        checkin_distance_m: 61,
        checkout_time: null,
        checkout_status: null,
        checkout_lat: null,
        checkout_lng: null,
        checkout_distance_m: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        user_id: fitriId,
        attendance_date: today,
        checkin_time: `${today}T00:12:00.000Z`,
        checkin_status: 'Tepat Waktu',
        checkin_lat: -7.3151,
        checkin_lng: 110.1763,
        checkin_distance_m: 36,
        checkout_time: null,
        checkout_status: null,
        checkout_lat: null,
        checkout_lng: null,
        checkout_distance_m: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        user_id: pujiId,
        attendance_date: today,
        checkin_time: `${today}T02:18:00.000Z`,
        checkin_status: 'Terlambat',
        checkin_lat: -7.3159,
        checkin_lng: 110.1752,
        checkin_distance_m: 114,
        checkout_time: null,
        checkout_status: null,
        checkout_lat: null,
        checkout_lng: null,
        checkout_distance_m: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        user_id: sriId,
        attendance_date: yesterday,
        checkin_time: `${yesterday}T00:03:00.000Z`,
        checkin_status: 'Tepat Waktu',
        checkin_lat: -7.3152,
        checkin_lng: 110.176,
        checkin_distance_m: 16,
        checkout_time: `${yesterday}T08:12:00.000Z`,
        checkout_status: 'Tepat Waktu',
        checkout_lat: -7.3153,
        checkout_lng: 110.1761,
        checkout_distance_m: 6,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        user_id: sriId,
        attendance_date: twoDaysAgo,
        checkin_time: `${twoDaysAgo}T02:35:00.000Z`,
        checkin_status: 'Terlambat',
        checkin_lat: -7.315,
        checkin_lng: 110.1764,
        checkin_distance_m: 52,
        checkout_time: `${twoDaysAgo}T08:05:00.000Z`,
        checkout_status: 'Tepat Waktu',
        checkout_lat: -7.3151,
        checkout_lng: 110.1762,
        checkout_distance_m: 30,
        created_at: now,
        updated_at: now,
      }
    );
  }

  async getSettings(): Promise<AppSettings> {
    return { ...this.settings };
  }

  async updateSettings(input: UpdateSettingsInput): Promise<AppSettings> {
    this.settings = {
      id: 1,
      ...input,
      updated_at: new Date().toISOString(),
    };
    return { ...this.settings };
  }

  async findUserByUsername(username: string): Promise<StoredUser | null> {
    const found = this.users.find((u) => u.username === username.toLowerCase());
    return found ? { ...found } : null;
  }

  async findUserById(id: string): Promise<PublicUser | null> {
    const found = this.users.find((u) => u.id === id);
    return found ? toPublicUser(found) : null;
  }

  async createUser(input: CreateUserInput): Promise<PublicUser> {
    const now = new Date().toISOString();
    const user: StoredUser = {
      id: crypto.randomUUID(),
      full_name: input.full_name,
      username: input.username.toLowerCase(),
      password_hash: input.password_hash,
      role: input.role,
      role_label: input.role_label,
      status: input.status,
      created_at: now,
      updated_at: now,
    };
    this.users.unshift(user);
    return toPublicUser(user);
  }

  async listUsers(): Promise<PublicUser[]> {
    return this.users.map(toPublicUser);
  }

  async updateUserStatus(id: string, status: UserStatus): Promise<PublicUser | null> {
    const user = this.users.find((u) => u.id === id);
    if (!user) return null;
    user.status = status;
    user.updated_at = new Date().toISOString();
    return toPublicUser(user);
  }

  async deleteUser(id: string): Promise<boolean> {
    const idx = this.users.findIndex((u) => u.id === id);
    if (idx === -1) return false;
    this.users.splice(idx, 1);
    this.logs = this.logs.filter((l) => l.user_id !== id);
    return true;
  }

  async getAttendanceByUserAndDate(userId: string, dateIso: string): Promise<AttendanceLog | null> {
    const log = this.logs.find((l) => l.user_id === userId && l.attendance_date === dateIso);
    return log ? { ...log } : null;
  }

  async recordCheckin(input: UpsertCheckinInput): Promise<AttendanceLog> {
    const now = new Date().toISOString();
    const log: AttendanceLog = {
      id: crypto.randomUUID(),
      user_id: input.user_id,
      attendance_date: input.attendance_date,
      checkin_time: input.checkin_time,
      checkin_status: input.checkin_status,
      checkin_lat: input.checkin_lat,
      checkin_lng: input.checkin_lng,
      checkin_distance_m: input.checkin_distance_m,
      checkout_time: null,
      checkout_status: null,
      checkout_lat: null,
      checkout_lng: null,
      checkout_distance_m: null,
      created_at: now,
      updated_at: now,
    };
    this.logs.unshift(log);
    return { ...log };
  }

  async recordCheckout(input: UpdateCheckoutInput): Promise<AttendanceLog> {
    const log = this.logs.find(
      (l) => l.user_id === input.user_id && l.attendance_date === input.attendance_date
    );
    if (!log) {
      throw new Error('Data absen masuk hari ini tidak ditemukan.');
    }
    log.checkout_time = input.checkout_time;
    log.checkout_status = input.checkout_status;
    log.checkout_lat = input.checkout_lat;
    log.checkout_lng = input.checkout_lng;
    log.checkout_distance_m = input.checkout_distance_m;
    log.updated_at = new Date().toISOString();
    return { ...log };
  }

  async listUserAttendanceHistory(userId: string, limit = 60): Promise<AttendanceLog[]> {
    return this.logs
      .filter((l) => l.user_id === userId)
      .sort((a, b) => b.attendance_date.localeCompare(a.attendance_date))
      .slice(0, limit)
      .map((l) => ({ ...l }));
  }

  async listAttendanceLogs(filter: LogQueryFilter = {}): Promise<AttendanceLogWithUser[]> {
    const userMap = new Map(this.users.map((u) => [u.id, u]));
    let result = this.logs
      .map((log): AttendanceLogWithUser => {
        const u = userMap.get(log.user_id);
        return {
          ...log,
          user: u
            ? {
                id: u.id,
                full_name: u.full_name,
                username: u.username,
                role_label: u.role_label,
              }
            : {
                id: log.user_id,
                full_name: 'Pengguna',
                username: '-',
                role_label: 'Anggota',
              },
        };
      })
      .sort((a, b) => {
        const dateCmp = b.attendance_date.localeCompare(a.attendance_date);
        if (dateCmp !== 0) return dateCmp;
        return (b.checkin_time || '').localeCompare(a.checkin_time || '');
      });

    if (filter.date) {
      result = result.filter((l) => l.attendance_date === filter.date);
    } else if (filter.month && /^\d{4}-\d{2}$/.test(filter.month)) {
      result = result.filter((l) => l.attendance_date.startsWith(filter.month!));
    }

    if (filter.search && filter.search.trim()) {
      const q = filter.search.trim().toLowerCase();
      result = result.filter(
        (l) =>
          l.user.full_name.toLowerCase().includes(q) ||
          l.user.username.toLowerCase().includes(q)
      );
    }

    return result;
  }
}
