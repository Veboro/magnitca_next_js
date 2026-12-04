import type { Metadata } from "next";
import CityKyivPage from "@/legacy-pages/CityKyiv";
import { getLiveKpSummary, joinDescription, liveKpSentence, todayLabel } from "@/lib/live-seo";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const live = liveKpSentence(await getLiveKpSummary(), "ru");
  return {
    title: { absolute: `Магнитные бури в Киеве сегодня, ${todayLabel("ru")} — прогноз Kp | Магнитка` },
    description: joinDescription(
      live,
      "Киев — прогноз магнитных бурь на 3 и 27 дней, погода, давление, качество воздуха, восход и закат солнца.",
    ),
    alternates: {
      canonical: "/ru/city/kiev",
      languages: {
        uk: "/city/kyiv",
        ru: "/ru/city/kiev",
        "x-default": "/city/kyiv",
      },
    },
  };
}

export default function RussianKyivPage() {
  return <CityKyivPage locale="ru" />;
}
