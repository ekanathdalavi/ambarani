const DATE = /^\d{4}-\d{2}-\d{2}$/;

// True only for real calendar dates written as YYYY-MM-DD
export function isRealDate(value) {
  if (typeof value !== "string" || !DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// Today's date in India, as YYYY-MM-DD
export const todayIST = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });