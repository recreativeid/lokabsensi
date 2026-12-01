import bcrypt from 'bcryptjs';
import { MemoryRepository } from './memoryRepo';
import { SupabaseRepository } from './supabaseRepo';
import type { DataRepository } from './types';

const supabaseUrl = process.env.SUPABASE_URL?.trim() || '';
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
  process.env.SUPABASE_ANON_KEY?.trim() ||
  '';

export const storageMode: 'supabase' | 'memory' =
  supabaseUrl && supabaseKey ? 'supabase' : 'memory';

export const repo: DataRepository =
  storageMode === 'supabase'
    ? new SupabaseRepository(supabaseUrl, supabaseKey)
    : new MemoryRepository();

export async function initRepository(): Promise<void> {
  const defaultAdminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123';
  const hash = await bcrypt.hash(defaultAdminPassword, 10);
  await repo.ensureDefaultData(hash);
}
