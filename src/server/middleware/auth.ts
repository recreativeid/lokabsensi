import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { PublicUser } from '../../shared/types';
import { repo } from '../repositories';

export const AUTH_COOKIE_NAME = 'lokabsensi_token';

interface JwtPayload {
  sub: string;
  role: 'admin' | 'member';
}

export interface AuthenticatedRequest extends Request {
  currentUser?: PublicUser;
}

function getJwtSecret(): string {
  return process.env.JWT_SECRET?.trim() || 'lokabsensi-dev-secret-change-in-production';
}

export function signAuthToken(user: PublicUser): string {
  return jwt.sign({ sub: user.id, role: user.role } satisfies JwtPayload, getJwtSecret(), {
    expiresIn: '7d',
  });
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  });
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;
    if (!token) {
      res.status(401).json({ error: 'Sesi berakhir. Silakan masuk kembali.' });
      return;
    }

    const decoded = jwt.verify(token, getJwtSecret()) as JwtPayload;
    const user = await repo.findUserById(decoded.sub);
    if (!user) {
      clearAuthCookie(res);
      res.status(401).json({ error: 'Akun tidak ditemukan.' });
      return;
    }

    if (user.status !== 'active') {
      clearAuthCookie(res);
      res.status(403).json({ error: 'Akun Anda belum aktif atau telah dinonaktifkan.' });
      return;
    }

    req.currentUser = user;
    next();
  } catch {
    clearAuthCookie(res);
    res.status(401).json({ error: 'Token sesi tidak valid. Silakan masuk kembali.' });
  }
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.currentUser || req.currentUser.role !== 'admin') {
    res.status(403).json({ error: 'Akses ditolak. Khusus Administrator.' });
    return;
  }
  next();
}
