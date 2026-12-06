import type { KpEntry } from "@/hooks/useSpaceWeather";
import type { KpForecastEntry } from "@/hooks/useKpForecast";
import { getHomePageWeatherData } from "@/lib/space-weather-cache";

// Fresh, CTR-oriented meta for pages that rank on "сьогодні / сегодня" queries.
// Titles carry today's date and descriptions carry the live Kp situation, so the
// search snippet answers "is there a storm today?" better than a static template.
// Pages using this must revalidate (ISR) so the date and numbers stay current.

export type LiveSeoLocale = "uk" | "ru";

const TIME_ZONE = "Europe/Kyiv";

// Cities crawled often enough that a dated title stays fresh in the SERP.
// Small towns keep an undated title: a stale date there would hurt CTR.
const DATED_TITLE_EXTRA_SLUGS = new Set(["kryvyi-rih", "mariupol", "kremenchuk", "bila-tserkva", "kamianske", "melitopol", "nikopol"]);

export function shouldDateCityTitle(slug: string, isOblastCenter: boolean) {
  return isOblastCenter || DATED_TITLE_EXTRA_SLUGS.has(slug);
}

export function todayLabel(locale: LiveSeoLocale, now = new Date()) {
  return now.toLocaleDateString(locale === "uk" ? "uk-UA" : "ru-RU", {
    day: "numeric",
    month: "long",
    timeZone: TIME_ZONE,
  });
}

function dateKey(d: Date) {
  return d.toLocaleDateString("sv-SE", { timeZone: TIME_ZONE });
}

function formatKp(kp: number, locale: LiveSeoLocale) {
  const rounded = Math.round(kp * 10) / 10;
  return rounded.toLocaleString(locale === "uk" ? "uk-UA" : "ru-RU", {
    minimumFractionDigits: rounded % 1 === 0 ? 0 : 1,
    maximumFractionDigits: 1,
  });
}

// NOAA G-scale on thirds of Kp: 5- (4.67) is already G1 — same as the site's storm banner.
function gLevel(kp: number) {
  if (kp < 4.66) return 0;
  return Math.min(5, Math.floor(kp + 0.34) - 4);
}

export type LiveKpSummary = { currentKp: number | null; todayMaxKp: number | null };

export function summarizeKp(
  kpData: KpEntry[] | null | undefined,
  forecast: KpForecastEntry[] | null | undefined,
  now = new Date(),
): LiveKpSummary {
  const currentKp = kpData?.length ? kpData[kpData.length - 1].kp : null;
  const today = dateKey(now);
  const todayValues = (forecast ?? [])
    .map((e) => ({ ...e, at: new Date(e.time_tag.endsWith("Z") ? e.time_tag : `${e.time_tag.replace(" ", "T")}Z`) }))
    // Only the remaining 3-hour slots of today (the slot in progress included).
    .filter((e) => dateKey(e.at) === today && e.at.getTime() + 3 * 3600_000 > now.getTime())
    .map((e) => e.kp)
    .filter((kp) => Number.isFinite(kp));
  const todayMaxKp = todayValues.length ? Math.max(...todayValues, currentKp ?? 0) : currentKp;
  return {
    currentKp: currentKp !== null && Number.isFinite(currentKp) ? currentKp : null,
    todayMaxKp: todayMaxKp !== null && Number.isFinite(todayMaxKp) ? todayMaxKp : null,
  };
}

function stateText(kp: number, locale: LiveSeoLocale) {
  const g = gLevel(kp);
  if (locale === "uk") {
    if (g > 0) return `магнітна буря G${g}`;
    if (kp >= 4) return "геомагнітне поле збурене";
    return "магнітних бур немає";
  }
  if (g > 0) return `магнитная буря G${g}`;
  if (kp >= 4) return "геомагнитное поле возмущено";
  return "магнитных бурь нет";
}

// e.g. "Зараз Kp 2,3 — магнітних бур немає, до кінця дня прогнозують до Kp 4."
export function liveKpSentence(summary: LiveKpSummary, locale: LiveSeoLocale) {
  const { currentKp, todayMaxKp } = summary;
  if (currentKp === null) return "";
  const now = `${locale === "uk" ? "Зараз" : "Сейчас"} Kp ${formatKp(currentKp, locale)} — ${stateText(currentKp, locale)}`;
  if (todayMaxKp === null || todayMaxKp - currentKp < 0.5) return `${now}.`;
  const max = formatKp(todayMaxKp, locale);
  const g = gLevel(todayMaxKp);
  const tail =
    locale === "uk"
      ? `, до кінця дня прогнозують до Kp ${max}${g > 0 ? ` (буря G${g})` : ""}.`
      : `, до конца дня прогнозируют до Kp ${max}${g > 0 ? ` (буря G${g})` : ""}.`;
  return `${now}${tail}`;
}

export async function getLiveKpSummary(): Promise<LiveKpSummary> {
  try {
    const { kpData, forecast3Day } = await getHomePageWeatherData();
    return summarizeKp(kpData, forecast3Day);
  } catch {
    return { currentKp: null, todayMaxKp: null };
  }
}

export function joinDescription(...parts: string[]) {
  return parts.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}
