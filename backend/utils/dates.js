const DATE = /^\d{4}-\d{2}-\d{2}$/;

// True only for real calendar dates written as YYYY-MM-DD
export function isRealDate(value) {
  if (typeof value !== "string" || !DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// Today's date in India, as YYYY-MM-DD
export const todayIST = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

const utc = (s) => new Date(`${s}T00:00:00Z`);

export function addDays(s, n) {
  const d = utc(s);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const daysBetween = (a, b) => Math.round((utc(b) - utc(a)) / 86400000);
export const startOfMonthStr = (s) => `${s.slice(0, 7)}-01`;

export function addMonths(s, n) {
  const d = utc(startOfMonthStr(s));
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 10);
}

// The Monday on or before a date
export function mondayOf(s) {
  const dow = utc(s).getUTCDay(); // 0 = Sunday
  return addDays(s, -((dow + 6) % 7));
}

// The first and last instant of an Indian calendar day
export const istStart = (s) => new Date(`${s}T00:00:00+05:30`);
export const istEnd = (s) => new Date(`${s}T23:59:59.999+05:30`);