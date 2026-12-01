import type { AdminUsersPayload, PublicUser } from '../../shared/types';
import { escapeHtml, renderStatusPill } from '../format';
import { icons } from '../icons';
import { lokabsensiService } from '../service';
import { showToast } from '../toast';

function openConfirmDeleteModal(user: PublicUser, onConfirm: () => Promise<void>): void {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;

  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="confirm-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div class="modal-sheet">
        <div class="modal-header">
          <h3 class="modal-title" id="confirm-title">Hapus Akun Pengguna</h3>
          <button type="button" class="icon-btn" id="confirm-close" aria-label="Tutup">${icons.close}</button>
        </div>
        <div class="modal-body">
          <p style="margin:0;color:var(--text-secondary);">
            Anda yakin ingin menghapus akun <strong style="color:var(--text-primary);">${escapeHtml(user.full_name)}</strong> (@${escapeHtml(user.username)})? Riwayat presensi akun ini juga akan ikut terhapus.
          </p>
          <div class="action-group" style="justify-content:flex-end;margin-top:6px;">
            <button type="button" class="btn btn-secondary btn-sm" id="confirm-cancel">Batal</button>
            <button type="button" class="btn btn-danger btn-sm" id="confirm-delete">Ya, Hapus Akun</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const close = () => {
    modalRoot.innerHTML = '';
  };

  modalRoot.querySelector('#confirm-close')?.addEventListener('click', close);
  modalRoot.querySelector('#confirm-cancel')?.addEventListener('click', close);
  modalRoot.querySelector('#confirm-backdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) close();
  });

  const delBtn = modalRoot.querySelector<HTMLButtonElement>('#confirm-delete');
  delBtn?.addEventListener('click', async () => {
    delBtn.disabled = true;
    delBtn.textContent = 'Menghapus...';
    await onConfirm();
    close();
  });
}

