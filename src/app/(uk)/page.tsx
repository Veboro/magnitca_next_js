import type { Metadata } from "next";
import { resolveLocalizedMetadata } from "@/lib/seo";
import IndexPage from "@/legacy-pages/Index";
import uk from "@/i18n/locales/uk";
import { getHomePageWeatherData } from "@/lib/space-weather-cache";
import { getLiveKpSummary, joinDescription, liveKpSentence, todayLabel } from "@/lib/live-seo";

export const revalidate = 1800;

export async function generateMetadata(): Promise<Metadata> {
  const base = await resolveLocalizedMetadata("home", "/", "uk");
  const title = `Магнітні бурі сьогодні, ${todayLabel("uk")} — Kp-індекс і прогноз на 3 дні | Магнітка`;
  const description = joinDescription(liveKpSentence(await getLiveKpSummary(), "uk"), "Моніторинг магнітних бур в реальному часі за даними NOAA, прогноз на 3 і 27 днів, вплив на самопочуття.");
  return {
    ...base,
    title: { absolute: title },
    description,
    openGraph: { ...base.openGraph, title, description },
    twitter: { ...base.twitter, title, description },
  };
}

export default async function HomePage() {
  const { kpData, windData, magData, scales, forecast3Day } = await getHomePageWeatherData();
  return (
    <IndexPage
      locale="uk"
      messages={uk}
      initialKp={kpData}
      initialWind={windData}
      initialMag={magData}
      initialScales={scales}
      initialForecast3={forecast3Day}
    />
  );
}
