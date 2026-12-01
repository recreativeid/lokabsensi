export type UserRole = 'admin' | 'member';
export type UserStatus = 'pending' | 'active' | 'rejected';
export type CheckinStatus = 'Tepat Waktu' | 'Terlambat';
export type CheckoutStatus = 'Tepat Waktu' | 'Pulang Awal' | 'Pulang' | 'Belum';

export interface PublicUser {
  id: string;
  full_name: string;
  username: string;
  role: UserRole;
  role_label: string;
  status: UserStatus;
  created_at: string;
  updated_at: string;
}

export interface StoredUser extends PublicUser {
  password_hash: string;
}

export interface AppSettings {
  id: number;
  org_name: string;
  org_subtitle: string;
  logo_url: string;
  target_lat: number;
  target_lng: number;
  radius_meters: number;
  max_checkin_time: string;
  min_checkout_time: string;
  updated_at: string;
}

export interface AttendanceLog {
  id: string;
  user_id: string;
  attendance_date: string; // YYYY-MM-DD
  checkin_time: string | null;
  checkin_status: CheckinStatus | null;
  checkin_lat: number | null;
  checkin_lng: number | null;
  checkin_distance_m: number | null;
  checkout_time: string | null;
  checkout_status: CheckoutStatus | null;
  checkout_lat: number | null;
  checkout_lng: number | null;
  checkout_distance_m: number | null;
  created_at: string;
  updated_at: string;
}

export interface AttendanceLogWithUser extends AttendanceLog {
  user: {
    id: string;
    full_name: string;
    username: string;
    role_label: string;
  };
}

export interface DashboardSummary {
  today_date: string;
  today_display: string;
  present_today_count: number;
  active_members_count: number;
  pending_verification_count: number;
  today_logs: AttendanceLogWithUser[];
}

export interface BrandingInfo {
  org_name: string;
  org_subtitle: string;
  logo_url: string;
  storage_mode: 'supabase' | 'memory';
}

export interface AuthResponse {
  user: PublicUser;
  branding: BrandingInfo;
}

export interface TodayAttendancePayload {
  today_date: string;
  today_display: string;
  server_time_wib: string;
  settings: AppSettings;
  today_log: AttendanceLog | null;
}

export interface AdminUsersPayload {
  pending: PublicUser[];
  active: PublicUser[];
  rejected: PublicUser[];
}

export interface ApiErrorResponse {
  error: string;
  code?: string;
  distance_m?: number;
  radius_meters?: number;
}
