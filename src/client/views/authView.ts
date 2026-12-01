import type { AuthResponse, BrandingInfo } from '../../shared/types';
import { escapeHtml } from '../format';
import { icons } from '../icons';
import {
  connectSupabaseInBrowser,
  disconnectBrowserSupabase,
  getBackendKind,
  hasSavedBrowserSupabaseConfig,
  lokabsensiService,
} from '../service';
import { showToast } from '../toast';

export interface AuthViewOptions {
  branding: BrandingInfo;
  onLoginSuccess: (payload: AuthResponse) => void;
  onConfigChanged: () => Promise<void>;
}

function openSupabaseConnectModal(onConnected: () => Promise<void>): void {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;

  const hasSaved = hasSavedBrowserSupabaseConfig();

  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="supa-backdrop" role="dialog" aria-modal="true" aria-labelledby="supa-title">
      <div class="modal-sheet">
        <div class="modal-header">
          <div>
            <h3 class="modal-title" id="supa-title">Hubungkan Database Supabase</h3>
            <div class="cell-sub">Untuk seluruh pengguna, isi juga di file assets/config.js</div>
          </div>
          <button type="button" class="icon-btn" id="supa-close" aria-label="Tutup">${icons.close}</button>
        </div>
        <form id="supa-connect-form" class="modal-body">
          <div class="field">
            <label class="field-label" for="supa-url">Supabase Project URL</label>
            <input id="supa-url" name="url" class="input" type="url" placeholder="https://xxxx.supabase.co" required />
          </div>
          <div class="field">
            <label class="field-label" for="supa-anon">Supabase Anon Public Key</label>
            <input id="supa-anon" name="anonKey" class="input" type="text" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." required />
            <span class="field-hint">Pastikan Anda sudah menjalankan isi supabase/schema.sql di SQL Editor Supabase.</span>
          </div>
          <div class="action-group" style="justify-content:flex-end;">
            ${
              hasSaved
                ? `<button type="button" id="supa-disconnect" class="btn btn-danger-soft btn-sm">Putuskan</button>`
                : ''
            }
            <button type="button" id="supa-cancel" class="btn btn-secondary btn-sm">Batal</button>
            <button type="submit" id="supa-submit" class="btn btn-primary btn-sm">Simpan & Hubungkan</button>
          </div>
        </form>
      </div>
    </div>
  `;

  const close = () => {
    modalRoot.innerHTML = '';
  };

  modalRoot.querySelector('#supa-close')?.addEventListener('click', close);
  modalRoot.querySelector('#supa-cancel')?.addEventListener('click', close);
  modalRoot.querySelector('#supa-backdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) close();
  });

  modalRoot.querySelector('#supa-disconnect')?.addEventListener('click', async () => {
    disconnectBrowserSupabase();
    close();
    showToast('Koneksi Supabase browser diputus. Kembali ke Mode Preview.', 'info');
    await onConnected();
  });

  const form = modalRoot.querySelector<HTMLFormElement>('#supa-connect-form');
  const submitBtn = modalRoot.querySelector<HTMLButtonElement>('#supa-submit');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form || !submitBtn) return;
    const fd = new FormData(form);
    const url = String(fd.get('url') || '');
    const anonKey = String(fd.get('anonKey') || '');

    submitBtn.disabled = true;
    submitBtn.textContent = 'Menghubungkan...';
    try {
      await connectSupabaseInBrowser(url, anonKey);
      close();
      showToast('Berhasil terhubung ke Supabase!', 'success');
      await onConnected();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal terhubung ke Supabase.', 'error');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Simpan & Hubungkan';
    }
  });
}

export function renderAuthView(container: HTMLElement, options: AuthViewOptions): void {
  let mode: 'login' | 'register' = 'login';
  let alertState: { type: 'error' | 'success'; message: string } | null = null;
  let submitting = false;

  const { branding } = options;

  function render(): void {
    const logoSrc = branding.logo_url || './assets/logo.jpg';
    const logoMarkup = `<img src="${escapeHtml(logoSrc)}" alt="${escapeHtml(branding.org_name || 'LokAbsensi')}" />`;
    const backendKind = getBackendKind();

    container.innerHTML = `
      <main class="auth-shell">
        <section class="auth-card" aria-label="Autentikasi LokAbsensi">
          <div class="auth-brand">
            <div class="brand-mark">${logoMarkup}</div>
            <h1 class="auth-title">${escapeHtml(branding.org_name || 'LokAbsensi')}</h1>
            <p class="auth-subtitle">${escapeHtml(branding.org_subtitle || 'Presensi Lokasi Cerdas')}</p>
          </div>

          <div class="segmented" role="tablist" aria-label="Pilih mode akun">
            <button type="button" class="segmented-btn ${mode === 'login' ? 'active' : ''}" data-mode="login" role="tab" aria-selected="${mode === 'login'}">Masuk</button>
            <button type="button" class="segmented-btn ${mode === 'register' ? 'active' : ''}" data-mode="register" role="tab" aria-selected="${mode === 'register'}">Daftar Akun</button>
          </div>

          ${
            alertState
              ? `<div class="auth-alert ${alertState.type}" role="status">${escapeHtml(alertState.message)}</div>`
              : ''
          }

          ${
            mode === 'login'
              ? `
                <form id="auth-login-form" class="auth-form" autocomplete="on">
                  <div class="field">
                    <label class="field-label" for="login-username">Username</label>
                    <input id="login-username" name="username" class="input" type="text" placeholder="contoh: sri123 atau admin" required autocomplete="username" />
                  </div>
                  <div class="field">
                    <label class="field-label" for="login-password">Kata Sandi</label>
                    <input id="login-password" name="password" class="input" type="password" placeholder="Masukkan kata sandi" required autocomplete="current-password" />
                  </div>
                  <button type="submit" class="btn btn-primary btn-block" ${submitting ? 'disabled' : ''}>
                    ${submitting ? 'Memeriksa...' : `${icons.logIn}<span>Masuk Sekarang</span>`}
                  </button>
                </form>
              `
              : `
                <form id="auth-register-form" class="auth-form" autocomplete="on">
                  <div class="field">
                    <label class="field-label" for="reg-fullname">Nama Lengkap</label>
                    <input id="reg-fullname" name="full_name" class="input" type="text" placeholder="contoh: Siti Nur Arifah, S.Pd" required />
                  </div>
                  <div class="field">
                    <label class="field-label" for="reg-username">Username</label>
                    <input id="reg-username" name="username" class="input" type="text" placeholder="huruf/angka tanpa spasi" required />
                  </div>
                  <div class="field">
                    <label class="field-label" for="reg-role">Peran / Jabatan</label>
                    <input id="reg-role" name="role_label" class="input" type="text" value="Guru" placeholder="Guru / Staf / Pegawai" required />
                  </div>
                  <div class="field">
                    <label class="field-label" for="reg-password">Kata Sandi</label>
                    <input id="reg-password" name="password" class="input" type="password" placeholder="Minimal 6 karakter" minlength="6" required />
                  </div>
                  <button type="submit" class="btn btn-primary btn-block" ${submitting ? 'disabled' : ''}>
                    ${submitting ? 'Mendaftarkan...' : `${icons.userPlus}<span>Ajukan Pendaftaran</span>`}
                  </button>
                </form>
              `
          }

          ${
            backendKind === 'preview'
              ? `
                <div class="demo-box">
                  <div><strong>Mode Preview Browser</strong> (Data tersimpan lokal)</div>
                  <div class="demo-pills">
                    <button type="button" class="demo-fill-btn" data-demo-user="admin" data-demo-pass="admin123">Isi Admin (admin)</button>
                    <button type="button" class="demo-fill-btn" data-demo-user="sri123" data-demo-pass="guru123">Isi Guru (sri123)</button>
                    <button type="button" class="demo-fill-btn" id="btn-open-supa">Hubungkan Supabase</button>
                  </div>
                </div>
              `
              : backendKind === 'supabase' && hasSavedBrowserSupabaseConfig()
                ? `
                  <div class="demo-box" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <span><strong>Supabase Terhubung</strong></span>
                    <button type="button" class="demo-fill-btn" id="btn-open-supa">Ubah Koneksi</button>
                  </div>
                `
                : ''
          }
        </section>
      </main>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.mode === 'register' ? 'register' : 'login';
        if (nextMode !== mode) {
          mode = nextMode;
          alertState = null;
          render();
        }
      });
    });

    container.querySelector('#btn-open-supa')?.addEventListener('click', () => {
      openSupabaseConnectModal(options.onConfigChanged);
    });

    container.querySelectorAll<HTMLButtonElement>('[data-demo-user]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (mode !== 'login') {
          mode = 'login';
          alertState = null;
          render();
        }
        const uInput = container.querySelector<HTMLInputElement>('#login-username');
        const pInput = container.querySelector<HTMLInputElement>('#login-password');
        if (uInput && pInput) {
          uInput.value = btn.dataset.demoUser || '';
          pInput.value = btn.dataset.demoPass || '';
          uInput.focus();
        }
      });
    });

    const loginForm = container.querySelector<HTMLFormElement>('#auth-login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (submitting) return;
        const formData = new FormData(loginForm);
        const username = String(formData.get('username') || '').trim();
        const password = String(formData.get('password') || '');

        submitting = true;
        alertState = null;
        render();

        try {
          const result = await lokabsensiService.login(username, password);
          showToast(`Selamat datang, ${result.user.full_name}`, 'success');
          options.onLoginSuccess(result);
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Gagal masuk ke sistem.';
          alertState = { type: 'error', message: msg };
          submitting = false;
          render();
        }
      });
    }

    const regForm = container.querySelector<HTMLFormElement>('#auth-register-form');
    if (regForm) {
      regForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (submitting) return;
        const formData = new FormData(regForm);
        const full_name = String(formData.get('full_name') || '').trim();
        const username = String(formData.get('username') || '').trim();
        const role_label = String(formData.get('role_label') || 'Guru').trim();
        const password = String(formData.get('password') || '');

        submitting = true;
        alertState = null;
        render();

        try {
          const result = await lokabsensiService.register({
            full_name,
            username,
            role_label,
            password,
          });
          mode = 'login';
          alertState = { type: 'success', message: result.message };
          submitting = false;
          render();
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Pendaftaran gagal.';
          alertState = { type: 'error', message: msg };
          submitting = false;
          render();
        }
      });
    }
  }

  render();
}
