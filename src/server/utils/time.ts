const DEFAULT_TIMEZONE = process.env.TIMEZONE || 'Asia/Jakarta';

export function getAppTimezone(): string {
  return DEFAULT_TIMEZONE;
}

function getDatePartsInTz(date: Date, timeZone = getAppTimezone()) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = part.value;
    }
  }
  return {
    year: map.year || '2026',
    month: map.month || '01',
    day: map.day || '01',
    hour: map.hour || '00',
    minute: map.minute || '00',
    second: map.second || '00',
  };
}

export function getTodayDateIso(date = new Date()): string {
  const p = getDatePartsInTz(date);
  return `${p.year}-${p.month}-${p.day}`;
}

export function formatDateDisplay(isoDate: string): string {
  const [y, m, d] = isoDate.split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

export function getTimeHHMMInTz(date = new Date()): string {
  const p = getDatePartsInTz(date);
  return `${p.hour}:${p.minute}`;
}

export function formatIsoTimestampToHHMM(isoTimestamp: string | null): string {
  if (!isoTimestamp) return '--:--';
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return '--:--';
  return getTimeHHMMInTz(parsed);
}

export function parseHHMMToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function isValidHHMM(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}
