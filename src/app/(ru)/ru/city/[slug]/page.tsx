import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import CityPageClient from "@/legacy-pages/CityPage";
import { ALL_UK_CITIES, getCityBySlug } from "@/data/cities";
import { getCityByRuSlug, getLocalizedCity, getRuCitySlug } from "@/data/cities-ru";
import { getCityWeatherCache } from "@/lib/city-weather-cache";
import { getCitySunTimesCache } from "@/lib/city-sun-times-cache";
import { buildCityWeatherCacheKey } from "@/lib/city-weather";
import { buildCitySunTimesCacheKey, getDateInTimeZone } from "@/lib/city-sun-times";
import { getHomePageWeatherData } from "@/lib/space-weather-cache";
import { ruGeoContext } from "@/lib/city-geo";
import { absoluteUrl } from "@/lib/site";
import { ruPreposition } from "@/lib/city-declension";
import { isOblastCenterSlug } from "@/lib/city-seo";
import { getLiveKpSummary, joinDescription, liveKpSentence, shouldDateCityTitle, todayLabel } from "@/lib/live-seo";

type Params = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return ALL_UK_CITIES.map((city) => ({ slug: getRuCitySlug(city) }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const city = getCityByRuSlug(slug, ALL_UK_CITIES);

  if (!city) {
    return {
      title: "Город не найден",
    };
  }

  const localizedCity = getLocalizedCity(city, "ru");
  const geo = ruGeoContext(city.slug);
  const prep = ruPreposition(localizedCity.nameGenitive);
  const dated = shouldDateCityTitle(city.slug, isOblastCenterSlug(city.slug));
  // Short title (fits ~60 chars in the SERP); region moves to the description.
  const ogTitle = dated
    ? `Магнитные бури ${prep} ${localizedCity.nameGenitive} сегодня, ${todayLabel("ru")} — прогноз Kp`
    : `Магнитные бури ${prep} ${localizedCity.nameGenitive} сегодня — прогноз Kp на 3 дня`;
  const live = liveKpSentence(await getLiveKpSummary(), "ru");
  const ogDescription = joinDescription(
    live,
    `${localizedCity.name} (${geo}) — прогноз магнитных бурь на 3 и 27 дней, погода, давление, восход и закат солнца.`,
  );

  return {
    title: {
      absolute: `${ogTitle} | Магнитка`,
    },
    description: ogDescription,
    alternates: {
      canonical: `/ru/city/${getRuCitySlug(city)}`,
      languages: {
        uk: `/city/${city.slug}`,
        ru: `/ru/city/${getRuCitySlug(city)}`,
        "x-default": `/city/${city.slug}`,
      },
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: absoluteUrl(`/ru/city/${getRuCitySlug(city)}`),
      locale: "ru_RU",
      type: "website",
    },
    twitter: {
      title: ogTitle,
      description: ogDescription,
    },
  };
}

export const revalidate = 3600;

export default async function RussianCityPage({ params }: Params) {
  const { slug } = await params;
  const city = getCityByRuSlug(slug, ALL_UK_CITIES);

  if (!city) {
    const fallbackCity = getCityBySlug(slug);

    if (fallbackCity) {
      const canonicalRuSlug = getRuCitySlug(fallbackCity);

      if (canonicalRuSlug !== slug) {
        permanentRedirect(`/ru/city/${canonicalRuSlug}`);
      }
    }

    notFound();
  }

  const date = getDateInTimeZone(city.timezone);
  const [weatherCache, sunTimesCache, { kpData, scales, forecast3Day }] = await Promise.all([
    getCityWeatherCache(buildCityWeatherCacheKey(city.lat, city.lon, city.timezone)),
    getCitySunTimesCache(buildCitySunTimesCacheKey(city.lat, city.lon, city.timezone, date)),
    getHomePageWeatherData(),
  ]);

  return (
    <CityPageClient
      slug={city.slug}
      locale="ru"
      initialWeather={weatherCache?.payload ?? null}
      initialSunTimes={sunTimesCache}
      initialKp={kpData}
      initialScales={scales}
      initialForecast3={forecast3Day}
    />
  );
}
