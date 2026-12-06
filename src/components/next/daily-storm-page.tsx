import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, HelpCircle, Zap } from "lucide-react";
import { MobileAdsenseSlot } from "@/components/next/mobile-adsense-slot";
import {
  addDays,
  dailyIndexPath,
  dailyPath,
  dateLabel,
  formatKp,
  isPublishedDate,
  kyivTime,
  levelInfo,
  weekdayLabel,
  type DailyLocale,
  type DayStorm,
} from "@/lib/daily-storms";
import type { DayPageText } from "@/lib/daily-storms-text";
import { absoluteUrl } from "@/lib/site";

export function kpColorClass(kp: number) {
  if (kp < 2) return "bg-storm-quiet";
  if (kp < 4) return "bg-storm-minor";
  if (kp < 4.66) return "bg-yellow-500";
  if (kp < 5.66) return "bg-orange-500";
  if (kp < 6.66) return "bg-orange-600";
  if (kp < 7.66) return "bg-storm-strong";
  if (kp < 8.66) return "bg-red-700";
  return "bg-storm-severe";
}

const T = {
  uk: {
    home: "Головна",
    index: "Магнітні бурі по днях",
    maxKp: "Максимальний Kp",
    byHours: "Kp-індекс по годинах (київський час)",
    observed: "факт",
    predicted: "прогноз",
    week: "Сусідні дні",
    prev: "Попередній день",
    next: "Наступний день",
    faq: "Часті запитання",
    more: "Дивіться також",
    today: "Магнітні бурі сьогодні",
    tomorrow: "Магнітні бурі завтра",
    calendar: "Календар магнітних бур",
    kp: "Kp-індекс онлайн",
    weekForecast: "Прогноз на тиждень",
    noData: "Даних поки немає",
    sourceNoaa: "Дані: NOAA Space Weather Prediction Center.",
    sourceGfz: "Дані: GFZ German Research Centre for Geosciences (Kp-індекс, ліцензія CC BY 4.0).",
    daily: "Прогноз на добу за 27-денним прогнозом NOAA",
  },
  ru: {
    home: "Главная",
    index: "Магнитные бури по дням",
    maxKp: "Максимальный Kp",
    byHours: "Kp-индекс по часам (киевское время)",
    observed: "факт",
    predicted: "прогноз",
    week: "Соседние дни",
    prev: "Предыдущий день",
    next: "Следующий день",
    faq: "Частые вопросы",
    more: "Смотрите также",
    today: "Магнитные бури сегодня",
    tomorrow: "Магнитные бури завтра",
    calendar: "Календарь магнитных бурь",
    kp: "Kp-индекс онлайн",
    weekForecast: "Прогноз на неделю",
    noData: "Данных пока нет",
    sourceNoaa: "Данные: NOAA Space Weather Prediction Center.",
    sourceGfz: "Данные: GFZ German Research Centre for Geosciences (Kp-индекс, лицензия CC BY 4.0).",
    daily: "Прогноз на сутки по 27-дневному прогнозу NOAA",
  },
} as const;

type Props = {
  locale: DailyLocale;
  day: DayStorm;
  week: DayStorm[];
  text: DayPageText;
  canonicalPath: string;
};

