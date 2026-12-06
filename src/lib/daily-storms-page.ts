import type { Metadata } from "next";
import {
  addDays,
  dailyPath,
  getDayStorms,
  isPublishedDate,
  utcToday,
  type DailyLocale,
  type DayStorm,
} from "@/lib/daily-storms";
import { buildDayPageText, type DayPageText } from "@/lib/daily-storms-text";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

export type DayPageData = {
  day: DayStorm;
  week: DayStorm[];
  text: DayPageText;
  canonicalPath: string;
  isTomorrowPage: boolean;
};

// slug is either an ISO date (2026-12-05) or "zavtra".
export async function loadDayPage(slug: string, locale: DailyLocale): Promise<DayPageData | null> {
  const isTomorrowPage = slug === "zavtra";
  const date = isTomorrowPage ? addDays(utcToday(), 1) : slug;
  if (!isPublishedDate(date)) return null;

  // One fetch covers the day, its neighbours and the 7-day strip.
  const rangeStart = addDays(date, -3);
  const rangeEnd = addDays(date, 3);
  const range = await getDayStorms(rangeStart, rangeEnd);
  const idx = range.findIndex((d) => d.date === date);
  const day = range[idx];
  if (!day) return null;

  const text = buildDayPageText({
    day,
    prev: range[idx - 1] ?? null,
    next: range[idx + 1] ?? null,
    locale,
    isTomorrowPage,
  });
  const week = range.filter((d) => isPublishedDate(d.date));
  return { day, week, text, canonicalPath: dailyPath(isTomorrowPage ? "zavtra" : date, locale), isTomorrowPage };
}

export function dayPageMetadata(data: DayPageData | null, locale: DailyLocale, slug: string): Metadata {
  if (!data) return { title: locale === "uk" ? "Сторінку не знайдено" : "Страница не найдена", robots: { index: false } };
  const otherLocale: DailyLocale = locale === "uk" ? "ru" : "uk";
  const pathFor = (l: DailyLocale) => dailyPath(data.isTomorrowPage ? "zavtra" : data.day.date, l);
  return {
    title: { absolute: `${data.text.title} | ${locale === "uk" ? "Магнітка" : "Магнитка"}` },
    description: data.text.description,
    alternates: {
      canonical: data.canonicalPath,
      languages: {
        [locale]: data.canonicalPath,
        [otherLocale]: pathFor(otherLocale),
        "x-default": pathFor("uk"),
      },
    },
    openGraph: {
      title: data.text.title,
      description: data.text.description,
      url: absoluteUrl(data.canonicalPath),
      siteName: SITE_NAME,
      locale: locale === "uk" ? "uk_UA" : "ru_RU",
      type: "website",
    },
    twitter: { title: data.text.title, description: data.text.description },
  };
}

// Pages pre-rendered at build time; the rest render on first request (ISR).
export function dailyStaticParams() {
  const today = utcToday();
  const params: { slug: string }[] = [{ slug: "zavtra" }];
  for (let i = -7; i <= 7; i++) {
    const d = addDays(today, i);
    if (isPublishedDate(d)) params.push({ slug: d });
  }
  return params;
}

export async function loadIndexPage() {
  const today = utcToday();
  const [upcoming, past] = await Promise.all([
    getDayStorms(today, addDays(today, 26)),
    getDayStorms(addDays(today, -30), addDays(today, -1)),
  ]);
  return { upcoming, past: past.filter((d) => isPublishedDate(d.date)) };
}

export function indexPageMetadata(upcoming: DayStorm[], locale: DailyLocale): Metadata {
  const uk = locale === "uk";
  const path = `${uk ? "" : "/ru"}/magnitni-buri`;
  const storm = upcoming.find((d) => d.maxKp !== null && d.maxKp >= 4.66);
  const fmt = (date: string) =>
    new Date(`${date}T12:00:00Z`).toLocaleDateString(uk ? "uk-UA" : "ru-RU", { day: "numeric", month: "long", timeZone: "UTC" });
  const title = uk ? "Магнітні бурі на тиждень — прогноз по днях" : "Магнитные бури на неделю — прогноз по дням";
  const stormLine = storm
    ? uk ? `Найближча магнітна буря очікується ${fmt(storm.date)}.` : `Ближайшая магнитная буря ожидается ${fmt(storm.date)}.`
    : uk ? "У найближчі тижні сильних бур не прогнозують." : "В ближайшие недели сильных бурь не прогнозируют.";
  const description = uk
    ? `${stormLine} Прогноз магнітних бур на 7 і 27 днів за даними NOAA, Kp-індекс по годинах для кожного дня та архів.`
    : `${stormLine} Прогноз магнитных бурь на 7 и 27 дней по данным NOAA, Kp-индекс по часам для каждого дня и архив.`;
  return {
    title: { absolute: `${title} | ${uk ? "Магнітка" : "Магнитка"}` },
    description,
    alternates: {
      canonical: path,
      languages: { uk: "/magnitni-buri", ru: "/ru/magnitni-buri", "x-default": "/magnitni-buri" },
    },
    openGraph: { title, description, url: absoluteUrl(path), siteName: SITE_NAME, locale: uk ? "uk_UA" : "ru_RU", type: "website" },
  };
}
