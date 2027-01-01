export const todayIST = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

const utc = (s) => new Date(`${s}T00:00:00Z`);

export function addDays(s, n) {
  const d = utc(s);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const monthStart = (s) => `${s.slice(0, 7)}-01`;

export function addMonths(s, n) {
  const d = utc(monthStart(s));
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 10);
}

export function presets() {
  const today = todayIST();
  const thisMonth = monthStart(today);
  return [
    { id: "today", label: "Today", from: today, to: today },
    { id: "7d", label: "Last 7 days", from: addDays(today, -6), to: today },
    { id: "30d", label: "Last 30 days", from: addDays(today, -29), to: today },
    { id: "month", label: "This month", from: thisMonth, to: today },
    { id: "lastmonth", label: "Last month", from: addMonths(thisMonth, -1), to: addDays(thisMonth, -1) },
    { id: "90d", label: "Last 90 days", from: addDays(today, -89), to: today },
  ];
}

const fmt = (s, options) => utc(s).toLocaleDateString("en-IN", { timeZone: "UTC", ...options });

export function bucketLabel(key, group) {
  return group === "month" ? fmt(key, { month: "short", year: "2-digit" }) : fmt(key, { day: "numeric", month: "short" });
}

export function bucketTitle(key, group) {
  if (group === "month") return fmt(key, { month: "long", year: "numeric" });
  if (group === "week") return `Week of ${fmt(key, { day: "numeric", month: "short", year: "numeric" })}`;
  return fmt(key, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

export const rangeLabel = (from, to) =>
  from === to ? fmt(from, { dateStyle: "medium" }) : `${fmt(from, { dateStyle: "medium" })} to ${fmt(to, { dateStyle: "medium" })}`;