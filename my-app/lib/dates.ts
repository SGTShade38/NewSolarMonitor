export const todayUTC = () => new Date().toISOString().slice(0, 10);

/** "2026-12-03", +7 -> "2026-12-10". Noon UTC avoids daylight-saving surprises. */
export function shiftDate(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}