const fmt = (options) => new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", ...options });
const toDate = (value) => new Date(`${value}T00:00:00Z`);
const FULL = { day: "numeric", month: "long", year: "numeric" };
const SHORT_FULL = { day: "numeric", month: "short", year: "numeric" };

// "10 – 12 January 2027", "28 Jan – 2 Feb 2027" or "5 March 2027"
export function formatEventDates(start, end) {
  if (!start) return "";
  if (!end || end === start) return fmt(FULL).format(toDate(start));

  const s = toDate(start);
  const e = toDate(end);
  if (start.slice(0, 7) === end.slice(0, 7)) return `${s.getUTCDate()} – ${fmt(FULL).format(e)}`;
  if (start.slice(0, 4) === end.slice(0, 4)) {
    return `${fmt({ day: "numeric", month: "short" }).format(s)} – ${fmt(SHORT_FULL).format(e)}`;
  }
  return `${fmt(SHORT_FULL).format(s)} – ${fmt(SHORT_FULL).format(e)}`;
}

// `today` is the date from the server (India time), so phones with the wrong clock cannot mislead
export function eventStatus(event, today) {
  if (event.endDate < today) return "past";
  if (event.startDate <= today) return "live";
  return "upcoming";
}