import type { AttendanceLogWithUser } from '../../shared/types';
import { api, ApiError } from '../api';
import {
  escapeHtml,
  formatIsoDateDDMMYYYY,
  formatIsoToWibHHMM,
  renderStatusPill,
} from '../format';
import { icons } from '../icons';

function openLocationModal(log: AttendanceLogWithUser): void {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;

  const lat = log.checkin_lat;
  const lng = log.checkin_lng;
  const hasCoords = lat !== null && lng !== null;

  const delta = 0.004;
  const osmEmbedUrl = hasCoords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${lng - delta},${lat - delta},${lng + delta},${lat + delta}&layer=mapnik&marker=${lat},${lng}`
    : '';
  const googleMapsUrl = hasCoords
    ? `https://www.google.com/maps?q=${lat},${lng}`
    : '#';

  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="map-backdrop" role="dialog" aria-modal="true" aria-labelledby="map-modal-title">
      <div class="modal-sheet">
        <div class="modal-header">
          <div>
            <h3 class="modal-title" id="map-modal-title">Lokasi Presensi — ${escapeHtml(log.user.full_name)}</h3>
            <div class="cell-sub">${escapeHtml(formatIsoDateDDMMYYYY(log.attendance_date))} • Masuk ${escapeHtml(formatIsoToWibHHMM(log.checkin_time))} WIB</div>
          </div>
          <button type="button" class="icon-btn" id="map-close" aria-label="Tutup">${icons.close}</button>
        </div>
        <div class="modal-body">
          ${
            hasCoords
              ? `<iframe class="map-frame" title="Peta Lokasi Presensi" src="${escapeHtml(osmEmbedUrl)}" loading="lazy"></iframe>`
              : `<div class="empty-state">Koordinat lokasi tidak tersedia.</div>`
          }
          <div class="coord-summary">
            <div class="coord-box">
              <div class="coord-box-label">Koordinat GPS Masuk</div>
              <div class="coord-box-val tabular">${hasCoords ? `${lat.toFixed(6)}, ${lng.toFixed(6)}` : '-'}</div>
            </div>
            <div class="coord-box">
              <div class="coord-box-label">Jarak dari Titik Lokasi</div>
              <div class="coord-box-val tabular">${
                log.checkin_distance_m !== null ? `${log.checkin_distance_m.toLocaleString('id-ID')} meter` : '-'
              }</div>
            </div>
          </div>
          ${
            hasCoords
              ? `
                <a class="btn btn-primary btn-block" href="${escapeHtml(googleMapsUrl)}" target="_blank" rel="noopener noreferrer">
                  ${icons.pin}
                  <span>Buka di Google Maps</span>
                </a>
              `
              : ''
          }
        </div>
      </div>
    </div>
  `;

  const close = () => {
    modalRoot.innerHTML = '';
  };
  modalRoot.querySelector('#map-close')?.addEventListener('click', close);
  modalRoot.querySelector('#map-backdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) close();
  });
}

export async function renderAdminLogsView(container: HTMLElement): Promise<void> {
  let search = '';
  let dateFilter = '';
  let logs: AttendanceLogWithUser[] = [];
  let loading = true;
  let errorMsg = '';
  let debounceTimer: number | undefined;

  async function fetchLogs(): Promise<void> {
    loading = true;
    errorMsg = '';
    renderRowsOnly();

    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (dateFilter) params.set('date', dateFilter);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await api.get<{ logs: AttendanceLogWithUser[] }>(`/api/admin/logs${qs}`);
      logs = res.logs;
    } catch (err) {
      errorMsg = err instanceof ApiError ? err.message : 'Gagal memuat log absensi.';
    } finally {
      loading = false;
      renderRowsOnly();
    }
  }

  function buildExportUrl(): string {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (dateFilter) params.set('date', dateFilter);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return `/api/admin/logs/export.csv${qs}`;
  }

  function renderRowsOnly(): void {
    const bodyEl = container.querySelector<HTMLElement>('#logs-body');
    const exportEl = container.querySelector<HTMLAnchorElement>('#btn-export-csv');
    if (exportEl) {
      exportEl.href = buildExportUrl();
    }
    if (!bodyEl) return;

    if (loading) {
      bodyEl.innerHTML = `<div class="empty-state">Memuat log absensi...</div>`;
      return;
    }

    if (errorMsg) {
      bodyEl.innerHTML = `<div class="empty-state">${escapeHtml(errorMsg)}</div>`;
      return;
    }

    if (logs.length === 0) {
      bodyEl.innerHTML = `<div class="empty-state">Tidak ada catatan absensi yang cocok dengan filter.</div>`;
      return;
    }

    const desktopRows = logs
      .map(
        (log) => `
        <tr>
          <td>
            <div class="cell-main">${escapeHtml(log.user.full_name)}</div>
            <div class="cell-sub">@${escapeHtml(log.user.username)}</div>
          </td>
          <td class="tabular">${escapeHtml(formatIsoDateDDMMYYYY(log.attendance_date))}</td>
          <td>
            <div class="time-stack tabular">
              <span>${escapeHtml(formatIsoToWibHHMM(log.checkin_time))}</span>
              ${renderStatusPill(log.checkin_status)}
            </div>
          </td>
          <td>
            <div class="time-stack tabular">
              <span>${escapeHtml(formatIsoToWibHHMM(log.checkout_time))}</span>
              ${renderStatusPill(log.checkout_status)}
            </div>
          </td>
          <td class="tabular">${log.checkin_distance_m !== null ? `${log.checkin_distance_m} m` : '-'}</td>
          <td>
            <button type="button" class="btn btn-secondary btn-sm" data-view-map="${escapeHtml(log.id)}">
              ${icons.pin}
              <span>Lihat Lokasi</span>
            </button>
          </td>
        </tr>
      `
      )
      .join('');

    const mobileCards = logs
      .map(
        (log) => `
        <article class="mobile-item">
          <div class="mobile-item-top">
            <div>
              <div class="mobile-item-title">${escapeHtml(log.user.full_name)}</div>
              <div class="mobile-item-sub tabular">${escapeHtml(formatIsoDateDDMMYYYY(log.attendance_date))} • @${escapeHtml(log.user.username)}</div>
            </div>
            <span class="pill pill-neutral tabular">${log.checkin_distance_m !== null ? `${log.checkin_distance_m} m` : '-'}</span>
          </div>
          <div class="mobile-item-grid">
            <div>
              <div class="mobile-kv-label">Absen Masuk</div>
              <div class="mobile-kv-value tabular">
                <span>${escapeHtml(formatIsoToWibHHMM(log.checkin_time))}</span>
                ${renderStatusPill(log.checkin_status)}
              </div>
            </div>
            <div>
              <div class="mobile-kv-label">Absen Pulang</div>
              <div class="mobile-kv-value tabular">
                <span>${escapeHtml(formatIsoToWibHHMM(log.checkout_time))}</span>
                ${renderStatusPill(log.checkout_status)}
              </div>
            </div>
          </div>
          <div class="mobile-item-actions" style="justify-content:flex-end;">
            <button type="button" class="btn btn-secondary btn-sm" data-view-map="${escapeHtml(log.id)}">
              ${icons.pin}
              <span>Lihat Lokasi</span>
            </button>
          </div>
        </article>
      `
      )
      .join('');

    bodyEl.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Nama</th>
              <th>Tanggal</th>
              <th>Absen Masuk</th>
              <th>Absen Pulang</th>
              <th>Jarak</th>
              <th>Peta</th>
            </tr>
          </thead>
          <tbody>${desktopRows}</tbody>
        </table>
      </div>
      <div class="mobile-list">${mobileCards}</div>
    `;

    bodyEl.querySelectorAll<HTMLButtonElement>('[data-view-map]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const log = logs.find((l) => l.id === btn.dataset.viewMap);
        if (log) openLocationModal(log);
      });
    });
  }

  container.innerHTML = `
    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-title-icon">${icons.book}</span>
          <h2 class="card-title">Log Absensi Anggota</h2>
        </div>

        <div class="toolbar">
          <div class="search-input-wrap">
            <span class="input-icon">${icons.search}</span>
            <input id="logs-search" class="input with-icon" type="search" placeholder="Cari nama atau username..." />
          </div>
          <input id="logs-date" class="input" style="width:auto;" type="date" aria-label="Filter tanggal" />
          <a id="btn-export-csv" class="btn btn-primary btn-sm" href="/api/admin/logs/export.csv" download>
            ${icons.download}
            <span>Ekspor CSV</span>
          </a>
        </div>
      </div>

      <div id="logs-body"></div>
    </section>
  `;

  const searchInput = container.querySelector<HTMLInputElement>('#logs-search');
  const dateInput = container.querySelector<HTMLInputElement>('#logs-date');

  searchInput?.addEventListener('input', () => {
    search = searchInput.value;
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      void fetchLogs();
    }, 240);
  });

  dateInput?.addEventListener('change', () => {
    dateFilter = dateInput.value;
    void fetchLogs();
  });

  await fetchLogs();
}