export function DailyStormPage({ locale, day, week, text, canonicalPath }: Props) {
  const t = T[locale];
  const homeHref = locale === "ru" ? "/ru" : "/";
  const info = day.maxKp !== null ? levelInfo(day.maxKp, locale) : null;
  const prevDate = addDays(day.date, -1);
  const nextDate = addDays(day.date, 1);
  const showPrev = isPublishedDate(prevDate);
  const showNext = isPublishedDate(nextDate);
  const maxBar = 9;

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: text.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t.home, item: absoluteUrl(homeHref) },
      { "@type": "ListItem", position: 2, name: t.index, item: absoluteUrl(dailyIndexPath(locale)) },
      { "@type": "ListItem", position: 3, name: text.h1, item: absoluteUrl(canonicalPath) },
    ],
  };

  return (
    <main className="official-page-main">
      <div className="official-page-shell space-y-6">
        {text.faq.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

        <header className="official-page-header space-y-3">
          <nav className="official-page-breadcrumb text-sm" aria-label="Breadcrumb">
            <Link href={homeHref} className="transition-colors hover:text-foreground">{t.home}</Link>
            <span>/</span>
            <Link href={dailyIndexPath(locale)} className="transition-colors hover:text-foreground">{t.index}</Link>
            <span>/</span>
            <span className="text-foreground">{dateLabel(day.date, locale)}</span>
          </nav>
          <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">{text.h1}</h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">{text.lead}</p>
        </header>

        <section className="rounded-2xl border border-primary/15 bg-card p-5 shadow-[0_0_24px_rgba(34,211,238,0.05)] sm:p-6">
          <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                <Zap className="h-4 w-4 text-primary" />
                {weekdayLabel(day.date, locale)}, {dateLabel(day.date, locale)}
              </div>
              <p className="font-display text-2xl font-bold text-foreground sm:text-3xl">{info ? info.label : t.noData}</p>
              {!day.slots.length && day.maxKp !== null && <p className="text-sm text-muted-foreground">{t.daily}</p>}
            </div>
            {day.maxKp !== null && (
              <div className="flex items-center gap-3 rounded-xl border border-border/40 bg-background/40 px-4 py-3">
                <span className={`h-10 w-2 rounded-full ${kpColorClass(day.maxKp)}`} aria-hidden="true" />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t.maxKp}</p>
                  <p className="font-display text-3xl font-bold text-foreground">{formatKp(day.maxKp, locale)}</p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/30 pt-4 text-sm">
            {showPrev ? (
              <Link href={dailyPath(prevDate, locale)} className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-primary">
                <ChevronLeft className="h-4 w-4" /> {dateLabel(prevDate, locale, false)}
              </Link>
            ) : <span />}
            {showNext ? (
              <Link href={dailyPath(nextDate, locale)} className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-primary">
                {dateLabel(nextDate, locale, false)} <ChevronRight className="h-4 w-4" />
              </Link>
            ) : <span />}
          </div>
        </section>

        {day.slots.length > 0 && (
          <section className="rounded-2xl border border-primary/15 bg-card p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{t.byHours}</h2>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {day.slots.map((slot) => (
                <div key={slot.timeUtc} className="flex flex-col items-center gap-1 rounded-xl border border-border/40 bg-background/40 px-1 py-3">
                  <span className="font-mono text-sm font-bold text-foreground">{formatKp(slot.kp, locale)}</span>
                  <div className="flex h-16 w-3 items-end overflow-hidden rounded-full bg-muted/40">
                    <div className={`w-full rounded-full ${kpColorClass(slot.kp)}`} style={{ height: `${Math.max(6, (slot.kp / maxBar) * 100)}%` }} />
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">{kyivTime(slot.timeUtc)}</span>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70">
                    {slot.status === "observed" ? t.observed : t.predicted}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        <MobileAdsenseSlot />

        {text.paragraphs.length > 0 && (
          <section className="space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {text.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </section>
        )}

        <section className="rounded-2xl border border-primary/15 bg-card p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-primary" />
            <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{t.week}</h2>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {week.map((d) => {
              const current = d.date === day.date;
              const dInfo = d.maxKp !== null ? levelInfo(d.maxKp, locale) : null;
              return (
                <Link
                  key={d.date}
                  href={dailyPath(d.date, locale)}
                  aria-current={current ? "page" : undefined}
                  className={`rounded-xl border px-3 py-3 transition-colors hover:border-primary/40 ${current ? "border-primary/50 bg-primary/5" : "border-border/40 bg-background/40"}`}
                >
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{weekdayLabel(d.date, locale)}</p>
                  <p className="font-medium text-foreground">{dateLabel(d.date, locale, false)}</p>
                  <div className="mt-2 flex items-center gap-2">
                    {d.maxKp !== null && <span className={`h-2.5 w-2.5 rounded-full ${kpColorClass(d.maxKp)}`} aria-hidden="true" />}
                    <span className="text-xs text-muted-foreground">
                      {d.maxKp !== null && dInfo ? `Kp ${formatKp(d.maxKp, locale)} · ${dInfo.short}` : "—"}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {text.faq.length > 0 && (
          <section className="rounded-2xl border border-border/50 bg-card p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-primary" />
              <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{t.faq}</h2>
            </div>
            <div className="space-y-4">
              {text.faq.map((item, index) => (
                <details key={index} className="group border-b border-border/20 pb-3 last:border-0">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-foreground transition-colors hover:text-primary">
                    {item.question}
                    <span className="text-muted-foreground transition-transform group-open:rotate-180">▾</span>
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-3">
          <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{t.more}</h2>
          <div className="flex flex-wrap gap-2 text-sm">
            {[
              { href: homeHref, label: t.today },
              { href: dailyPath("zavtra", locale), label: t.tomorrow },
              { href: dailyIndexPath(locale), label: t.weekForecast },
              { href: locale === "ru" ? "/ru/calendar" : "/calendar", label: t.calendar },
              { href: locale === "ru" ? "/ru/kp-index" : "/kp-index", label: t.kp },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="rounded-full border border-border/40 bg-background/40 px-3 py-1.5 text-foreground transition-colors hover:border-primary/40 hover:text-primary">
                {l.label}
              </Link>
            ))}
          </div>
          <p className="text-xs text-muted-foreground/70">
            {day.source === "gfz" ? t.sourceGfz : t.sourceNoaa}
          </p>
        </section>
      </div>
    </main>
  );
}
