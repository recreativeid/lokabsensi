import type {
  AppSettings,
  AttendanceLog,
  AttendanceLogWithUser,
  CheckinStatus,
  CheckoutStatus,
  PublicUser,
  StoredUser,
  UserRole,
  UserStatus,
} from '../../shared/types';

export interface CreateUserInput {
  full_name: string;
  username: string;
  password_hash: string;
  role: UserRole;
  role_label: string;
  status: UserStatus;
}

export interface UpdateSettingsInput {
  org_name: string;
  org_subtitle: string;
  logo_url: string;
  target_lat: number;
  target_lng: number;
  radius_meters: number;
  max_checkin_time: string;
  min_checkout_time: string;
}

export interface UpsertCheckinInput {
  user_id: string;
  attendance_date: string;
  checkin_time: string;
  checkin_status: CheckinStatus;
  checkin_lat: number;
  checkin_lng: number;
  checkin_distance_m: number;
}

export interface UpdateCheckoutInput {
  user_id: string;
  attendance_date: string;
  checkout_time: string;
  checkout_status: CheckoutStatus;
  checkout_lat: number;
  checkout_lng: number;
  checkout_distance_m: number;
}

export interface LogQueryFilter {
  search?: string;
  date?: string;
  month?: string;
}

export interface DataRepository {
  ensureDefaultData(defaultAdminPasswordHash: string): Promise<void>;

  getSettings(): Promise<AppSettings>;
  updateSettings(input: UpdateSettingsInput): Promise<AppSettings>;

  findUserByUsername(username: string): Promise<StoredUser | null>;
  findUserById(id: string): Promise<PublicUser | null>;
  createUser(input: CreateUserInput): Promise<PublicUser>;
  listUsers(): Promise<PublicUser[]>;
  updateUserStatus(id: string, status: UserStatus): Promise<PublicUser | null>;
  deleteUser(id: string): Promise<boolean>;

  getAttendanceByUserAndDate(userId: string, dateIso: string): Promise<AttendanceLog | null>;
  recordCheckin(input: UpsertCheckinInput): Promise<AttendanceLog>;
  recordCheckout(input: UpdateCheckoutInput): Promise<AttendanceLog>;
  listUserAttendanceHistory(userId: string, limit?: number): Promise<AttendanceLog[]>;
  listAttendanceLogs(filter?: LogQueryFilter): Promise<AttendanceLogWithUser[]>;
}
