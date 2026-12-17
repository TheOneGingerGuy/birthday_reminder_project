// STAND-IN for the starter file. Replace this file with the one your
// teacher gave you; App.jsx only depends on the two exported functions.

const DAY_MS = 24 * 60 * 60 * 1000;

// The birthday's moment in a given year, in local time. Birth year is ignored.
function occurrenceIn(year, birthday) {
  const [, month, day] = birthday.date.split("-").map(Number);
  const [hour, minute] = birthday.time.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute, 0, 0).getTime();
}

// { msLeft, isToday }: isToday is true for 24 hours starting at the birthday time.
export function getBirthdayStatus(birthday, now) {
  const year = new Date(now).getFullYear();
  // Check last year too, so a Dec 31 birthday is still "today" on Jan 1.
  for (const y of [year - 1, year, year + 1]) {
    const start = occurrenceIn(y, birthday);
    if (now >= start && now < start + DAY_MS) return { msLeft: 0, isToday: true };
    if (start > now) return { msLeft: start - now, isToday: false };
  }
  return { msLeft: 0, isToday: false };
}

// 1000000 -> "0d 0h 16m 40s"
export function formatCountdown(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return `${d}d ${h}h ${m}m ${s}s`;
}
