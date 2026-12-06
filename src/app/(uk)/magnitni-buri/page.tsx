import type { Metadata } from "next";
import { DailyStormIndex } from "@/components/next/daily-storm-index";
import { indexPageMetadata, loadIndexPage } from "@/lib/daily-storms-page";

export const revalidate = 1800;

export async function generateMetadata(): Promise<Metadata> {
  const { upcoming } = await loadIndexPage();
  return indexPageMetadata(upcoming, "uk");
}

export default async function DailyStormIndexUKPage() {
  const { upcoming, past } = await loadIndexPage();
  return <DailyStormIndex locale="uk" upcoming={upcoming} past={past} />;
}
