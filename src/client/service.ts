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
import { api } from './api';
import { localStoreBackend } from './localStoreBackend';
import { SupabaseRpcBackend } from './supabaseRpcBackend';

declare global {
  interface Window {
    __LOKABSENSI_CONFIG__?: {
      supabaseUrl?: string;
      supabaseAnonKey?: string;
    };
  }
}

export type BackendKind = 'express' | 'supabase' | 'preview';

const SAVED_CFG_KEY = 'lokabsensi_supabase_cfg';

let activeKind: BackendKind = 'preview';
let rpcBackend: SupabaseRpcBackend | null = null;

function readSupabaseConfig(): { url: string; anonKey: string } | null {
  const fromWindow = window.__LOKABSENSI_CONFIG__;
  if (fromWindow?.supabaseUrl?.trim() && fromWindow?.supabaseAnonKey?.trim()) {
    return {
      url: fromWindow.supabaseUrl.trim(),
      anonKey: fromWindow.supabaseAnonKey.trim(),
    };
  }

  try {
    const raw = localStorage.getItem(SAVED_CFG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { url?: string; anonKey?: string };
      if (parsed.url?.trim() && parsed.anonKey?.trim()) {
        return { url: parsed.url.trim(), anonKey: parsed.anonKey.trim() };
      }
    }
  } catch {
    // ignore malformed local config
  }

  return null;
}

