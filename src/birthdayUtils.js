
const DAY_MS = 24 * 60 * 60 * 1000;

function occurrenceIn(year, birthday) {
  const [, month, day] = birthday.date.split("-").map(Number);
  const [hour, minute] = birthday.time.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute, 0, 0).getTime();
}

export function getBirthdayStatus(birthday, now) {
  const year = new Date(now).getFullYear();
  for (const y of [year - 1, year, year + 1]) {
    const start = occurrenceIn(y, birthday);
    if (now >= start && now < start + DAY_MS) return { msLeft: 0, isToday: true };
    if (start > now) return { msLeft: start - now, isToday: false };
  }
  return { msLeft: 0, isToday: false };
}

export function formatCountdown(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return `${d}d ${h}h ${m}m ${s}s`;
}
