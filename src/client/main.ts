import type { AuthResponse, BrandingInfo, PublicUser } from '../shared/types';
import { escapeHtml, getLiveWibClock, getTodayDDMMYYYY } from './format';
import { icons } from './icons';
import { initService, lokabsensiService } from './service';
import { showToast } from './toast';
import { renderAdminDashboardView } from './views/adminDashboardView';
import { renderAdminLogsView } from './views/adminLogsView';
import { renderAdminSettingsView } from './views/adminSettingsView';
import { renderAdminUsersView } from './views/adminUsersView';
import { renderAuthView } from './views/authView';
import { renderMemberHistoryView } from './views/memberHistoryView';
import { renderMemberHomeView } from './views/memberHomeView';

type MemberTab = 'beranda' | 'riwayat';
type AdminTab = 'dashboard' | 'persetujuan' | 'log' | 'pengaturan';
type ActiveTab = MemberTab | AdminTab;

interface NavItem {
  id: ActiveTab;
  label: string;
  mobileLabel: string;
  icon: string;
}

const MEMBER_NAV: NavItem[] = [
  { id: 'beranda', label: 'Beranda', mobileLabel: 'Beranda', icon: icons.home },
  { id: 'riwayat', label: 'Riwayat Absen', mobileLabel: 'Riwayat', icon: icons.history },
];

const ADMIN_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Dashboard', icon: icons.grid },
  { id: 'persetujuan', label: 'Persetujuan Akun', mobileLabel: 'Akun', icon: icons.userCheck },
  { id: 'log', label: 'Log Absensi', mobileLabel: 'Log', icon: icons.book },
  { id: 'pengaturan', label: 'Pengaturan', mobileLabel: 'Setelan', icon: icons.settings },
];

interface AppState {
  user: PublicUser | null;
  branding: BrandingInfo;
  activeTab: ActiveTab;
  pendingCount: number;
}

const DEFAULT_LOGO_URL = './assets/logo.jpg';

const appRoot = document.getElementById('app')!;
const state: AppState = {
  user: null,
  branding: {
    org_name: 'LokAbsensi',
    org_subtitle: 'Presensi Lokasi Cerdas',
    logo_url: DEFAULT_LOGO_URL,
    storage_mode: 'memory',
  },
  activeTab: 'beranda',
  pendingCount: 0,
};

let clockTimer: number | undefined;

function startClockTicker(): void {
  window.clearInterval(clockTimer);
  const update = () => {
    const el = document.getElementById('live-wib-clock');
    if (el) el.textContent = getLiveWibClock();
  };
  update();
  clockTimer = window.setInterval(update, 15_000);
}

function getNavForRole(role: PublicUser['role']): NavItem[] {
  return role === 'admin' ? ADMIN_NAV : MEMBER_NAV;
}

function renderBrandLogo(sizeClass = ''): string {
  const logoSrc = state.branding.logo_url || DEFAULT_LOGO_URL;
  return `<div class="brand-mark ${sizeClass}"><img src="${escapeHtml(logoSrc)}" alt="${escapeHtml(state.branding.org_name)}" /></div>`;
}

function updatePendingBadgeDOM(count: number): void {
  state.pendingCount = count;
  document.querySelectorAll<HTMLElement>('[data-pending-badge]').forEach((badge) => {
    if (count > 0) {
      badge.textContent = String(count);
      badge.style.display = 'inline-flex';
    } else {
      badge.style.display = 'none';
    }
  });
}

function updateBrandingDOM(): void {
  const brandName = document.getElementById('shell-brand-name');
  const brandSub = document.getElementById('shell-brand-sub');
  const topSub = document.getElementById('shell-top-sub');
  const sidebarLogo = document.getElementById('sidebar-logo-slot');
  const mobileLogo = document.getElementById('mobile-logo-slot');

  if (brandName) brandName.textContent = state.branding.org_name;
  if (brandSub) brandSub.textContent = state.branding.org_subtitle;
  if (topSub) topSub.textContent = `${state.branding.org_name} • ${getTodayDDMMYYYY()}`;
  if (sidebarLogo) sidebarLogo.innerHTML = renderBrandLogo('sm');
  if (mobileLogo) mobileLogo.innerHTML = renderBrandLogo('sm');
}

async function renderCurrentViewContent(): Promise<void> {
  const viewHost = document.getElementById('view-content');
  if (!viewHost || !state.user) return;

  if (state.user.role === 'admin') {
    if (state.activeTab === 'persetujuan') {
      await renderAdminUsersView(viewHost, updatePendingBadgeDOM);
    } else if (state.activeTab === 'log') {
      await renderAdminLogsView(viewHost);
    } else if (state.activeTab === 'pengaturan') {
      await renderAdminSettingsView(viewHost, (partial) => {
        state.branding = { ...state.branding, ...partial };
        updateBrandingDOM();
      });
    } else {
      await renderAdminDashboardView(viewHost, updatePendingBadgeDOM);
    }
    return;
  }

  if (state.activeTab === 'riwayat') {
    await renderMemberHistoryView(viewHost);
  } else {
    await renderMemberHomeView(viewHost);
  }
}

