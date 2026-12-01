import type { DashboardSummary } from '../../shared/types';
import { api, ApiError } from '../api';
import { escapeHtml, formatIsoToWibHHMM, renderStatusPill } from '../format';
import { icons } from '../icons';

export async function renderAdminDashboardView(
  container: HTMLElement,
  onPendingCountChange?: (count: number) => void
): Promise<void> {
  container.innerHTML = `<div class="card"><div class="empty-state">Memuat dashboard administrator...</div></div>`;

  let summary: DashboardSummary;
  try {
    summary = await api.get<DashboardSummary>('/api/admin/dashboard');
    onPendingCountChange?.(summary.pending_verification_count);
  } catch (err) {
    const msg = err instanceof ApiError ? err.message : 'Gagal memuat dashboard.';
    container.innerHTML = `<div class="card"><div class="empty-state">${escapeHtml(msg)}</div></div>`;
    return;
  }

  const rowsHtml = summary.today_logs
    .map((log) => {
      const distText =
        log.checkin_distance_m !== null
          ? `${log.checkin_distance_m.toLocaleString('id-ID')} meter dari titik lokasi`
          : '-';

      return `
        <tr>
          <td>
            <div class="cell-main">${escapeHtml(log.user.full_name)}</div>
            <div class="cell-sub">@${escapeHtml(log.user.username)} • ${escapeHtml(log.user.role_label)}</div>
          </td>
          <td>
            <div class="time-stack tabular">
              <span>${escapeHtml(formatIsoToWibHHMM(log.checkin_time))}</span>
              ${renderStatusPill(log.checkin_status)}
            </div>
          </td>
          <td>
            <div class="time-stack tabular">
              <span>${escapeHtml(formatIsoToWibHHMM(log.checkout_time))}</span>
              ${log.checkout_status ? renderStatusPill(log.checkout_status) : ''}
            </div>
          </td>
          <td>
            <span class="distance-tag tabular">${icons.pin} ${escapeHtml(distText)}</span>
          </td>
        </tr>
      `;
    })
    .join('');

  const mobileCardsHtml = summary.today_logs
    .map((log) => {
      const distText =
        log.checkin_distance_m !== null
          ? `${log.checkin_distance_m.toLocaleString('id-ID')} m`
          : '-';

      return `
        <article class="mobile-item">
          <div class="mobile-item-top">
            <div>
              <div class="mobile-item-title">${escapeHtml(log.user.full_name)}</div>
              <div class="mobile-item-sub">@${escapeHtml(log.user.username)} • ${escapeHtml(log.user.role_label)}</div>
            </div>
            <span class="pill pill-neutral tabular">${escapeHtml(distText)}</span>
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
                ${log.checkout_status ? renderStatusPill(log.checkout_status) : ''}
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  container.innerHTML = `
    <section class="kpi-grid" aria-label="Ringkasan Kehadiran">
      <article class="kpi-card">
        <div>
          <div class="kpi-label">Hadir Hari Ini</div>
          <div class="kpi-value tabular">${summary.present_today_count} Orang</div>
        </div>
        <div class="kpi-icon-box green">${icons.userCheck}</div>
      </article>
      <article class="kpi-card">
        <div>
          <div class="kpi-label">Total Akun Aktif</div>
          <div class="kpi-value tabular">${summary.active_members_count} Akun</div>
        </div>
        <div class="kpi-icon-box blue">${icons.users}</div>
      </article>
      <article class="kpi-card">
        <div>
          <div class="kpi-label">Butuh Verifikasi</div>
          <div class="kpi-value tabular">${summary.pending_verification_count} Akun</div>
        </div>
        <div class="kpi-icon-box orange">${icons.userPlus}</div>
      </article>
    </section>

    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-title-icon">${icons.clock}</span>
          <h2 class="card-title">Status Kehadiran Hari Ini (${escapeHtml(summary.today_display)})</h2>
        </div>
      </div>

      ${
        summary.today_logs.length === 0
          ? `<div class="empty-state">Belum ada anggota yang melakukan presensi hari ini.</div>`
          : `
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Nama Lengkap</th>
                    <th>Absen Masuk</th>
                    <th>Absen Pulang</th>
                    <th>Jarak Deteksi</th>
                  </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
              </table>
            </div>
            <div class="mobile-list">${mobileCardsHtml}</div>
          `
      }
    </section>
  `;
}
