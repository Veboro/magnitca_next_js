import { CITY_LOCAL_TEXTS_UK } from "@/data/city-local-texts-uk";
import { CITY_LOCAL_TEXTS_RU } from "@/data/city-local-texts-ru";

export type CityLocalText = {
  paragraphs: string[];
  faq: { question: string; answer: string }[];
};

export function getCityLocalText(slug: string | undefined, locale: string): CityLocalText | null {
  if (!slug) return null;
  if (locale === "uk") return CITY_LOCAL_TEXTS_UK[slug] ?? null;
  if (locale === "ru") return CITY_LOCAL_TEXTS_RU[slug] ?? null;
  return null;
}

const KYIV_LON = 30.5234;

// Sun-time shift relative to Kyiv caused purely by longitude (4 min per degree):
// every Ukrainian city lives on Kyiv time, so eastern cities see sunrise earlier
// and western ones later. Returns "" for cities within a few minutes of Kyiv.
export function sunShiftSentence(lon: number, locale: "uk" | "ru", cityIsKyiv = false): string {
  if (cityIsKyiv || !Number.isFinite(lon)) return "";
  const minutes = Math.round((lon - KYIV_LON) * 4);
  const abs = Math.abs(minutes);
  if (abs < 4) {
    return locale === "uk"
      ? "Сонце тут сходить і заходить майже одночасно з Києвом."
      : "Солнце здесь встаёт и садится почти одновременно с Киевом.";
  }
  if (locale === "uk") {
    return `Через різницю в довготі сонце тут сходить і заходить у середньому на ${abs} хв ${minutes > 0 ? "раніше" : "пізніше"}, ніж у Києві.`;
  }
  return `Из-за разницы в долготе солнце здесь встаёт и садится в среднем на ${abs} мин ${minutes > 0 ? "раньше" : "позже"}, чем в Киеве.`;
}
