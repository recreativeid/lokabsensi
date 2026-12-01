import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AppSettings,
  AttendanceLog,
  AttendanceLogWithUser,
  PublicUser,
  StoredUser,
  UserStatus,
} from '../../shared/types';
import type {
  CreateUserInput,
  DataRepository,
  LogQueryFilter,
  UpdateCheckoutInput,
  UpdateSettingsInput,
  UpsertCheckinInput,
} from './types';

function toPublicUser(row: StoredUser): PublicUser {
  const { password_hash: _ignored, ...rest } = row;
  return rest;
}

export class SupabaseRepository implements DataRepository {
  private client: SupabaseClient;

  constructor(supabaseUrl: string, supabaseKey: string) {
    this.client = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  async ensureDefaultData(defaultAdminPasswordHash: string): Promise<void> {
    const { data: settingsRow } = await this.client
      .from('app_settings')
      .select('id')
      .eq('id', 1)
      .maybeSingle();

    if (!settingsRow) {
      const { error } = await this.client.from('app_settings').insert({
        id: 1,
        org_name: 'LokAbsensi',
        org_subtitle: 'Presensi Lokasi Cerdas',
        logo_url: './assets/logo.jpg',
        target_lat: -7.31533,
        target_lng: 110.17606,
        radius_meters: 100,
        max_checkin_time: '09:00',
        min_checkout_time: '15:00',
      });
      if (error) {
        throw new Error(`Gagal inisialisasi app_settings Supabase: ${error.message}`);
      }
    }

    const { data: existingAdmin } = await this.client
      .from('users')
      .select('id')
      .eq('username', 'admin')
      .maybeSingle();

    if (!existingAdmin) {
      const { error } = await this.client.from('users').insert({
        full_name: 'Administrator',
        username: 'admin',
        password_hash: defaultAdminPasswordHash,
        role: 'admin',
        role_label: 'Super Admin',
        status: 'active',
      });
      if (error) {
        throw new Error(`Gagal membuat akun admin default Supabase: ${error.message}`);
      }
    }
  }

  async getSettings(): Promise<AppSettings> {
    const { data, error } = await this.client
      .from('app_settings')
      .select('*')
      .eq('id', 1)
      .single();

    if (error || !data) {
      throw new Error(`Gagal memuat pengaturan: ${error?.message || 'Data kosong'}`);
    }
    return data as AppSettings;
  }

  async updateSettings(input: UpdateSettingsInput): Promise<AppSettings> {
    const { data, error } = await this.client
      .from('app_settings')
      .upsert({
        id: 1,
        ...input,
        updated_at: new Date().toISOString(),
      })
      .select('*')
      .single();

    if (error || !data) {
      throw new Error(`Gagal menyimpan pengaturan: ${error?.message || 'Error'}`);
    }
    return data as AppSettings;
  }

  async findUserByUsername(username: string): Promise<StoredUser | null> {
    const { data, error } = await this.client
      .from('users')
      .select('*')
      .eq('username', username.toLowerCase())
      .maybeSingle();

    if (error) {
      throw new Error(`Gagal mencari user: ${error.message}`);
    }
    return (data as StoredUser | null) ?? null;
  }

  async findUserById(id: string): Promise<PublicUser | null> {
    const { data, error } = await this.client
      .from('users')
      .select('id, full_name, username, role, role_label, status, created_at, updated_at')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new Error(`Gagal memuat user: ${error.message}`);
    }
    return (data as PublicUser | null) ?? null;
  }

  async createUser(input: CreateUserInput): Promise<PublicUser> {
    const { data, error } = await this.client
      .from('users')
      .insert({
        full_name: input.full_name,
        username: input.username.toLowerCase(),
        password_hash: input.password_hash,
        role: input.role,
        role_label: input.role_label,
        status: input.status,
      })
      .select('id, full_name, username, role, role_label, status, created_at, updated_at')
      .single();

    if (error || !data) {
      throw new Error(`Gagal mendaftarkan user: ${error?.message || 'Error'}`);
    }
    return data as PublicUser;
  }

