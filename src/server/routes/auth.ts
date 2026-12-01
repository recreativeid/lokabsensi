import bcrypt from 'bcryptjs';
import { Router, type Request, type Response } from 'express';
import {
  clearAuthCookie,
  requireAuth,
  setAuthCookie,
  signAuthToken,
  type AuthenticatedRequest,
} from '../middleware/auth';
import { repo, storageMode } from '../repositories';

const router = Router();

const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,32}$/;

router.get('/public/branding', async (_req: Request, res: Response) => {
  try {
    const settings = await repo.getSettings();
    res.json({
      org_name: settings.org_name,
      org_subtitle: settings.org_subtitle,
      logo_url: settings.logo_url,
      storage_mode: storageMode,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal memuat info instansi.' });
  }
});

router.post('/auth/register', async (req: Request, res: Response) => {
  try {
    const fullName = String(req.body?.full_name || '').trim();
    const username = String(req.body?.username || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const roleLabel = String(req.body?.role_label || 'Guru').trim() || 'Guru';

    if (fullName.length < 3 || fullName.length > 80) {
      res.status(400).json({ error: 'Nama lengkap minimal 3 karakter.' });
      return;
    }

    if (!USERNAME_REGEX.test(username)) {
      res.status(400).json({
        error: 'Username harus 3–32 karakter (huruf, angka, titik, garis bawah, atau hubung).',
      });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: 'Kata sandi minimal 6 karakter.' });
      return;
    }

    const existing = await repo.findUserByUsername(username);
    if (existing) {
      res.status(409).json({ error: 'Username sudah digunakan. Pilih username lain.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await repo.createUser({
      full_name: fullName,
      username,
      password_hash: passwordHash,
      role: 'member',
      role_label: roleLabel.slice(0, 40),
      status: 'pending',
    });

    res.status(201).json({
      message: 'Pendaftaran berhasil! Akun Anda menunggu persetujuan Admin sebelum dapat masuk.',
      user: created,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal memproses pendaftaran.' });
  }
});

router.post('/auth/login', async (req: Request, res: Response) => {
  try {
    const username = String(req.body?.username || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!username || !password) {
      res.status(400).json({ error: 'Username dan kata sandi wajib diisi.' });
      return;
    }

    const user = await repo.findUserByUsername(username);
    if (!user) {
      res.status(401).json({ error: 'Username atau kata sandi salah.' });
      return;
    }

    const matches = await bcrypt.compare(password, user.password_hash);
    if (!matches) {
      res.status(401).json({ error: 'Username atau kata sandi salah.' });
      return;
    }

    if (user.status === 'pending') {
      res.status(403).json({
        error: 'Akun Anda masih menunggu verifikasi Admin.',
        code: 'ACCOUNT_PENDING',
      });
      return;
    }

    if (user.status === 'rejected') {
      res.status(403).json({
        error: 'Pengajuan akun Anda ditolak oleh Admin.',
        code: 'ACCOUNT_REJECTED',
      });
      return;
    }

    const { password_hash: _ignored, ...publicUser } = user;
    const token = signAuthToken(publicUser);
    setAuthCookie(res, token);

    const settings = await repo.getSettings();
    res.json({
      user: publicUser,
      branding: {
        org_name: settings.org_name,
        org_subtitle: settings.org_subtitle,
        logo_url: settings.logo_url,
        storage_mode: storageMode,
      },
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal masuk ke sistem.' });
  }
});

router.post('/auth/logout', (_req: Request, res: Response) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get('/auth/me', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const settings = await repo.getSettings();
    res.json({
      user: req.currentUser,
      branding: {
        org_name: settings.org_name,
        org_subtitle: settings.org_subtitle,
        logo_url: settings.logo_url,
        storage_mode: storageMode,
      },
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal memuat profil.' });
  }
});

export default router;
