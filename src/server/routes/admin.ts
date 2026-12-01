import { Router, type Response } from 'express';
import { requireAdmin, requireAuth, type AuthenticatedRequest } from '../middleware/auth';
import { repo } from '../repositories';
import {
  formatDateDisplay,
  formatIsoTimestampToHHMM,
  getTodayDateIso,
  isValidHHMM,
} from '../utils/time';

const router = Router();
router.use(requireAuth, requireAdmin);

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

router.get('/admin/dashboard', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const todayIso = getTodayDateIso();
    const [users, todayLogs] = await Promise.all([
      repo.listUsers(),
      repo.listAttendanceLogs({ date: todayIso }),
    ]);

    const members = users.filter((u) => u.role === 'member');
    const activeMembers = members.filter((u) => u.status === 'active');
    const pendingMembers = members.filter((u) => u.status === 'pending');

    res.json({
      today_date: todayIso,
      today_display: formatDateDisplay(todayIso),
      present_today_count: todayLogs.filter((l) => Boolean(l.checkin_time)).length,
      active_members_count: activeMembers.length,
      pending_verification_count: pendingMembers.length,
      today_logs: todayLogs,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal memuat dashboard.' });
  }
});

router.get('/admin/users', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const users = await repo.listUsers();
    const members = users.filter((u) => u.role !== 'admin');
    res.json({
      pending: members.filter((u) => u.status === 'pending'),
      active: members.filter((u) => u.status === 'active'),
      rejected: members.filter((u) => u.status === 'rejected'),
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal memuat data pengguna.' });
  }
});

router.patch('/admin/users/:id/approve', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id || '');
    const updated = await repo.updateUserStatus(id, 'active');
    if (!updated) {
      res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
      return;
    }
    res.json({ message: `${updated.full_name} telah disetujui.`, user: updated });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal menyetujui akun.' });
  }
});

router.patch('/admin/users/:id/reject', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id || '');
    const updated = await repo.updateUserStatus(id, 'rejected');
    if (!updated) {
      res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
      return;
    }
    res.json({ message: `Pengajuan ${updated.full_name} ditolak.`, user: updated });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal menolak akun.' });
  }
});

router.delete('/admin/users/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id || '');
    if (id === req.currentUser?.id) {
      res.status(400).json({ error: 'Tidak dapat menghapus akun sendiri.' });
      return;
    }
    const target = await repo.findUserById(id);
    if (!target) {
      res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
      return;
    }
    if (target.role === 'admin') {
      res.status(400).json({ error: 'Akun Administrator tidak dapat dihapus.' });
      return;
    }
    await repo.deleteUser(id);
    res.json({ message: `Akun ${target.full_name} telah dihapus.` });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal menghapus pengguna.' });
  }
});

router.get('/admin/logs', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const date = typeof req.query.date === 'string' ? req.query.date : undefined;
    const month = typeof req.query.month === 'string' ? req.query.month : undefined;

    const logs = await repo.listAttendanceLogs({ search, date, month });
    res.json({ logs });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal memuat log absensi.' });
  }
});

router.get('/admin/logs/export.csv', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const date = typeof req.query.date === 'string' ? req.query.date : undefined;
    const month = typeof req.query.month === 'string' ? req.query.month : undefined;

    const logs = await repo.listAttendanceLogs({ search, date, month });
    const headers = [
      'Nama',
      'Username',
      'Peran',
      'Tanggal',
      'Jam Masuk (WIB)',
      'Status Masuk',
      'Jarak Masuk (m)',
      'Koordinat Masuk',
      'Jam Pulang (WIB)',
      'Status Pulang',
      'Jarak Pulang (m)',
      'Koordinat Pulang',
    ];

    const lines = [headers.map(escapeCsvCell).join(',')];
    for (const log of logs) {
      const checkinCoords =
        log.checkin_lat !== null && log.checkin_lng !== null
          ? `${log.checkin_lat.toFixed(6)}, ${log.checkin_lng.toFixed(6)}`
          : '-';
      const checkoutCoords =
        log.checkout_lat !== null && log.checkout_lng !== null
          ? `${log.checkout_lat.toFixed(6)}, ${log.checkout_lng.toFixed(6)}`
          : '-';

      lines.push(
        [
          log.user.full_name,
          `@${log.user.username}`,
          log.user.role_label,
          formatDateDisplay(log.attendance_date),
          formatIsoTimestampToHHMM(log.checkin_time),
          log.checkin_status || '-',
          log.checkin_distance_m ?? '-',
          checkinCoords,
          formatIsoTimestampToHHMM(log.checkout_time),
          log.checkout_status || '-',
          log.checkout_distance_m ?? '-',
          checkoutCoords,
        ]
          .map(escapeCsvCell)
          .join(',')
      );
    }

    const csvBody = '\uFEFF' + lines.join('\r\n');
    const filename = `lokabsensi-log-${getTodayDateIso()}.csv`;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvBody);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal mengekspor CSV.' });
  }
});

router.get('/admin/settings', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const settings = await repo.getSettings();
    res.json({ settings });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal memuat pengaturan.' });
  }
});

router.put('/admin/settings', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const orgName = String(req.body?.org_name || '').trim();
    const orgSubtitle = String(req.body?.org_subtitle || '').trim();
    const logoUrl = String(req.body?.logo_url || '').trim();
    const targetLat = Number(req.body?.target_lat);
    const targetLng = Number(req.body?.target_lng);
    const radiusMeters = Math.round(Number(req.body?.radius_meters));
    const maxCheckinTime = String(req.body?.max_checkin_time || '').trim();
    const minCheckoutTime = String(req.body?.min_checkout_time || '').trim();

    if (orgName.length < 2 || orgName.length > 80) {
      res.status(400).json({ error: 'Nama instansi minimal 2 karakter.' });
      return;
    }

    if (!Number.isFinite(targetLat) || targetLat < -90 || targetLat > 90) {
      res.status(400).json({ error: 'Latitude harus di antara -90 sampai 90.' });
      return;
    }

    if (!Number.isFinite(targetLng) || targetLng < -180 || targetLng > 180) {
      res.status(400).json({ error: 'Longitude harus di antara -180 sampai 180.' });
      return;
    }

    if (!Number.isFinite(radiusMeters) || radiusMeters < 10 || radiusMeters > 100000) {
      res.status(400).json({ error: 'Radius jangkauan harus antara 10 hingga 100.000 meter.' });
      return;
    }

    if (!isValidHHMM(maxCheckinTime) || !isValidHHMM(minCheckoutTime)) {
      res.status(400).json({ error: 'Format jam harus HH:mm (contoh 09:00 dan 15:00).' });
      return;
    }

    if (logoUrl && !/^(\.\/|\/|https?:\/\/).+/i.test(logoUrl)) {
      res.status(400).json({ error: 'URL logo harus diawali ./, /, http://, atau https://.' });
      return;
    }

    const updated = await repo.updateSettings({
      org_name: orgName,
      org_subtitle: orgSubtitle || 'Presensi Lokasi Cerdas',
      logo_url: logoUrl,
      target_lat: targetLat,
      target_lng: targetLng,
      radius_meters: radiusMeters,
      max_checkin_time: maxCheckinTime,
      min_checkout_time: minCheckoutTime,
    });

    res.json({
      message: 'Pengaturan wilayah & jadwal berhasil disimpan.',
      settings: updated,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal menyimpan pengaturan.' });
  }
});

export default router;
