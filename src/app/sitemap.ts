import type { MetadataRoute } from "next";
import { ALL_UK_CITIES } from "@/data/cities";
import { CITIES_MD, RO_COUNTRIES } from "@/data/cities-md";
import { CITIES_HU } from "@/data/cities-hu";
import { CITIES_BG } from "@/data/cities-bg";
import { CITIES_CS } from "@/data/cities-cs";
import { CITIES_PL } from "@/data/cities-pl";
import { getRuCitySlug } from "@/data/cities-ru";
import { getMoonMonthRoutes2026 } from "@/lib/moon-calendar";
import { addDays, dailyIndexPath, dailyPath, DAILY_STORMS_MAX_DAYS_AHEAD, diffDays, isPublishedDate, utcToday } from "@/lib/daily-storms";
import { OBLAST_ROUTE_MAP } from "@/lib/oblast-routes";
import { COUNTRY_REGION_ROUTES, getCountryRegionPath } from "@/lib/country-region-routes";
import { getLatestNews } from "@/lib/server-news";
import { SITE_URL } from "@/lib/site";

// Regenerated every 6 hours so the rolling window of daily storm pages stays current.
export const revalidate = 21600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Honest freshness signal for templated city/oblast pages. Their prose is
  // stable (region, coordinates, aurora band); only embedded live widgets
  // refresh, so a real daily lastModified beats claiming "hourly" with no date.
  const today = new Date().toISOString().slice(0, 10);

  const staticPages: MetadataRoute.Sitemap = [
    "",
    "/news",
    "/test",
    "/calendar",
    "/kp-index",
    "/solar-wind",
    "/moon-calendar",
    "/aurora",
    "/sunrise",
    "/sunrise-tomorrow",
    "/sunset",
    "/sunset-tomorrow",
    "/faq",
    "/about",
    "/contacts",
    "/cities",
    "/privacy",
    "/cookies",
    "/terms",
  ].map((path) => ({
    url: `${SITE_URL}${path || "/"}`,
    changeFrequency: path === "" || path === "/news" || path === "/aurora" ? "hourly" : "daily",
    priority: path === "" ? 1 : path === "/aurora" ? 0.8 : 0.7,
  }));

  const ruStaticPages: MetadataRoute.Sitemap = [
    "/ru",
    "/ru/test",
    "/ru/calendar",
    "/ru/kp-index",
    "/ru/solar-wind",
    "/ru/moon-calendar",
    "/ru/aurora",
    "/ru/sunrise",
    "/ru/sunrise-tomorrow",
    "/ru/sunset",
    "/ru/sunset-tomorrow",
    "/ru/faq",
    "/ru/about",
    "/ru/contacts",
    "/ru/cities",
    "/ru/privacy",
    "/ru/cookies",
    "/ru/terms",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === "/ru" || path === "/ru/aurora" ? "hourly" : "daily",
    priority: path === "/ru" ? 0.9 : path === "/ru/aurora" ? 0.78 : 0.6,
  }));

  const plStaticPages: MetadataRoute.Sitemap = [
    "/pl",
    "/pl/test",
    "/pl/calendar",
    "/pl/kp-index",
    "/pl/solar-wind",
    "/pl/moon-calendar",
    "/pl/aurora",
    "/pl/sunrise",
    "/pl/sunrise-tomorrow",
    "/pl/sunset",
    "/pl/sunset-tomorrow",
    "/pl/faq",
    "/pl/about",
    "/pl/contacts",
    "/pl/privacy",
    "/pl/cookies",
    "/pl/terms",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === "/pl" || path === "/pl/aurora" ? "hourly" : "daily",
    priority: path === "/pl" ? 0.85 : path === "/pl/aurora" ? 0.78 : 0.6,
  }));

  const roStaticPages: MetadataRoute.Sitemap = [
    "/ro",
    "/ro/test",
    "/ro/calendar",
    "/ro/kp-index",
    "/ro/solar-wind",
    "/ro/moon-calendar",
    "/ro/aurora-romania",
    "/ro/aurora-moldova",
    "/ro/faq",
    "/ro/about",
    "/ro/contacts",
    "/ro/privacy",
    "/ro/cookies",
    "/ro/terms",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === "/ro" || path.startsWith("/ro/aurora-") ? "hourly" : "daily",
    priority: path === "/ro" ? 0.85 : path.startsWith("/ro/aurora-") ? 0.76 : 0.6,
  }));

  const huStaticPages: MetadataRoute.Sitemap = [
    "/hu",
    "/hu/test",
    "/hu/calendar",
    "/hu/kp-index",
    "/hu/solar-wind",
    "/hu/aurora",
    "/hu/sunrise",
    "/hu/sunrise-tomorrow",
    "/hu/sunset",
    "/hu/sunset-tomorrow",
    "/hu/moon-calendar",
    "/hu/faq",
    "/hu/about",
    "/hu/contacts",
    "/hu/privacy",
    "/hu/cookies",
    "/hu/terms",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === "/hu" || path === "/hu/aurora" ? "hourly" : "daily",
    priority: path === "/hu" ? 0.85 : path === "/hu/aurora" ? 0.76 : 0.6,
  }));

  const bgStaticPages: MetadataRoute.Sitemap = [
    "/bg",
    "/bg/test",
    "/bg/calendar",
    "/bg/kp-index",
    "/bg/solar-wind",
    "/bg/aurora",
    "/bg/sunrise",
    "/bg/sunrise-tomorrow",
    "/bg/sunset",
    "/bg/sunset-tomorrow",
    "/bg/moon-calendar",
    "/bg/faq",
    "/bg/about",
    "/bg/contacts",
    "/bg/privacy",
    "/bg/cookies",
    "/bg/terms",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === "/bg" || path === "/bg/aurora" ? "hourly" : "daily",
    priority: path === "/bg" ? 0.85 : path === "/bg/aurora" ? 0.76 : 0.6,
  }));

  const csStaticPages: MetadataRoute.Sitemap = [
    "/cs",
    "/cs/test",
    "/cs/calendar",
    "/cs/kp-index",
    "/cs/solar-wind",
    "/cs/aurora",
    "/cs/sunrise",
    "/cs/sunrise-tomorrow",
    "/cs/sunset",
    "/cs/sunset-tomorrow",
    "/cs/moon-calendar",
    "/cs/faq",
    "/cs/about",
    "/cs/contacts",
    "/cs/privacy",
    "/cs/cookies",
    "/cs/terms",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === "/cs" || path === "/cs/aurora" ? "hourly" : "daily",
    priority: path === "/cs" ? 0.85 : path === "/cs/aurora" ? 0.76 : 0.6,
  }));

  const enStaticPages: MetadataRoute.Sitemap = [
    "/en",
    "/en/test",
    "/en/calendar",
    "/en/kp-index",
    "/en/solar-wind",
    "/en/moon-calendar",
    "/en/aurora",
    "/en/faq",
    "/en/about",
    "/en/contacts",
    "/en/privacy",
    "/en/cookies",
    "/en/terms",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === "/en" || path === "/en/aurora" ? "hourly" : "daily",
    priority: path === "/en" ? 0.85 : path === "/en/aurora" ? 0.78 : 0.6,
  }));

  // The /feeling reviews hub exists in all six locales; declare hreflang so
  // Google clusters the translations and picks the right one per user.
  const feelingPaths = ["/feeling", "/ru/feeling", "/pl/feeling", "/ro/feeling", "/hu/feeling", "/bg/feeling", "/cs/feeling", "/en/feeling"];
  const feelingLanguages: Record<string, string> = {
    uk: `${SITE_URL}/feeling`,
    ru: `${SITE_URL}/ru/feeling`,
    pl: `${SITE_URL}/pl/feeling`,
    ro: `${SITE_URL}/ro/feeling`,
    hu: `${SITE_URL}/hu/feeling`,
    bg: `${SITE_URL}/bg/feeling`,
    cs: `${SITE_URL}/cs/feeling`,
    en: `${SITE_URL}/en/feeling`,
    "x-default": `${SITE_URL}/feeling`,
  };
  const feelingPages: MetadataRoute.Sitemap = feelingPaths.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: today,
    changeFrequency: "daily",
    priority: path === "/feeling" ? 0.8 : 0.7,
    alternates: { languages: feelingLanguages },
  }));

  const cityPages: MetadataRoute.Sitemap = ALL_UK_CITIES.map((city) => ({
    url: `${SITE_URL}/city/${city.slug}`,
    lastModified: today,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const ruCityPages: MetadataRoute.Sitemap = ALL_UK_CITIES.map((city) => ({
    url: `${SITE_URL}/ru/city/${getRuCitySlug(city)}`,
    lastModified: today,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  const plCityPages: MetadataRoute.Sitemap = CITIES_PL.map((city) => ({
    url: `${SITE_URL}/pl/city/${city.slug}`,
    lastModified: today,
    changeFrequency: "daily",
    priority: 0.75,
  }));

  const roCityPages: MetadataRoute.Sitemap = CITIES_MD.map((city) => ({
    url: `${SITE_URL}/ro/city/${city.slug}`,
    lastModified: today,
    changeFrequency: "daily",
    priority: 0.75,
  }));

  const huCityPages: MetadataRoute.Sitemap = CITIES_HU.map((city) => ({
    url: `${SITE_URL}/hu/city/${city.slug}`,
    lastModified: today,
    changeFrequency: "daily",
    priority: 0.75,
  }));

  const bgCityPages: MetadataRoute.Sitemap = CITIES_BG.map((city) => ({
    url: `${SITE_URL}/bg/city/${city.slug}`,
    lastModified: today,
    changeFrequency: "daily",
    priority: 0.75,
  }));

  const csCityPages: MetadataRoute.Sitemap = CITIES_CS.map((city) => ({
    url: `${SITE_URL}/cs/city/${city.slug}`,
    lastModified: today,
    changeFrequency: "daily",
    priority: 0.75,
  }));

  const roCountryPages: MetadataRoute.Sitemap = RO_COUNTRIES.map((country) => ({
    url: `${SITE_URL}/ro/country/${country.slug}`,
    changeFrequency: "daily",
    priority: 0.65,
  }));

  const roCountrySunPages: MetadataRoute.Sitemap = RO_COUNTRIES.flatMap((country) =>
    ["sunrise", "sunrise-tomorrow", "sunset", "sunset-tomorrow"].map((sunPage) => ({
      url: `${SITE_URL}/ro/country/${country.slug}/${sunPage}`,
      changeFrequency: "daily" as const,
      priority: 0.62,
    }))
  );

  const oblastPages: MetadataRoute.Sitemap = OBLAST_ROUTE_MAP.map((route) => ({
    url: `${SITE_URL}/oblast/${route.slugUk}`,
    lastModified: today,
    changeFrequency: "daily",
    priority: 0.75,
  }));

  const ruOblastPages: MetadataRoute.Sitemap = OBLAST_ROUTE_MAP.map((route) => ({
    url: `${SITE_URL}/ru/oblast/${route.slugRu}`,
    lastModified: today,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  const countryRegionPages: MetadataRoute.Sitemap = COUNTRY_REGION_ROUTES.map((region) => ({
    url: `${SITE_URL}${getCountryRegionPath(region)}`,
    lastModified: today,
    changeFrequency: "daily",
    priority: 0.72,
  }));

  const moonMonthRoutes = getMoonMonthRoutes2026();
  const moonCalendarPages: MetadataRoute.Sitemap = moonMonthRoutes.map((route) => ({
    url: `${SITE_URL}${route.hrefUk}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const ruMoonCalendarPages: MetadataRoute.Sitemap = moonMonthRoutes.map((route) => ({
    url: `${SITE_URL}${route.hrefRu}`,
    changeFrequency: "weekly",
    priority: 0.65,
  }));

  const plMoonCalendarPages: MetadataRoute.Sitemap = moonMonthRoutes.map((route) => ({
    url: `${SITE_URL}${route.hrefPl}`,
    changeFrequency: "weekly",
    priority: 0.65,
  }));

  const roMoonCalendarPages: MetadataRoute.Sitemap = moonMonthRoutes.map((route) => ({
    url: `${SITE_URL}${route.hrefRo}`,
    changeFrequency: "weekly",
    priority: 0.65,
  }));

  const huMoonCalendarPages: MetadataRoute.Sitemap = moonMonthRoutes.map((route) => ({
    url: `${SITE_URL}${route.hrefHu}`,
    changeFrequency: "weekly",
    priority: 0.65,
  }));

  const bgMoonCalendarPages: MetadataRoute.Sitemap = moonMonthRoutes.map((route) => ({
    url: `${SITE_URL}${route.hrefBg}`,
    changeFrequency: "weekly",
    priority: 0.65,
  }));

  const csMoonCalendarPages: MetadataRoute.Sitemap = moonMonthRoutes.map((route) => ({
    url: `${SITE_URL}${route.hrefCs}`,
    changeFrequency: "weekly",
    priority: 0.65,
  }));

  const enMoonCalendarPages: MetadataRoute.Sitemap = moonMonthRoutes.map((route) => ({
    url: `${SITE_URL}${route.hrefEn}`,
    changeFrequency: "weekly",
    priority: 0.65,
  }));

  const newsPages = await getLatestNews(1000, "uk")
    .then((items) =>
      items.map((item) => ({
        url: `${SITE_URL}/news/${item.slug || item.id}`,
        lastModified: item.published_at,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }))
    )
    .catch(() => []);

  const ruNewsPages = await getLatestNews(1000, "ru")
    .then((items) =>
      items.map((item) => ({
        url: `${SITE_URL}/ru/news/${item.slug || item.id}`,
        lastModified: item.published_at,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }))
    )
    .catch(() => []);

  const plNewsPages = await getLatestNews(1000, "pl")
    .then((items) =>
      items.map((item) => ({
        url: `${SITE_URL}/pl/news/${item.slug || item.id}`,
        lastModified: item.published_at,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }))
    )
    .catch(() => []);

  const roNewsPages = await getLatestNews(1000, "ro")
    .then((items) =>
      items.map((item) => ({
        url: `${SITE_URL}/ro/news/${item.slug || item.id}`,
        lastModified: item.published_at,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }))
    )
    .catch(() => []);

  const huNewsPages = await getLatestNews(1000, "hu")
    .then((items) =>
      items.map((item) => ({
        url: `${SITE_URL}/hu/news/${item.slug || item.id}`,
        lastModified: item.published_at,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }))
    )
    .catch(() => []);

  const bgNewsPages = await getLatestNews(1000, "bg")
    .then((items) =>
      items.map((item) => ({
        url: `${SITE_URL}/bg/news/${item.slug || item.id}`,
        lastModified: item.published_at,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }))
    )
    .catch(() => []);

  const csNewsPages = await getLatestNews(1000, "cs")
    .then((items) =>
      items.map((item) => ({
        url: `${SITE_URL}/cs/news/${item.slug || item.id}`,
        lastModified: item.published_at,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }))
    )
    .catch(() => []);

  const enNewsPages = await getLatestNews(1000, "en")
    .then((items) =>
      items.map((item) => ({
        url: `${SITE_URL}/en/news/${item.slug || item.id}`,
        lastModified: item.published_at,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }))
    )
    .catch(() => []);

  // Daily storm pages: index, "tomorrow", the last 14 days and the next 26 days.
  const dailyToday = utcToday();
  const dailyDates: string[] = [];
  for (let i = -14; i <= DAILY_STORMS_MAX_DAYS_AHEAD; i++) {
    const d = addDays(dailyToday, i);
    if (isPublishedDate(d)) dailyDates.push(d);
  }
  const dailyStormPages: MetadataRoute.Sitemap = (["uk", "ru"] as const).flatMap((loc) => [
    { url: `${SITE_URL}${dailyIndexPath(loc)}`, lastModified: today, changeFrequency: "daily" as const, priority: loc === "uk" ? 0.85 : 0.8 },
    { url: `${SITE_URL}${dailyPath("zavtra", loc)}`, lastModified: today, changeFrequency: "daily" as const, priority: loc === "uk" ? 0.85 : 0.8 },
    ...dailyDates.map((d) => ({
      url: `${SITE_URL}${dailyPath(d, loc)}`,
      lastModified: today,
      changeFrequency: "daily" as const,
      priority: Math.abs(diffDays(d, dailyToday)) <= 3 ? 0.8 : 0.6,
    })),
  ]);

  return [
    ...staticPages,
    ...dailyStormPages,
    ...ruStaticPages,
    ...plStaticPages,
    ...roStaticPages,
    ...huStaticPages,
    ...bgStaticPages,
    ...csStaticPages,
    ...enStaticPages,
    ...feelingPages,
    ...cityPages,
    ...ruCityPages,
    ...plCityPages,
    ...roCityPages,
    ...huCityPages,
    ...bgCityPages,
    ...csCityPages,
    ...roCountryPages,
    ...roCountrySunPages,
    ...oblastPages,
    ...ruOblastPages,
    ...countryRegionPages,
    ...moonCalendarPages,
    ...ruMoonCalendarPages,
    ...plMoonCalendarPages,
    ...roMoonCalendarPages,
    ...huMoonCalendarPages,
    ...bgMoonCalendarPages,
    ...csMoonCalendarPages,
    ...enMoonCalendarPages,
    ...newsPages,
    ...ruNewsPages,
    ...plNewsPages,
    ...roNewsPages,
    ...huNewsPages,
    ...bgNewsPages,
    ...csNewsPages,
    ...enNewsPages,
  ];
}
