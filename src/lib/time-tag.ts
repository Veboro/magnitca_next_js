// NOAA SWPC JSON time tags are UTC but carry no zone suffix
// ("2026-12-06T21:00:00" or "2026-12-06 21:00:00.000"). `new Date()` would read
// them as *local* time, shifting the Kp forecast by 2–3 hours for Kyiv users.
// Always pass NOAA tags through this before showing or grouping them.
export function toUtcTimeTag(tag: string): string {
  const t = String(tag ?? "").trim().replace(" ", "T");
  if (!t) return t;
  return /Z$|[+-]\d\d:?\d\d$/.test(t) ? t : `${t}Z`;
}

export function withUtcTimeTags<T extends { time_tag: string }>(rows: T[] | null | undefined): T[] | null | undefined {
  if (!Array.isArray(rows)) return rows;
  return rows.map((row) => ({ ...row, time_tag: toUtcTimeTag(row.time_tag) }));
}
