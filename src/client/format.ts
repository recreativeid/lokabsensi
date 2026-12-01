export function escapeHtml(raw: string | number | null | undefined): string {
  const str = raw === null || raw === undefined ? '' : String(raw);
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatIsoToWibHHMM(isoTimestamp: string | null | undefined): string {
  if (!isoTimestamp) return '--:--';
  const d = new Date(isoTimestamp);
  if (Number.isNaN(d.getTime())) return '--:--';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(d);
  const hour = parts.find((p) => p.type === 'hour')?.value || '00';
  const minute = parts.find((p) => p.type === 'minute')?.value || '00';
  return `${hour}:${minute}`;
}

export function formatIsoDateDDMMYYYY(isoDate: string): string {
  const [y, m, d] = isoDate.split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

export function getLiveWibClock(): string {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const hour = parts.find((p) => p.type === 'hour')?.value || '00';
  const minute = parts.find((p) => p.type === 'minute')?.value || '00';
  return `${hour}:${minute} WIB`;
}

export function getTodayDDMMYYYY(): string {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const y = parts.find((p) => p.type === 'year')?.value || '2026';
  const m = parts.find((p) => p.type === 'month')?.value || '01';
  const d = parts.find((p) => p.type === 'day')?.value || '01';
  return `${d}/${m}/${y}`;
}

export function renderStatusPill(status: string | null | undefined): string {
  if (!status) {
    return `<span class="pill pill-neutral">-</span>`;
  }
  if (status === 'Tepat Waktu' || status === 'Aktif') {
    return `<span class="pill pill-green">${escapeHtml(status)}</span>`;
  }
  if (status === 'Pulang') {
    return `<span class="pill pill-blue">${escapeHtml(status)}</span>`;
  }
  if (status === 'Terlambat' || status === 'Ditolak') {
    return `<span class="pill pill-red">${escapeHtml(status)}</span>`;
  }
  if (status === 'Menunggu' || status === 'Pulang Awal') {
    return `<span class="pill pill-orange">${escapeHtml(status)}</span>`;
  }
  return `<span class="pill pill-neutral">${escapeHtml(status)}</span>`;
}
