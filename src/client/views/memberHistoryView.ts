import type { AttendanceLog } from '../../shared/types';
import { api, ApiError } from '../api';
import {
  escapeHtml,
  formatIsoDateDDMMYYYY,
  formatIsoToWibHHMM,
  renderStatusPill,
} from '../format';
import { icons } from '../icons';

export async function renderMemberHistoryView(container: HTMLElement): Promise<void> {
  container.innerHTML = `<div class="card"><div class="empty-state">Memuat riwayat absensi pribadi...</div></div>`;

  let logs: AttendanceLog[] = [];
  try {
    const res = await api.get<{ logs: AttendanceLog[] }>('/api/attendance/history');
    logs = res.logs;
  } catch (err) {
    const msg = err instanceof ApiError ? err.message : 'Gagal memuat riwayat absensi.';
    container.innerHTML = `<div class="card"><div class="empty-state">${escapeHtml(msg)}</div></div>`;
    return;
  }

  const desktopRows = logs
    .map((log) => {
      return `
        <tr>
          <td class="cell-main tabular">${escapeHtml(formatIsoDateDDMMYYYY(log.attendance_date))}</td>
          <td class="tabular">${escapeHtml(formatIsoToWibHHMM(log.checkin_time))}</td>
          <td>${renderStatusPill(log.checkin_status)}</td>
          <td class="tabular">${escapeHtml(formatIsoToWibHHMM(log.checkout_time))}</td>
          <td>${renderStatusPill(log.checkout_status)}</td>
        </tr>
      `;
    })
    .join('');

  const mobileCards = logs
    .map((log) => {
      return `
        <article class="mobile-item">
          <div class="mobile-item-top">
            <div class="mobile-item-title tabular">${escapeHtml(formatIsoDateDDMMYYYY(log.attendance_date))}</div>
            ${
              log.checkin_distance_m !== null
                ? `<span class="pill pill-neutral tabular">${log.checkin_distance_m} m</span>`
                : ''
            }
          </div>
          <div class="mobile-item-grid">
            <div>
              <div class="mobile-kv-label">Jam Masuk</div>
              <div class="mobile-kv-value tabular">
                <span>${escapeHtml(formatIsoToWibHHMM(log.checkin_time))}</span>
                ${renderStatusPill(log.checkin_status)}
              </div>
            </div>
            <div>
              <div class="mobile-kv-label">Jam Pulang</div>
              <div class="mobile-kv-value tabular">
                <span>${escapeHtml(formatIsoToWibHHMM(log.checkout_time))}</span>
                ${renderStatusPill(log.checkout_status)}
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  container.innerHTML = `
    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-title-icon">${icons.history}</span>
          <h2 class="card-title">Riwayat Absensi Pribadi</h2>
        </div>
        <span class="pill pill-neutral tabular">${logs.length} Catatan</span>
      </div>

      ${
        logs.length === 0
          ? `<div class="empty-state">Belum ada catatan absensi pribadi.</div>`
          : `
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Jam Masuk</th>
                    <th>Status Masuk</th>
                    <th>Jam Pulang</th>
                    <th>Status Pulang</th>
                  </tr>
                </thead>
                <tbody>${desktopRows}</tbody>
              </table>
            </div>
            <div class="mobile-list">${mobileCards}</div>
          `
      }
    </section>
  `;
}