export async function renderAdminUsersView(
  container: HTMLElement,
  onPendingCountChange?: (count: number) => void
): Promise<void> {
  container.innerHTML = `<div class="card"><div class="empty-state">Memuat daftar akun pengguna...</div></div>`;

  let data: AdminUsersPayload;
  try {
    data = await lokabsensiService.getAdminUsers();
    onPendingCountChange?.(data.pending.length);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gagal memuat akun pengguna.';
    container.innerHTML = `<div class="card"><div class="empty-state">${escapeHtml(msg)}</div></div>`;
    return;
  }

  async function refresh(): Promise<void> {
    await renderAdminUsersView(container, onPendingCountChange);
  }

  async function handleStatusAction(id: string, action: 'approve' | 'reject'): Promise<void> {
    try {
      const res =
        action === 'approve'
          ? await lokabsensiService.approveUser(id)
          : await lokabsensiService.rejectUser(id);
      showToast(res.message, action === 'approve' ? 'success' : 'info');
      await refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memproses akun.', 'error');
    }
  }

  const pendingDesktop = data.pending
    .map(
      (u) => `
      <tr>
        <td>
          <div class="cell-main">${escapeHtml(u.full_name)}</div>
          <div class="cell-sub">${escapeHtml(u.role_label)}</div>
        </td>
        <td class="cell-sub">@${escapeHtml(u.username)}</td>
        <td>${renderStatusPill('Menunggu')}</td>
        <td>
          <div class="action-group">
            <button type="button" class="btn btn-success-soft btn-sm" data-approve="${escapeHtml(u.id)}">Setujui</button>
            <button type="button" class="btn btn-danger-soft btn-sm" data-reject="${escapeHtml(u.id)}">Tolak</button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');

  const pendingMobile = data.pending
    .map(
      (u) => `
      <article class="mobile-item">
        <div class="mobile-item-top">
          <div>
            <div class="mobile-item-title">${escapeHtml(u.full_name)}</div>
            <div class="mobile-item-sub">@${escapeHtml(u.username)} • ${escapeHtml(u.role_label)}</div>
          </div>
          ${renderStatusPill('Menunggu')}
        </div>
        <div class="mobile-item-actions">
          <button type="button" class="btn btn-success-soft btn-sm" style="flex:1;" data-approve="${escapeHtml(u.id)}">Setujui</button>
          <button type="button" class="btn btn-danger-soft btn-sm" style="flex:1;" data-reject="${escapeHtml(u.id)}">Tolak</button>
        </div>
      </article>
    `
    )
    .join('');

  const activeDesktop = data.active
    .map(
      (u) => `
      <tr>
        <td>
          <div class="cell-main">${escapeHtml(u.full_name)}</div>
          <div class="cell-sub">${escapeHtml(u.role_label)}</div>
        </td>
        <td class="cell-sub">@${escapeHtml(u.username)}</td>
        <td>${renderStatusPill('Aktif')}</td>
        <td style="text-align:right;">
          <button type="button" class="btn btn-ghost btn-sm" style="color:var(--apple-red);" data-delete="${escapeHtml(u.id)}" aria-label="Hapus ${escapeHtml(u.full_name)}">
            ${icons.trash}
            <span>Hapus</span>
          </button>
        </td>
      </tr>
    `
    )
    .join('');

  const activeMobile = data.active
    .map(
      (u) => `
      <article class="mobile-item">
        <div class="mobile-item-top">
          <div>
            <div class="mobile-item-title">${escapeHtml(u.full_name)}</div>
            <div class="mobile-item-sub">@${escapeHtml(u.username)} • ${escapeHtml(u.role_label)}</div>
          </div>
          ${renderStatusPill('Aktif')}
        </div>
        <div class="mobile-item-actions" style="justify-content:flex-end;">
          <button type="button" class="btn btn-danger-soft btn-sm" data-delete="${escapeHtml(u.id)}">
            ${icons.trash}
            <span>Hapus Akun</span>
          </button>
        </div>
      </article>
    `
    )
    .join('');

  container.innerHTML = `
    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-title-icon">${icons.userPlus}</span>
          <h2 class="card-title">Menunggu Persetujuan Akun</h2>
        </div>
        <span class="pill ${data.pending.length > 0 ? 'pill-orange' : 'pill-neutral'} tabular">${data.pending.length} Pengajuan</span>
      </div>

      ${
        data.pending.length === 0
          ? `<div class="empty-state">Tidak ada pengajuan akun baru saat ini.</div>`
          : `
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Nama Lengkap</th>
                    <th>Username</th>
                    <th>Status</th>
                    <th>Tindakan</th>
                  </tr>
                </thead>
                <tbody>${pendingDesktop}</tbody>
              </table>
            </div>
            <div class="mobile-list">${pendingMobile}</div>
          `
      }
    </section>

    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-title-icon">${icons.users}</span>
          <h2 class="card-title">Daftar Akun Aktif</h2>
        </div>
        <span class="pill pill-green tabular">${data.active.length} Aktif</span>
      </div>

      ${
        data.active.length === 0
          ? `<div class="empty-state">Belum ada akun anggota yang aktif.</div>`
          : `
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Nama Lengkap</th>
                    <th>Username</th>
                    <th>Status</th>
                    <th style="text-align:right;">Kelola</th>
                  </tr>
                </thead>
                <tbody>${activeDesktop}</tbody>
              </table>
            </div>
            <div class="mobile-list">${activeMobile}</div>
          `
      }
    </section>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-approve]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.approve;
      if (id) void handleStatusAction(id, 'approve');
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-reject]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.reject;
      if (id) void handleStatusAction(id, 'reject');
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.delete;
      const user = data.active.find((u) => u.id === id);
      if (!user) return;
      openConfirmDeleteModal(user, async () => {
        try {
          const res = await lokabsensiService.deleteUser(user.id);
          showToast(res.message, 'info');
          await refresh();
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Gagal menghapus akun.', 'error');
        }
      });
    });
  });
}
