import type { Metadata } from "next";
import CityKyivPage from "@/legacy-pages/CityKyiv";
import { getRuCitySlug } from "@/data/cities-ru";
import { getLiveKpSummary, joinDescription, liveKpSentence, todayLabel } from "@/lib/live-seo";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const live = liveKpSentence(await getLiveKpSummary(), "uk");
  return {
    title: { absolute: `Магнітні бурі в Києві сьогодні, ${todayLabel("uk")} — прогноз Kp | Магнітка` },
    description: joinDescription(
      live,
      "Київ — прогноз магнітних бур на 3 і 27 днів, погода, тиск, якість повітря, схід і захід сонця.",
    ),
    alternates: {
      canonical: "/city/kyiv",
      languages: {
        uk: "/city/kyiv",
        ru: `/ru/city/${getRuCitySlug("kyiv")}`,
        "x-default": "/city/kyiv",
      },
    },
  };
}

export default function KyivPage() {
  return <CityKyivPage locale="uk" />;
}
