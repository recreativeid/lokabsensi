import { Router, type Response } from 'express';
import { calculateHaversineMeters } from '../../shared/geo';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth';
import { repo } from '../repositories';
import {
  formatDateDisplay,
  getTimeHHMMInTz,
  getTodayDateIso,
  parseHHMMToMinutes,
} from '../utils/time';

const router = Router();
router.use(requireAuth);

function parseCoords(body: unknown): { lat: number; lng: number } | null {
  const lat = Number((body as { lat?: unknown })?.lat);
  const lng = Number((body as { lng?: unknown })?.lng);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }
  return { lat, lng };
}

router.get('/attendance/today', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.currentUser!.id;
    const todayIso = getTodayDateIso();
    const [settings, todayLog] = await Promise.all([
      repo.getSettings(),
      repo.getAttendanceByUserAndDate(userId, todayIso),
    ]);

    res.json({
      today_date: todayIso,
      today_display: formatDateDisplay(todayIso),
      server_time_wib: getTimeHHMMInTz(),
      settings,
      today_log: todayLog,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal memuat status presensi.' });
  }
});

router.post('/attendance/checkin', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const coords = parseCoords(req.body);
    if (!coords) {
      res.status(400).json({ error: 'Koordinat GPS tidak valid. Aktifkan GPS perangkat Anda.' });
      return;
    }

    const userId = req.currentUser!.id;
    const now = new Date();
    const todayIso = getTodayDateIso(now);

    const [settings, existing] = await Promise.all([
      repo.getSettings(),
      repo.getAttendanceByUserAndDate(userId, todayIso),
    ]);

    if (existing?.checkin_time) {
      res.status(409).json({ error: 'Anda sudah melakukan Absen Datang hari ini.' });
      return;
    }

    const distanceMeters = calculateHaversineMeters(
      coords.lat,
      coords.lng,
      settings.target_lat,
      settings.target_lng
    );

    if (distanceMeters > settings.radius_meters) {
      res.status(400).json({
        error: `Di luar jangkauan (${distanceMeters} m dari titik lokasi, maksimal ${settings.radius_meters} m).`,
        code: 'OUT_OF_RANGE',
        distance_m: distanceMeters,
        radius_meters: settings.radius_meters,
      });
      return;
    }

    const nowMinutes = parseHHMMToMinutes(getTimeHHMMInTz(now));
    const maxMinutes = parseHHMMToMinutes(settings.max_checkin_time);
    const checkinStatus = nowMinutes <= maxMinutes ? 'Tepat Waktu' : 'Terlambat';

    const log = await repo.recordCheckin({
      user_id: userId,
      attendance_date: todayIso,
      checkin_time: now.toISOString(),
      checkin_status: checkinStatus,
      checkin_lat: coords.lat,
      checkin_lng: coords.lng,
      checkin_distance_m: distanceMeters,
    });

    res.status(201).json({
      message: `Absen Datang berhasil dicatat (${checkinStatus}).`,
      log,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal mencatat absen datang.' });
  }
});

router.post('/attendance/checkout', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const coords = parseCoords(req.body);
    if (!coords) {
      res.status(400).json({ error: 'Koordinat GPS tidak valid. Aktifkan GPS perangkat Anda.' });
      return;
    }

    const userId = req.currentUser!.id;
    const now = new Date();
    const todayIso = getTodayDateIso(now);

    const [settings, existing] = await Promise.all([
      repo.getSettings(),
      repo.getAttendanceByUserAndDate(userId, todayIso),
    ]);

    if (!existing || !existing.checkin_time) {
      res.status(400).json({ error: 'Anda belum melakukan Absen Datang hari ini.' });
      return;
    }

    if (existing.checkout_time) {
      res.status(409).json({ error: 'Anda sudah melakukan Absen Pulang hari ini.' });
      return;
    }

    const nowHHMM = getTimeHHMMInTz(now);
    const nowMinutes = parseHHMMToMinutes(nowHHMM);
    const minCheckoutMinutes = parseHHMMToMinutes(settings.min_checkout_time);

    if (nowMinutes < minCheckoutMinutes) {
      res.status(400).json({
        error: `Belum memasuki jam pulang. Absen Pulang dibuka mulai pukul ${settings.min_checkout_time} WIB.`,
        code: 'EARLY_CHECKOUT',
      });
      return;
    }

    const distanceMeters = calculateHaversineMeters(
      coords.lat,
      coords.lng,
      settings.target_lat,
      settings.target_lng
    );

    if (distanceMeters > settings.radius_meters) {
      res.status(400).json({
        error: `Di luar jangkauan (${distanceMeters} m dari titik lokasi, maksimal ${settings.radius_meters} m).`,
        code: 'OUT_OF_RANGE',
        distance_m: distanceMeters,
        radius_meters: settings.radius_meters,
      });
      return;
    }

    const log = await repo.recordCheckout({
      user_id: userId,
      attendance_date: todayIso,
      checkout_time: now.toISOString(),
      checkout_status: 'Tepat Waktu',
      checkout_lat: coords.lat,
      checkout_lng: coords.lng,
      checkout_distance_m: distanceMeters,
    });

    res.json({
      message: 'Absen Pulang berhasil dicatat.',
      log,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal mencatat absen pulang.' });
  }
});

router.get('/attendance/history', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const logs = await repo.listUserAttendanceHistory(req.currentUser!.id, 90);
    res.json({ logs });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message || 'Gagal memuat riwayat absensi.' });
  }
});

export default router;