async function probeExpressServer(): Promise<boolean> {
  if (window.location.hostname.endsWith('github.io')) {
    return false;
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 1400);
  try {
    const res = await fetch('./api/health', {
      method: 'GET',
      credentials: 'same-origin',
      signal: controller.signal,
    });
    if (!res.ok) return false;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return false;
    const data = (await res.json()) as { ok?: boolean; app?: string };
    return Boolean(data.ok && data.app === 'LokAbsensi');
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function initService(): Promise<BackendKind> {
  const supaCfg = readSupabaseConfig();
  if (supaCfg) {
    rpcBackend = new SupabaseRpcBackend(supaCfg.url, supaCfg.anonKey);
    activeKind = 'supabase';
    return activeKind;
  }

  const hasExpress = await probeExpressServer();
  if (hasExpress) {
    activeKind = 'express';
    return activeKind;
  }

  activeKind = 'preview';
  return activeKind;
}

export function getBackendKind(): BackendKind {
  return activeKind;
}

export function hasSavedBrowserSupabaseConfig(): boolean {
  try {
    return Boolean(localStorage.getItem(SAVED_CFG_KEY));
  } catch {
    return false;
  }
}

export async function connectSupabaseInBrowser(url: string, anonKey: string): Promise<void> {
  const cleanUrl = url.trim().replace(/\/+$/, '');
  const cleanKey = anonKey.trim();
  if (!/^https:\/\/.+\.supabase\.co$/i.test(cleanUrl)) {
    throw new Error('URL Supabase harus berbentuk https://xxxx.supabase.co');
  }
  if (cleanKey.length < 20) {
    throw new Error('Supabase Anon Key tidak valid.');
  }

  const probe = new SupabaseRpcBackend(cleanUrl, cleanKey);
  await probe.getPublicBranding();

  localStorage.setItem(SAVED_CFG_KEY, JSON.stringify({ url: cleanUrl, anonKey: cleanKey }));
  rpcBackend = probe;
  activeKind = 'supabase';
}

export function disconnectBrowserSupabase(): void {
  localStorage.removeItem(SAVED_CFG_KEY);
  localStorage.removeItem('lokabsensi_rpc_token');
  rpcBackend = null;
  activeKind = 'preview';
}

export const lokabsensiService = {
  async getPublicBranding(): Promise<BrandingInfo> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.getPublicBranding();
    if (activeKind === 'express') return api.get<BrandingInfo>('./api/public/branding');
    return localStoreBackend.getPublicBranding();
  },

  async login(username: string, password: string): Promise<AuthResponse> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.login(username, password);
    if (activeKind === 'express') {
      return api.post<AuthResponse>('./api/auth/login', { username, password });
    }
    return localStoreBackend.login(username, password);
  },

  async register(input: {
    full_name: string;
    username: string;
    role_label: string;
    password: string;
  }): Promise<{ message: string }> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.register(input);
    if (activeKind === 'express') return api.post<{ message: string }>('./api/auth/register', input);
    return localStoreBackend.register(input);
  },

  async logout(): Promise<void> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.logout();
    if (activeKind === 'express') {
      await api.post('./api/auth/logout');
      return;
    }
    return localStoreBackend.logout();
  },

  async me(): Promise<AuthResponse> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.me();
    if (activeKind === 'express') return api.get<AuthResponse>('./api/auth/me');
    return localStoreBackend.me();
  },

  async getTodayAttendance(): Promise<TodayAttendancePayload> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.getTodayAttendance();
    if (activeKind === 'express') return api.get<TodayAttendancePayload>('./api/attendance/today');
    return localStoreBackend.getTodayAttendance();
  },

  async checkin(lat: number, lng: number): Promise<{ message: string }> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.checkin(lat, lng);
    if (activeKind === 'express') {
      return api.post<{ message: string }>('./api/attendance/checkin', { lat, lng });
    }
    return localStoreBackend.checkin(lat, lng);
  },

  async checkout(lat: number, lng: number): Promise<{ message: string }> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.checkout(lat, lng);
    if (activeKind === 'express') {
      return api.post<{ message: string }>('./api/attendance/checkout', { lat, lng });
    }
    return localStoreBackend.checkout(lat, lng);
  },

  async getMyHistory(): Promise<AttendanceLog[]> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.getMyHistory();
    if (activeKind === 'express') {
      const res = await api.get<{ logs: AttendanceLog[] }>('./api/attendance/history');
      return res.logs;
    }
    return localStoreBackend.getMyHistory();
  },

  async getAdminDashboard(): Promise<DashboardSummary> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.getAdminDashboard();
    if (activeKind === 'express') return api.get<DashboardSummary>('./api/admin/dashboard');
    return localStoreBackend.getAdminDashboard();
  },

  async getAdminUsers(): Promise<AdminUsersPayload> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.getAdminUsers();
    if (activeKind === 'express') return api.get<AdminUsersPayload>('./api/admin/users');
    return localStoreBackend.getAdminUsers();
  },

  async approveUser(id: string): Promise<{ message: string }> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.updateUserStatus(id, 'active');
    if (activeKind === 'express') {
      return api.patch<{ message: string }>(`./api/admin/users/${id}/approve`);
    }
    return localStoreBackend.updateUserStatus(id, 'active');
  },

  async rejectUser(id: string): Promise<{ message: string }> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.updateUserStatus(id, 'rejected');
    if (activeKind === 'express') {
      return api.patch<{ message: string }>(`./api/admin/users/${id}/reject`);
    }
    return localStoreBackend.updateUserStatus(id, 'rejected');
  },

  async deleteUser(id: string): Promise<{ message: string }> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.deleteUser(id);
    if (activeKind === 'express') return api.delete<{ message: string }>(`./api/admin/users/${id}`);
    return localStoreBackend.deleteUser(id);
  },

  async getAdminLogs(filter: { search?: string; date?: string }): Promise<AttendanceLogWithUser[]> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.getAdminLogs(filter);
    if (activeKind === 'express') {
      const params = new URLSearchParams();
      if (filter.search?.trim()) params.set('search', filter.search.trim());
      if (filter.date) params.set('date', filter.date);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await api.get<{ logs: AttendanceLogWithUser[] }>(`./api/admin/logs${qs}`);
      return res.logs;
    }
    return localStoreBackend.getAdminLogs(filter);
  },

  async getAdminSettings(): Promise<AppSettings> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.getAdminSettings();
    if (activeKind === 'express') {
      const res = await api.get<{ settings: AppSettings }>('./api/admin/settings');
      return res.settings;
    }
    return localStoreBackend.getAdminSettings();
  },

  async updateAdminSettings(
    input: Omit<AppSettings, 'id' | 'updated_at'>
  ): Promise<{ message: string; settings: AppSettings }> {
    if (activeKind === 'supabase' && rpcBackend) return rpcBackend.updateAdminSettings(input);
    if (activeKind === 'express') {
      return api.put<{ message: string; settings: AppSettings }>('./api/admin/settings', input);
    }
    return localStoreBackend.updateAdminSettings(input);
  },
};
