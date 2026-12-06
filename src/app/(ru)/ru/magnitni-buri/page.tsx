import type { Metadata } from "next";
import { DailyStormIndex } from "@/components/next/daily-storm-index";
import { indexPageMetadata, loadIndexPage } from "@/lib/daily-storms-page";

export const revalidate = 1800;

export async function generateMetadata(): Promise<Metadata> {
  const { upcoming } = await loadIndexPage();
  return indexPageMetadata(upcoming, "ru");
}

export default async function DailyStormIndexRUPage() {
  const { upcoming, past } = await loadIndexPage();
  return <DailyStormIndex locale="ru" upcoming={upcoming} past={past} />;
}
