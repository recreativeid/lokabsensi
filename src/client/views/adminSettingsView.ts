import type { AppSettings, BrandingInfo } from '../../shared/types';
import { api, ApiError } from '../api';
import { escapeHtml } from '../format';
import { icons } from '../icons';
import { showToast } from '../toast';

export async function renderAdminSettingsView(
  container: HTMLElement,
  onBrandingUpdated?: (branding: Partial<BrandingInfo>) => void
): Promise<void> {
  container.innerHTML = `<div class="card"><div class="empty-state">Memuat pengaturan wilayah...</div></div>`;

  let settings: AppSettings;
  try {
    const res = await api.get<{ settings: AppSettings }>('/api/admin/settings');
    settings = res.settings;
  } catch (err) {
    const msg = err instanceof ApiError ? err.message : 'Gagal memuat pengaturan.';
    container.innerHTML = `<div class="card"><div class="empty-state">${escapeHtml(msg)}</div></div>`;
    return;
  }

  let saving = false;

  container.innerHTML = `
    <section class="card settings-card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-title-icon">${icons.settings}</span>
          <h2 class="card-title">Pengaturan Wilayah & Jadwal</h2>
        </div>
        <button type="button" id="btn-use-current-gps" class="btn btn-ghost btn-sm">
          ${icons.crosshair}
          <span>Gunakan Lokasi Saya</span>
        </button>
      </div>

      <form id="settings-form" class="form-stack">
        <div class="form-grid-2">
          <div class="field">
            <label class="field-label" for="set-org-name">Nama Instansi / Organisasi</label>
            <input id="set-org-name" name="org_name" class="input" type="text" value="${escapeHtml(settings.org_name)}" required />
          </div>
          <div class="field">
            <label class="field-label" for="set-org-sub">Subjudul / Keterangan</label>
            <input id="set-org-sub" name="org_subtitle" class="input" type="text" value="${escapeHtml(settings.org_subtitle)}" />
          </div>
        </div>

        <div class="field">
          <label class="field-label">Koordinat Pusat (${escapeHtml(settings.org_name)})</label>
          <div class="form-grid-2">
            <div class="input-wrap">
              <span class="input-prefix">LAT</span>
              <input id="set-lat" name="target_lat" class="input with-prefix tabular" type="number" step="any" value="${settings.target_lat}" required />
            </div>
            <div class="input-wrap">
              <span class="input-prefix">LNG</span>
              <input id="set-lng" name="target_lng" class="input with-prefix tabular" type="number" step="any" value="${settings.target_lng}" required />
            </div>
          </div>
        </div>

        <div class="field">
          <label class="field-label" for="set-logo">Logo Instansi (URL Gambar atau /assets/logo.jpg)</label>
          <div class="logo-preview-row">
            <div class="brand-mark sm" id="settings-logo-preview">
              <img src="${escapeHtml(settings.logo_url || '/assets/logo.jpg')}" alt="Preview logo" />
            </div>
            <input id="set-logo" name="logo_url" class="input" type="text" placeholder="/assets/logo.jpg atau https://contoh.com/logo.png" value="${escapeHtml(settings.logo_url)}" />
          </div>
        </div>

        <div class="field">
          <label class="field-label" for="set-radius">Radius Keamanan Jangkauan (Meter)</label>
          <div class="input-wrap">
            <span class="input-icon">${icons.pin}</span>
            <input id="set-radius" name="radius_meters" class="input with-icon tabular" type="number" min="10" max="100000" value="${settings.radius_meters}" required />
          </div>
        </div>

        <div class="form-grid-2">
          <div class="field">
            <label class="field-label" for="set-checkin">Maksimal Jam Datang (Tepat Waktu)</label>
            <input id="set-checkin" name="max_checkin_time" class="input tabular" type="time" value="${escapeHtml(settings.max_checkin_time)}" required />
          </div>
          <div class="field">
            <label class="field-label" for="set-checkout">Jam Mulai Boleh Pulang</label>
            <input id="set-checkout" name="min_checkout_time" class="input tabular" type="time" value="${escapeHtml(settings.min_checkout_time)}" required />
          </div>
        </div>

        <button type="submit" id="btn-save-settings" class="btn btn-primary btn-block" ${saving ? 'disabled' : ''}>
          ${icons.save}
          <span>Simpan Pengaturan Baru</span>
        </button>
      </form>
    </section>
  `;

  const logoInput = container.querySelector<HTMLInputElement>('#set-logo');
  const logoPreview = container.querySelector<HTMLElement>('#settings-logo-preview');
  logoInput?.addEventListener('input', () => {
    if (!logoPreview) return;
    const url = logoInput.value.trim();
    const resolved = /^(\/|https?:\/\/).+/i.test(url) ? url : '/assets/logo.jpg';
    logoPreview.innerHTML = `<img src="${escapeHtml(resolved)}" alt="Preview logo" />`;
  });

  container.querySelector('#btn-use-current-gps')?.addEventListener('click', () => {
    if (!('geolocation' in navigator)) {
      showToast('Browser tidak mendukung GPS.', 'error');
      return;
    }
    showToast('Mengambil koordinat lokasi saat ini...', 'info');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const latInput = container.querySelector<HTMLInputElement>('#set-lat');
        const lngInput = container.querySelector<HTMLInputElement>('#set-lng');
        if (latInput && lngInput) {
          latInput.value = pos.coords.latitude.toFixed(6);
          lngInput.value = pos.coords.longitude.toFixed(6);
        }
        showToast('Koordinat GPS berhasil diisi.', 'success');
      },
      () => {
        showToast('Gagal mengambil GPS perangkat.', 'error');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });

  const form = container.querySelector<HTMLFormElement>('#settings-form');
  const saveBtn = container.querySelector<HTMLButtonElement>('#btn-save-settings');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (saving || !form) return;

    saving = true;
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.innerHTML = `<span>Menyimpan...</span>`;
    }

    const fd = new FormData(form);
    try {
      const res = await api.put<{ message: string; settings: AppSettings }>('/api/admin/settings', {
        org_name: String(fd.get('org_name') || '').trim(),
        org_subtitle: String(fd.get('org_subtitle') || '').trim(),
        logo_url: String(fd.get('logo_url') || '').trim(),
        target_lat: Number(fd.get('target_lat')),
        target_lng: Number(fd.get('target_lng')),
        radius_meters: Number(fd.get('radius_meters')),
        max_checkin_time: String(fd.get('max_checkin_time') || '').trim(),
        min_checkout_time: String(fd.get('min_checkout_time') || '').trim(),
      });

      showToast(res.message, 'success');
      onBrandingUpdated?.({
        org_name: res.settings.org_name,
        org_subtitle: res.settings.org_subtitle,
        logo_url: res.settings.logo_url,
      });
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Gagal menyimpan pengaturan.', 'error');
    } finally {
      saving = false;
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.innerHTML = `${icons.save}<span>Simpan Pengaturan Baru</span>`;
      }
    }
  });
}
