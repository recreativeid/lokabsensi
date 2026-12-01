import type { AttendanceLogWithUser } from '../../shared/types';
import {
  escapeHtml,
  formatIsoDateDDMMYYYY,
  formatIsoToWibHHMM,
  getTodayDDMMYYYY,
  renderStatusPill,
} from '../format';
import { icons } from '../icons';
import { lokabsensiService } from '../service';
import { showToast } from '../toast';

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadLogsCsv(logs: AttendanceLogWithUser[]): void {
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
        formatIsoDateDDMMYYYY(log.attendance_date),
        formatIsoToWibHHMM(log.checkin_time),
        log.checkin_status || '-',
        log.checkin_distance_m ?? '-',
        checkinCoords,
        formatIsoToWibHHMM(log.checkout_time),
        log.checkout_status || '-',
        log.checkout_distance_m ?? '-',
        checkoutCoords,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const todayStamp = getTodayDDMMYYYY().replace(/\//g, '-');
  link.href = url;
  link.download = `lokabsensi-log-${todayStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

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
  const googleMapsUrl = hasCoords ? `https://www.google.com/maps?q=${lat},${lng}` : '#';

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
  const PAGE_SIZE = 60;
  let search = '';
  let dateFilter = '';
  let visibleCount = PAGE_SIZE;
  let logs: AttendanceLogWithUser[] = [];
  let loading = true;
  let errorMsg = '';
  let debounceTimer: number | undefined;

  async function fetchLogs(): Promise<void> {
    loading = true;
    errorMsg = '';
    visibleCount = PAGE_SIZE;
    renderRowsOnly();

    try {
      logs = await lokabsensiService.getAdminLogs({
        search: search.trim() || undefined,
        date: dateFilter || undefined,
      });
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : 'Gagal memuat log absensi.';
    } finally {
      loading = false;
      renderRowsOnly();
    }
  }

  function renderRowsOnly(): void {
    const bodyEl = container.querySelector<HTMLElement>('#logs-body');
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

    const visibleLogs = logs.slice(0, visibleCount);
    const remaining = logs.length - visibleLogs.length;

    const desktopRows = visibleLogs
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

    const mobileCards = visibleLogs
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
      ${
        remaining > 0
          ? `
            <div style="display:flex;justify-content:center;padding-top:16px;">
              <button type="button" id="btn-load-more-logs" class="btn btn-secondary btn-sm">
                Muat Lebih Banyak (${remaining} tersisa)
              </button>
            </div>
          `
          : ''
      }
    `;

    bodyEl.querySelectorAll<HTMLButtonElement>('[data-view-map]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const log = logs.find((l) => l.id === btn.dataset.viewMap);
        if (log) openLocationModal(log);
      });
    });

    bodyEl.querySelector('#btn-load-more-logs')?.addEventListener('click', () => {
      visibleCount += PAGE_SIZE;
      renderRowsOnly();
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
          <button type="button" id="btn-export-csv" class="btn btn-primary btn-sm">
            ${icons.download}
            <span>Ekspor CSV</span>
          </button>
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

  container.querySelector('#btn-export-csv')?.addEventListener('click', () => {
    if (logs.length === 0) {
      showToast('Tidak ada data untuk diekspor.', 'info');
      return;
    }
    downloadLogsCsv(logs);
    showToast('File CSV berhasil diunduh.', 'success');
  });

  await fetchLogs();
}
