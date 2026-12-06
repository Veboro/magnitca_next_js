// Data layer for the per-day magnetic storm pages (/magnitni-buri/YYYY-MM-DD).
//
// A day is a Kyiv calendar day: NOAA and GFZ publish Kp in 3-hour UTC slots,
// and each slot belongs to the Kyiv day of its start (02:00 … 23:00 in winter) —
// the same grouping as the site's 3-day forecast and the Telegram bot. Where the numbers come
// from depends on how far the date is from today:
//   • last ~7 days, today and the next 2 days → NOAA 3-day forecast product
//     (it carries observed, estimated and predicted 3-hour values);
//   • up to 27 days ahead                    → NOAA 27-day outlook (daily max Kp);
//   • older days                              → GFZ Potsdam definitive/nowcast Kp.

import { gScaleFromKp } from "@/lib/storm-scale";

const SWPC_BASE = "https://services.swpc.noaa.gov";
const GFZ_BASE = "https://kp.gfz.de/app/json/";
const FETCH_TIMEOUT_MS = 6_000;

// Earliest date we publish a page for; GFZ has data back to 1932, but older
// pages would only add thin content.
export const DAILY_STORMS_FIRST_DATE = "2026-01-01";
export const DAILY_STORMS_MAX_DAYS_AHEAD = 26;

export type DailyLocale = "uk" | "ru";
export type SlotStatus = "observed" | "estimated" | "predicted";

export type KpSlot = {
  timeUtc: string; // ISO, start of the 3-hour slot
  kp: number;
  status: SlotStatus;
};

export type DayStorm = {
  date: string; // YYYY-MM-DD (UTC day)
  maxKp: number | null;
  slots: KpSlot[]; // empty when only a daily value is known
  source: "noaa-3day" | "noaa-27day" | "gfz";
  kind: "past" | "today" | "future";
};

// ---------- date helpers ----------

export function isIsoDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

export function kyivDateOf(d: Date) {
  return d.toLocaleDateString("sv-SE", { timeZone: "Europe/Kyiv" });
}

// Name kept for callers; returns *Kyiv* today.
export function utcToday(now = new Date()) {
  return kyivDateOf(now);
}

export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function diffDays(a: string, b: string) {
  return Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / 86_400_000);
}

export function isPublishedDate(date: string, now = new Date()) {
  if (!isIsoDate(date)) return false;
  const today = utcToday(now);
  return date >= DAILY_STORMS_FIRST_DATE && diffDays(date, today) <= DAILY_STORMS_MAX_DAYS_AHEAD;
}

// ---------- fetching ----------

async function fetchText(url: string, revalidate: number): Promise<string | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, { next: { revalidate }, signal: controller.signal });
    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function parseJsonSafe(text: string | null): any {
  if (!text) return null;
  try {
    return JSON.parse(text.replace(/\b-?NaN\b/g, "null").replace(/\b-?Infinity\b/g, "null"));
  } catch {
    return null;
  }
}

function toIsoUtc(timeTag: string) {
  const t = timeTag.trim().replace(" ", "T");
  return t.endsWith("Z") ? t : `${t}Z`;
}

async function getNoaa3DaySlots(): Promise<KpSlot[]> {
  const data = parseJsonSafe(await fetchText(`${SWPC_BASE}/products/noaa-planetary-k-index-forecast.json`, 900));
  if (!Array.isArray(data)) return [];

  // Current format: array of objects. Older format: array of arrays with a header row.
  const rows: Array<{ time_tag: string; kp: number; observed: string }> = Array.isArray(data[0])
    ? data.slice(1).map((r: any[]) => ({ time_tag: r[0], kp: Number(r[1]), observed: String(r[2] ?? "") }))
    : data.map((r: any) => ({ time_tag: r.time_tag, kp: Number(r.kp), observed: String(r.observed ?? "") }));

  return rows
    .filter((r) => r.time_tag && Number.isFinite(r.kp))
    .map((r) => ({
      timeUtc: toIsoUtc(r.time_tag),
      kp: r.kp,
      status: (r.observed === "observed" ? "observed" : r.observed === "estimated" ? "estimated" : "predicted") as SlotStatus,
    }));
}

const MONTHS: Record<string, string> = {
  Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
  Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12",
};

async function getNoaa27Day(): Promise<Map<string, number>> {
  const text = await fetchText(`${SWPC_BASE}/text/27-day-outlook.txt`, 3600);
  const result = new Map<string, number>();
  if (!text) return result;
  for (const line of text.split("\n")) {
    const m = line.match(/^(\d{4})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})\s+\d+\s+\d+\s+([\d.]+)/);
    if (m) result.set(`${m[1]}-${MONTHS[m[2]]}-${m[3].padStart(2, "0")}`, parseFloat(m[4]));
  }
  return result;
}

