import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AdminUsersPayload,
  AppSettings,
  AttendanceLog,
  AttendanceLogWithUser,
  AuthResponse,
  BrandingInfo,
  DashboardSummary,
  TodayAttendancePayload,
} from '../shared/types';

const RPC_TOKEN_KEY = 'lokabsensi_rpc_token';

export class SupabaseRpcBackend {
  private client: SupabaseClient;

  constructor(url: string, anonKey: string) {
    this.client = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  private getToken(): string {
    return localStorage.getItem(RPC_TOKEN_KEY) || '';
  }

  private async rpc<T>(fn: string, params?: Record<string, unknown>): Promise<T> {
    const { data, error } = await this.client.rpc(fn, params);
    if (error) {
      throw new Error(error.message || 'Gagal berkomunikasi dengan Supabase.');
    }
    return data as T;
  }

  async getPublicBranding(): Promise<BrandingInfo> {
    return this.rpc<BrandingInfo>('lokabsensi_public_branding');
  }

  async login(username: string, password: string): Promise<AuthResponse> {
    const res = await this.rpc<AuthResponse & { token: string }>('lokabsensi_login', {
      p_username: username,
      p_password: password,
    });
    localStorage.setItem(RPC_TOKEN_KEY, res.token);
    return { user: res.user, branding: res.branding };
  }

  async register(input: {
    full_name: string;
    username: string;
    role_label: string;
    password: string;
  }): Promise<{ message: string }> {
    return this.rpc<{ message: string }>('lokabsensi_register', {
      p_full_name: input.full_name,
      p_username: input.username,
      p_password: input.password,
      p_role_label: input.role_label,
    });
  }

  async logout(): Promise<void> {
    const token = this.getToken();
    localStorage.removeItem(RPC_TOKEN_KEY);
    if (token) {
      await this.rpc('lokabsensi_logout', { p_token: token }).catch(() => undefined);
    }
  }

  async me(): Promise<AuthResponse> {
    const token = this.getToken();
    if (!token) throw new Error('Belum masuk.');
    try {
      return await this.rpc<AuthResponse>('lokabsensi_me', { p_token: token });
    } catch (err) {
      localStorage.removeItem(RPC_TOKEN_KEY);
      throw err;
    }
  }

  async getTodayAttendance(): Promise<TodayAttendancePayload> {
    return this.rpc<TodayAttendancePayload>('lokabsensi_today', { p_token: this.getToken() });
  }

  async checkin(lat: number, lng: number): Promise<{ message: string }> {
    return this.rpc<{ message: string }>('lokabsensi_checkin', {
      p_token: this.getToken(),
      p_lat: lat,
      p_lng: lng,
    });
  }

  async checkout(lat: number, lng: number): Promise<{ message: string }> {
    return this.rpc<{ message: string }>('lokabsensi_checkout', {
      p_token: this.getToken(),
      p_lat: lat,
      p_lng: lng,
    });
  }

  async getMyHistory(): Promise<AttendanceLog[]> {
    const res = await this.rpc<{ logs: AttendanceLog[] }>('lokabsensi_my_history', {
      p_token: this.getToken(),
    });
    return res.logs;
  }

  async getAdminDashboard(): Promise<DashboardSummary> {
    return this.rpc<DashboardSummary>('lokabsensi_admin_dashboard', {
      p_token: this.getToken(),
    });
  }

  async getAdminUsers(): Promise<AdminUsersPayload> {
    return this.rpc<AdminUsersPayload>('lokabsensi_admin_users', {
      p_token: this.getToken(),
    });
  }

  async updateUserStatus(id: string, status: 'active' | 'rejected'): Promise<{ message: string }> {
    return this.rpc<{ message: string }>('lokabsensi_admin_update_user_status', {
      p_token: this.getToken(),
      p_user_id: id,
      p_status: status,
    });
  }

  async deleteUser(id: string): Promise<{ message: string }> {
    return this.rpc<{ message: string }>('lokabsensi_admin_delete_user', {
      p_token: this.getToken(),
      p_user_id: id,
    });
  }

  async getAdminLogs(filter: { search?: string; date?: string }): Promise<AttendanceLogWithUser[]> {
    const res = await this.rpc<{ logs: AttendanceLogWithUser[] }>('lokabsensi_admin_logs', {
      p_token: this.getToken(),
      p_search: filter.search || null,
      p_date: filter.date || null,
    });
    return res.logs;
  }

  async getAdminSettings(): Promise<AppSettings> {
    const res = await this.rpc<{ settings: AppSettings }>('lokabsensi_admin_get_settings', {
      p_token: this.getToken(),
    });
    return res.settings;
  }

  async updateAdminSettings(
    input: Omit<AppSettings, 'id' | 'updated_at'>
  ): Promise<{ message: string; settings: AppSettings }> {
    return this.rpc<{ message: string; settings: AppSettings }>(
      'lokabsensi_admin_update_settings',
      {
        p_token: this.getToken(),
        p_org_name: input.org_name,
        p_org_subtitle: input.org_subtitle,
        p_logo_url: input.logo_url,
        p_target_lat: input.target_lat,
        p_target_lng: input.target_lng,
        p_radius_meters: input.radius_meters,
        p_max_checkin_time: input.max_checkin_time,
        p_min_checkout_time: input.min_checkout_time,
      }
    );
  }
}