function renderAuthenticatedShell(): void {
  const user = state.user;
  if (!user) return;

  const navItems = getNavForRole(user.role);
  if (!navItems.some((n) => n.id === state.activeTab)) {
    state.activeTab = navItems[0].id;
  }

  const initial = (user.full_name.trim()[0] || 'U').toUpperCase();

  const sidebarNavHtml = navItems
    .map(
      (item) => `
      <button type="button" class="nav-item ${state.activeTab === item.id ? 'active' : ''}" data-nav="${item.id}">
        ${item.icon}
        <span>${escapeHtml(item.label)}</span>
        ${
          item.id === 'persetujuan'
            ? `<span class="nav-badge tabular" data-pending-badge style="display:${
                state.pendingCount > 0 ? 'inline-flex' : 'none'
              };">${state.pendingCount}</span>`
            : ''
        }
      </button>
    `
    )
    .join('');

  const mobileTabHtml = navItems
    .map(
      (item) => `
      <button type="button" class="tab-btn ${state.activeTab === item.id ? 'active' : ''}" data-nav="${item.id}">
        ${item.icon}
        <span>${escapeHtml(item.mobileLabel)}</span>
        ${
          item.id === 'persetujuan'
            ? `<span class="tab-badge tabular" data-pending-badge style="display:${
                state.pendingCount > 0 ? 'grid' : 'none'
              };">${state.pendingCount}</span>`
            : ''
        }
      </button>
    `
    )
    .join('');

  appRoot.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar" aria-label="Navigasi Desktop">
        <div class="sidebar-brand">
          <div id="sidebar-logo-slot">${renderBrandLogo('sm')}</div>
          <div class="sidebar-brand-text">
            <div id="shell-brand-name" class="sidebar-brand-name">${escapeHtml(state.branding.org_name)}</div>
            <div id="shell-brand-sub" class="sidebar-brand-sub">${escapeHtml(state.branding.org_subtitle)}</div>
          </div>
        </div>

        <nav class="sidebar-nav">${sidebarNavHtml}</nav>

        <div class="sidebar-footer">
          <div class="avatar-circle">${escapeHtml(initial)}</div>
          <div class="user-meta">
            <div class="user-meta-name">${escapeHtml(user.full_name)}</div>
            <div class="user-meta-role">${escapeHtml(user.role_label)}</div>
          </div>
          <button type="button" class="icon-btn" id="btn-logout-desktop" title="Keluar" aria-label="Keluar">${icons.logOut}</button>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <div class="topbar-left">
            <div id="mobile-logo-slot" class="mobile-brand-trigger">${renderBrandLogo('sm')}</div>
            <div class="topbar-title-group">
              <h1 class="topbar-title">Halo, ${escapeHtml(user.full_name)}</h1>
              <p id="shell-top-sub" class="topbar-subtitle">${escapeHtml(state.branding.org_name)} • ${escapeHtml(getTodayDDMMYYYY())}</p>
            </div>
          </div>

          <div class="topbar-right">
            <div class="clock-pill tabular" aria-label="Jam WIB Sekarang">
              ${icons.clock}
              <span id="live-wib-clock">${escapeHtml(getLiveWibClock())}</span>
            </div>
            <button type="button" class="icon-btn mobile-logout-btn" id="btn-logout-mobile" title="Keluar" aria-label="Keluar">${icons.logOut}</button>
          </div>
        </header>

        <main id="view-content" class="content-wrap"></main>
      </div>

      <nav class="mobile-tabbar" aria-label="Navigasi Mobile">${mobileTabHtml}</nav>
    </div>
  `;

  appRoot.querySelectorAll<HTMLButtonElement>('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.nav as ActiveTab;
      if (!target || target === state.activeTab) return;
      state.activeTab = target;
      appRoot.querySelectorAll<HTMLButtonElement>('[data-nav]').forEach((el) => {
        el.classList.toggle('active', el.dataset.nav === target);
      });
      void renderCurrentViewContent();
    });
  });

  const handleLogout = async () => {
    try {
      await lokabsensiService.logout();
    } catch {
      // ignore error on logout
    }
    state.user = null;
    state.pendingCount = 0;
    showToast('Anda telah keluar dari sesi.', 'info');
    renderLogin();
  };

  document.getElementById('btn-logout-desktop')?.addEventListener('click', () => void handleLogout());
  document.getElementById('btn-logout-mobile')?.addEventListener('click', () => void handleLogout());

  startClockTicker();
  void renderCurrentViewContent();
}

function renderLogin(): void {
  window.clearInterval(clockTimer);
  renderAuthView(appRoot, {
    branding: state.branding,
    onLoginSuccess: (payload: AuthResponse) => {
      state.user = payload.user;
      state.branding = payload.branding;
      state.activeTab = payload.user.role === 'admin' ? 'dashboard' : 'beranda';
      renderAuthenticatedShell();
    },
    onConfigChanged: async () => {
      await bootstrap(true);
    },
  });
}

async function bootstrap(skipInit = false): Promise<void> {
  if (!skipInit) {
    await initService();
  }

  try {
    const me = await lokabsensiService.me();
    state.user = me.user;
    state.branding = me.branding;
    state.activeTab = me.user.role === 'admin' ? 'dashboard' : 'beranda';
    renderAuthenticatedShell();
    return;
  } catch {
    // not logged in; load public branding
  }

  try {
    state.branding = await lokabsensiService.getPublicBranding();
  } catch {
    // keep defaults
  }
  renderLogin();
}

void bootstrap();