async function getGfzSlots(start: string, end: string): Promise<KpSlot[]> {
  const url = `${GFZ_BASE}?start=${start}T00:00:00Z&end=${end}T23:59:59Z&index=Kp`;
  // Past data barely changes (nowcast → definitive), a day of caching is plenty.
  const data = parseJsonSafe(await fetchText(url, 86_400));
  if (!data || !Array.isArray(data.Kp) || !Array.isArray(data.datetime)) return [];
  const slots: KpSlot[] = [];
  data.datetime.forEach((dt: string, i: number) => {
    const kp = Number(data.Kp[i]);
    if (Number.isFinite(kp) && kp >= 0) slots.push({ timeUtc: toIsoUtc(dt), kp, status: "observed" });
  });
  return slots;
}

function slotsForDay(slots: KpSlot[], date: string) {
  return slots.filter((s) => kyivDateOf(new Date(s.timeUtc)) === date).sort((a, b) => a.timeUtc.localeCompare(b.timeUtc));
}

function maxOf(slots: KpSlot[]) {
  return slots.length ? Math.max(...slots.map((s) => s.kp)) : null;
}

// Returns storm data for a contiguous range of days (inclusive).
export async function getDayStorms(start: string, end: string, now = new Date()): Promise<DayStorm[]> {
  const today = utcToday(now);
  const days: string[] = [];
  for (let d = start; d <= end; d = addDays(d, 1)) days.push(d);

  const needsGfz = days.some((d) => diffDays(d, today) < -6);
  const needsNoaa = days.some((d) => diffDays(d, today) >= -7);
  const [noaa3, noaa27, gfz] = await Promise.all([
    needsNoaa ? getNoaa3DaySlots() : Promise.resolve([] as KpSlot[]),
    needsNoaa ? getNoaa27Day() : Promise.resolve(new Map<string, number>()),
    needsGfz ? getGfzSlots(addDays(start, -1), days.filter((d) => diffDays(d, today) < -6).at(-1) ?? start) : Promise.resolve([] as KpSlot[]),
  ]);

  return days.map((date) => {
    const kind: DayStorm["kind"] = date < today ? "past" : date === today ? "today" : "future";
    const noaaSlots = slotsForDay(noaa3, date);
    if (noaaSlots.length >= 4) {
      return { date, maxKp: maxOf(noaaSlots), slots: noaaSlots, source: "noaa-3day", kind };
    }
    const gfzSlots = slotsForDay(gfz, date);
    if (gfzSlots.length) {
      return { date, maxKp: maxOf(gfzSlots), slots: gfzSlots, source: "gfz", kind };
    }
    const daily = noaa27.get(date);
    return { date, maxKp: daily ?? null, slots: [], source: "noaa-27day", kind };
  });
}

// ---------- levels & wording ----------

// Official NOAA G-scale (G1 = Kp 5 … G5 = Kp 9), shared with the banner and the bot.
export function gLevelOf(kp: number) {
  return gScaleFromKp(kp);
}

export type LevelInfo = { g: number; label: string; short: string; tone: "calm" | "unsettled" | "storm" | "strong" };

export function levelInfo(kp: number, locale: DailyLocale): LevelInfo {
  const g = gLevelOf(kp);
  const uk = ["", "слабка буря", "помірна буря", "сильна буря", "дуже сильна буря", "екстремальна буря"];
  const ru = ["", "слабая буря", "умеренная буря", "сильная буря", "очень сильная буря", "экстремальная буря"];
  if (g > 0) {
    const name = (locale === "uk" ? uk : ru)[g];
    return { g, label: `G${g} — ${name}`, short: `G${g}`, tone: g >= 3 ? "strong" : "storm" };
  }
  if (kp >= 4) {
    return {
      g,
      label: locale === "uk" ? "Збурене магнітне поле" : "Возмущённое магнитное поле",
      short: "G0",
      tone: "unsettled",
    };
  }
  return {
    g,
    label: locale === "uk" ? "Магнітних бур немає" : "Магнитных бурь нет",
    short: "G0",
    tone: "calm",
  };
}

export function formatKp(kp: number, locale: DailyLocale) {
  const r = Math.round(kp * 10) / 10;
  return r.toLocaleString(locale === "uk" ? "uk-UA" : "ru-RU", { maximumFractionDigits: 1 });
}

export function dateLabel(date: string, locale: DailyLocale, withYear = true) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(locale === "uk" ? "uk-UA" : "ru-RU", {
    day: "numeric",
    month: "long",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  }).replace(/\s?р\.$|\s?г\.$/, "");
}

export function weekdayLabel(date: string, locale: DailyLocale) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(locale === "uk" ? "uk-UA" : "ru-RU", {
    weekday: "long",
    timeZone: "UTC",
  });
}

export function kyivTime(timeUtc: string) {
  return new Date(timeUtc).toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Kyiv" });
}

export function dailyPath(date: string | "zavtra", locale: DailyLocale) {
  return `${locale === "ru" ? "/ru" : ""}/magnitni-buri/${date}`;
}

export function dailyIndexPath(locale: DailyLocale) {
  return `${locale === "ru" ? "/ru" : ""}/magnitni-buri`;
}
