import type { Metadata } from "next";
import IndexPage from "@/legacy-pages/Index";
import { resolveLocalizedMetadata } from "@/lib/seo";
import ru from "@/i18n/locales/ru";
import { getHomePageWeatherData } from "@/lib/space-weather-cache";
import { getLiveKpSummary, joinDescription, liveKpSentence, todayLabel } from "@/lib/live-seo";

export const revalidate = 1800;

export async function generateMetadata(): Promise<Metadata> {
  const base = await resolveLocalizedMetadata("home", "/", "ru");
  const title = `Магнитные бури сегодня, ${todayLabel("ru")} — Kp-индекс и прогноз на 3 дня | Магнитка`;
  const description = joinDescription(liveKpSentence(await getLiveKpSummary(), "ru"), "Мониторинг магнитных бурь в реальном времени по данным NOAA, прогноз на 3 и 27 дней, влияние на самочувствие.");
  return {
    ...base,
    title: { absolute: title },
    description,
    openGraph: { ...base.openGraph, title, description },
    twitter: { ...base.twitter, title, description },
  };
}

export default async function RussianHomePage() {
  const { kpData, windData, magData, scales, forecast3Day } = await getHomePageWeatherData();
  return (
    <IndexPage
      locale="ru"
      messages={ru}
      initialKp={kpData}
      initialWind={windData}
      initialMag={magData}
      initialScales={scales}
      initialForecast3={forecast3Day}
    />
  );
}
