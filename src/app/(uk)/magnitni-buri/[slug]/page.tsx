import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DailyStormPage } from "@/components/next/daily-storm-page";
import { dailyStaticParams, dayPageMetadata, loadDayPage } from "@/lib/daily-storms-page";

export const revalidate = 1800;
export const dynamicParams = true;

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return dailyStaticParams();
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  return dayPageMetadata(await loadDayPage(slug, "uk"), "uk", slug);
}

export default async function DailyStormUKPage({ params }: Params) {
  const { slug } = await params;
  const data = await loadDayPage(slug, "uk");
  if (!data) notFound();
  return <DailyStormPage locale="uk" day={data.day} week={data.week} text={data.text} canonicalPath={data.canonicalPath} />;
}
