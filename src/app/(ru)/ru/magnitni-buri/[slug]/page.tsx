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
  return dayPageMetadata(await loadDayPage(slug, "ru"), "ru", slug);
}

export default async function DailyStormRUPage({ params }: Params) {
  const { slug } = await params;
  const data = await loadDayPage(slug, "ru");
  if (!data) notFound();
  return <DailyStormPage locale="ru" day={data.day} week={data.week} text={data.text} canonicalPath={data.canonicalPath} />;
}
