import type { AuthResponse, BrandingInfo } from '../../shared/types';
import { api, ApiError } from '../api';
import { escapeHtml } from '../format';
import { icons } from '../icons';
import { showToast } from '../toast';

export interface AuthViewOptions {
  branding: BrandingInfo;
  onLoginSuccess: (payload: AuthResponse) => void;
}

export function renderAuthView(container: HTMLElement, options: AuthViewOptions): void {
  let mode: 'login' | 'register' = 'login';
  let alertState: { type: 'error' | 'success'; message: string } | null = null;
  let submitting = false;

  const { branding } = options;

  function render(): void {
    const logoSrc = branding.logo_url || '/assets/logo.jpg';
    const logoMarkup = `<img src="${escapeHtml(logoSrc)}" alt="${escapeHtml(branding.org_name || 'LokAbsensi')}" />`;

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
            branding.storage_mode === 'memory'
              ? `
                <div class="demo-box">
                  <div><strong>Mode Preview Lokal</strong> (Belum terhubung Supabase)</div>
                  <div class="demo-pills">
                    <button type="button" class="demo-fill-btn" data-demo-user="admin" data-demo-pass="admin123">Isi Admin (admin)</button>
                    <button type="button" class="demo-fill-btn" data-demo-user="sri123" data-demo-pass="guru123">Isi Guru (sri123)</button>
                  </div>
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
          const result = await api.post<AuthResponse>('/api/auth/login', { username, password });
          showToast(`Selamat datang, ${result.user.full_name}`, 'success');
          options.onLoginSuccess(result);
        } catch (err) {
          const msg = err instanceof ApiError ? err.message : 'Gagal masuk ke sistem.';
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
          const result = await api.post<{ message: string }>('/api/auth/register', {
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
          const msg = err instanceof ApiError ? err.message : 'Pendaftaran gagal.';
          alertState = { type: 'error', message: msg };
          submitting = false;
          render();
        }
      });
    }
  }

  render();
}