  async listUsers(): Promise<PublicUser[]> {
    const { data, error } = await this.client
      .from('users')
      .select('id, full_name, username, role, role_label, status, created_at, updated_at')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Gagal memuat daftar pengguna: ${error.message}`);
    }
    return (data as PublicUser[]) ?? [];
  }

  async updateUserStatus(id: string, status: UserStatus): Promise<PublicUser | null> {
    const { data, error } = await this.client
      .from('users')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('id, full_name, username, role, role_label, status, created_at, updated_at')
      .maybeSingle();

    if (error) {
      throw new Error(`Gagal memperbarui status user: ${error.message}`);
    }
    return (data as PublicUser | null) ?? null;
  }

  async deleteUser(id: string): Promise<boolean> {
    const { error } = await this.client.from('users').delete().eq('id', id);
    if (error) {
      throw new Error(`Gagal menghapus user: ${error.message}`);
    }
    return true;
  }

  async getAttendanceByUserAndDate(userId: string, dateIso: string): Promise<AttendanceLog | null> {
    const { data, error } = await this.client
      .from('attendance_logs')
      .select('*')
      .eq('user_id', userId)
      .eq('attendance_date', dateIso)
      .maybeSingle();

    if (error) {
      throw new Error(`Gagal memuat presensi hari ini: ${error.message}`);
    }
    return (data as AttendanceLog | null) ?? null;
  }

  async recordCheckin(input: UpsertCheckinInput): Promise<AttendanceLog> {
    const { data, error } = await this.client
      .from('attendance_logs')
      .insert({
        user_id: input.user_id,
        attendance_date: input.attendance_date,
        checkin_time: input.checkin_time,
        checkin_status: input.checkin_status,
        checkin_lat: input.checkin_lat,
        checkin_lng: input.checkin_lng,
        checkin_distance_m: input.checkin_distance_m,
        updated_at: new Date().toISOString(),
      })
      .select('*')
      .single();

    if (error || !data) {
      throw new Error(`Gagal mencatat absen datang: ${error?.message || 'Error'}`);
    }
    return data as AttendanceLog;
  }

  async recordCheckout(input: UpdateCheckoutInput): Promise<AttendanceLog> {
    const { data, error } = await this.client
      .from('attendance_logs')
      .update({
        checkout_time: input.checkout_time,
        checkout_status: input.checkout_status,
        checkout_lat: input.checkout_lat,
        checkout_lng: input.checkout_lng,
        checkout_distance_m: input.checkout_distance_m,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', input.user_id)
      .eq('attendance_date', input.attendance_date)
      .select('*')
      .single();

    if (error || !data) {
      throw new Error(`Gagal mencatat absen pulang: ${error?.message || 'Error'}`);
    }
    return data as AttendanceLog;
  }

  async listUserAttendanceHistory(userId: string, limit = 60): Promise<AttendanceLog[]> {
    const { data, error } = await this.client
      .from('attendance_logs')
      .select('*')
      .eq('user_id', userId)
      .order('attendance_date', { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(`Gagal memuat riwayat absensi: ${error.message}`);
    }
    return (data as AttendanceLog[]) ?? [];
  }

  async listAttendanceLogs(filter: LogQueryFilter = {}): Promise<AttendanceLogWithUser[]> {
    let query = this.client
      .from('attendance_logs')
      .select(
        '*, user:users!attendance_logs_user_id_fkey(id, full_name, username, role_label)'
      )
      .order('attendance_date', { ascending: false })
      .order('checkin_time', { ascending: false });

    if (filter.date) {
      query = query.eq('attendance_date', filter.date);
    } else if (filter.month && /^\d{4}-\d{2}$/.test(filter.month)) {
      const start = `${filter.month}-01`;
      const [y, m] = filter.month.split('-').map(Number);
      const nextMonth = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, '0')}-01`;
      query = query.gte('attendance_date', start).lt('attendance_date', nextMonth);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(`Gagal memuat log absensi: ${error.message}`);
    }

    const rows = ((data as unknown[]) ?? []).map((item) => {
      const row = item as AttendanceLog & { user: AttendanceLogWithUser['user'] | AttendanceLogWithUser['user'][] };
      const userObj = Array.isArray(row.user) ? row.user[0] : row.user;
      return {
        ...row,
        user: userObj ?? {
          id: row.user_id,
          full_name: 'Pengguna',
          username: '-',
          role_label: 'Anggota',
        },
      };
    });

    if (filter.search && filter.search.trim()) {
      const q = filter.search.trim().toLowerCase();
      return rows.filter(
        (r) =>
          r.user.full_name.toLowerCase().includes(q) ||
          r.user.username.toLowerCase().includes(q)
      );
    }

    return rows;
  }
}

export { toPublicUser };
