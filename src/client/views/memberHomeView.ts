import { calculateHaversineMeters, formatCoord } from '../../shared/geo';
import type { TodayAttendancePayload } from '../../shared/types';
import { api, ApiError } from '../api';
import { escapeHtml, formatIsoToWibHHMM } from '../format';
import { icons } from '../icons';
import { showToast } from '../toast';

interface GpsReading {
  state: 'idle' | 'locating' | 'ready' | 'error';
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  distanceMeters: number | null;
  message: string;
}

function requestBrowserLocation(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Browser Anda tidak mendukung layanan GPS.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 10000,
    });
  });
}

function mapGeoError(err: unknown): string {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = (err as GeolocationPositionError).code;
    if (code === 1) return 'Izin lokasi ditolak. Aktifkan izin GPS pada browser.';
    if (code === 2) return 'Sinyal GPS tidak tersedia saat ini.';
    if (code === 3) return 'Waktu pencarian sinyal GPS habis. Coba lagi.';
  }
  return err instanceof Error ? err.message : 'Gagal membaca lokasi GPS.';
}

export async function renderMemberHomeView(container: HTMLElement): Promise<void> {
  container.innerHTML = `<div class="card"><div class="empty-state">Memuat status presensi hari ini...</div></div>`;

  let payload: TodayAttendancePayload;
  try {
    payload = await api.get<TodayAttendancePayload>('/api/attendance/today');
  } catch (err) {
    const msg = err instanceof ApiError ? err.message : 'Gagal memuat presensi.';
    container.innerHTML = `<div class="card"><div class="empty-state">${escapeHtml(msg)}</div></div>`;
    return;
  }

  let gps: GpsReading = {
    state: 'idle',
    lat: null,
    lng: null,
    accuracy: null,
    distanceMeters: null,
    message: 'Klik Absen atau Cek GPS untuk verifikasi lokasi',
  };
  let actionBusy = false;

  async function detectLocation(): Promise<GpsReading> {
    gps = {
      ...gps,
      state: 'locating',
      message: 'Mencari koordinat GPS akurat...',
    };
    render();

    try {
      const pos = await requestBrowserLocation();
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const accuracy = Math.round(pos.coords.accuracy);
      const distance = calculateHaversineMeters(
        lat,
        lng,
        payload.settings.target_lat,
        payload.settings.target_lng
      );
      const within = distance <= payload.settings.radius_meters;
      gps = {
        state: within ? 'ready' : 'error',
        lat,
        lng,
        accuracy,
        distanceMeters: distance,
        message: within
          ? `Dalam jangkauan (${distance} m dari lokasi)`
          : `Di luar jangkauan (${distance} m / maks ${payload.settings.radius_meters} m)`,
      };
    } catch (err) {
      gps = {
        state: 'error',
        lat: null,
        lng: null,
        accuracy: null,
        distanceMeters: null,
        message: mapGeoError(err),
      };
    }

    render();
    return gps;
  }

  async function submitAttendance(kind: 'checkin' | 'checkout'): Promise<void> {
    if (actionBusy) return;
    actionBusy = true;
    render();

    try {
      const reading =
        gps.lat !== null && gps.lng !== null && gps.state === 'ready'
          ? gps
          : await detectLocation();

      if (reading.lat === null || reading.lng === null) {
        showToast(reading.message, 'error');
        actionBusy = false;
        render();
        return;
      }

      const endpoint =
        kind === 'checkin' ? '/api/attendance/checkin' : '/api/attendance/checkout';
      const result = await api.post<{ message: string }>(endpoint, {
        lat: reading.lat,
        lng: reading.lng,
      });

      showToast(result.message, 'success');
      payload = await api.get<TodayAttendancePayload>('/api/attendance/today');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Gagal mengirim presensi.';
      showToast(msg, 'error');
    } finally {
      actionBusy = false;
      render();
    }
  }

  function render(): void {
    const { settings, today_log } = payload;
    const checkinDisplay = formatIsoToWibHHMM(today_log?.checkin_time);
    const checkoutDisplay = formatIsoToWibHHMM(today_log?.checkout_time);
    const hasCheckedIn = Boolean(today_log?.checkin_time);
    const hasCheckedOut = Boolean(today_log?.checkout_time);

    const radarClass =
      gps.state === 'locating'
        ? 'is-locating'
        : gps.state === 'ready'
          ? 'is-ready'
          : gps.state === 'error'
            ? 'is-error'
            : '';

    const yourLocationText =
      gps.lat !== null && gps.lng !== null
        ? `${formatCoord(gps.lat, 5)}, ${formatCoord(gps.lng, 5)}${
            gps.distanceMeters !== null ? ` (${gps.distanceMeters} m)` : ''
          }`
        : '--.-----, --.-----';

    container.innerHTML = `
      <section class="kpi-grid" aria-label="Ringkasan Presensi Hari Ini">
        <article class="kpi-card">
          <div>
            <div class="kpi-label">Jam Datang</div>
            <div class="kpi-value tabular">${escapeHtml(checkinDisplay)}</div>
          </div>
          <div class="kpi-icon-box green">${icons.logIn}</div>
        </article>
        <article class="kpi-card">
          <div>
            <div class="kpi-label">Jam Pulang</div>
            <div class="kpi-value tabular">${escapeHtml(checkoutDisplay)}</div>
          </div>
          <div class="kpi-icon-box orange">${icons.logOut}</div>
        </article>
        <article class="kpi-card">
          <div>
            <div class="kpi-label">Radius Jangkauan</div>
            <div class="kpi-value tabular">${settings.radius_meters.toLocaleString('id-ID')} m</div>
          </div>
          <div class="kpi-icon-box blue">${icons.pin}</div>
        </article>
      </section>

      <section class="checkin-grid">
        <article class="card">
          <div class="card-header">
            <div class="card-title-group">
              <span class="card-title-icon">${icons.pin}</span>
              <h2 class="card-title">Kirim Presensi Harian</h2>
            </div>
            <button type="button" id="btn-check-gps" class="btn btn-ghost btn-sm" ${
              gps.state === 'locating' || actionBusy ? 'disabled' : ''
            }>
              ${icons.crosshair}
              <span>${gps.state === 'locating' ? 'Mencari...' : 'Cek GPS'}</span>
            </button>
          </div>

          <div class="gps-stage">
            <div class="radar-ring ${radarClass}">
              <div class="radar-core">${icons.send}</div>
            </div>

            <div class="gps-status-chip">
              ${icons.info}
              <span>${escapeHtml(gps.message)}</span>
            </div>

            <div class="gps-meta-list tabular">
              <div>Target Lokasi: <strong>${formatCoord(settings.target_lat, 5)}, ${formatCoord(settings.target_lng, 5)}</strong></div>
              <div>Lokasi Anda: <strong>${escapeHtml(yourLocationText)}</strong></div>
              <div>Maksimal Jam Masuk: <strong>${escapeHtml(settings.max_checkin_time)} WIB</strong> • Jam Pulang: <strong>${escapeHtml(settings.min_checkout_time)} WIB</strong></div>
            </div>

            <div class="checkin-actions">
              <button
                type="button"
                id="btn-checkin"
                class="btn btn-primary"
                ${hasCheckedIn || actionBusy ? 'disabled' : ''}
              >
                ${icons.logIn}
                <span>${hasCheckedIn ? `Sudah Masuk (${checkinDisplay})` : actionBusy ? 'Memproses...' : 'Absen Datang'}</span>
              </button>

              <button
                type="button"
                id="btn-checkout"
                class="btn btn-secondary"
                ${!hasCheckedIn || hasCheckedOut || actionBusy ? 'disabled' : ''}
              >
                ${icons.logOut}
                <span>${hasCheckedOut ? `Sudah Pulang (${checkoutDisplay})` : 'Absen Pulang'}</span>
              </button>
            </div>
          </div>
        </article>

        <article class="card">
          <div class="card-header">
            <div class="card-title-group">
              <span class="card-title-icon">${icons.info}</span>
              <h2 class="card-title">Petunjuk Absensi</h2>
            </div>
          </div>
          <ol class="guide-list">
            <li class="guide-item">
              <span class="guide-num">1</span>
              <span>Aktifkan layanan lokasi (GPS) smartphone atau perangkat Anda sebelum menekan tombol absen.</span>
            </li>
            <li class="guide-item">
              <span class="guide-num">2</span>
              <span>Pastikan Anda berada dalam jangkauan <strong>${settings.radius_meters.toLocaleString('id-ID')} meter</strong> dari koordinat titik ${escapeHtml(settings.org_name)}.</span>
            </li>
            <li class="guide-item">
              <span class="guide-num">3</span>
              <span>Absen Datang setelah pukul <strong>${escapeHtml(settings.max_checkin_time)} WIB</strong> otomatis tercatat Terlambat, sedangkan Absen Pulang dibuka mulai pukul <strong>${escapeHtml(settings.min_checkout_time)} WIB</strong>.</span>
            </li>
            <li class="guide-item">
              <span class="guide-num">4</span>
              <span>Jika muncul peringatan di luar jangkauan padahal Anda sudah berada di area lokasi, tekan <strong>Cek GPS</strong> atau hubungi Admin.</span>
            </li>
          </ol>
        </article>
      </section>
    `;

    container.querySelector('#btn-check-gps')?.addEventListener('click', () => {
      void detectLocation();
    });
    container.querySelector('#btn-checkin')?.addEventListener('click', () => {
      void submitAttendance('checkin');
    });
    container.querySelector('#btn-checkout')?.addEventListener('click', () => {
      void submitAttendance('checkout');
    });
  }

  render();
}
