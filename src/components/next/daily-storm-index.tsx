import Link from "next/link";
import { CalendarDays, History, Zap } from "lucide-react";
import { kpColorClass } from "@/components/next/daily-storm-page";
import {
  dailyPath,
  dateLabel,
  formatKp,
  levelInfo,
  weekdayLabel,
  type DailyLocale,
  type DayStorm,
} from "@/lib/daily-storms";
import { absoluteUrl } from "@/lib/site";

const T = {
  uk: {
    home: "Головна",
    h1: "Магнітні бурі на тиждень",
    intro:
      "Прогноз магнітних бур по днях за даними NOAA. Відкрийте день, щоб побачити Kp-індекс по годинах за київським часом, пік активності та поради метеочутливим людям.",
    week: "Найближчі 7 днів",
    later: "Довгостроковий прогноз до 27 днів",
    past: "Архів за останні 30 днів",
    nextStorm: "Найближча магнітна буря",
    noStorm: "У найближчі 27 днів магнітних бур не прогнозують.",
    today: "сьогодні",
    tomorrow: "завтра",
  },
  ru: {
    home: "Главная",
    h1: "Магнитные бури на неделю",
    intro:
      "Прогноз магнитных бурь по дням по данным NOAA. Откройте день, чтобы увидеть Kp-индекс по часам по киевскому времени, пик активности и советы метеочувствительным людям.",
    week: "Ближайшие 7 дней",
    later: "Долгосрочный прогноз до 27 дней",
    past: "Архив за последние 30 дней",
    nextStorm: "Ближайшая магнитная буря",
    noStorm: "В ближайшие 27 дней магнитных бурь не прогнозируют.",
    today: "сегодня",
    tomorrow: "завтра",
  },
} as const;

type Props = {
  locale: DailyLocale;
  upcoming: DayStorm[]; // today .. +26
  past: DayStorm[]; // -30 .. -1, oldest first
};

function DayCard({ d, locale, badge }: { d: DayStorm; locale: DailyLocale; badge?: string }) {
  const info = d.maxKp !== null ? levelInfo(d.maxKp, locale) : null;
  return (
    <Link
      href={dailyPath(d.date, locale)}
      className="rounded-xl border border-border/40 bg-background/40 px-4 py-3 transition-colors hover:border-primary/40"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{weekdayLabel(d.date, locale)}</p>
        {badge && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-primary">{badge}</span>}
      </div>
      <p className="mt-1 font-display text-lg font-bold text-foreground">{dateLabel(d.date, locale, false)}</p>
      <div className="mt-2 flex items-center gap-2">
        {d.maxKp !== null && <span className={`h-2.5 w-2.5 rounded-full ${kpColorClass(d.maxKp)}`} aria-hidden="true" />}
        <span className="text-sm text-muted-foreground">{info && d.maxKp !== null ? `Kp ${formatKp(d.maxKp, locale)} · ${info.label}` : "—"}</span>
      </div>
    </Link>
  );
}

export function DailyStormIndex({ locale, upcoming, past }: Props) {
  const t = T[locale];
  const homeHref = locale === "ru" ? "/ru" : "/";
  const week = upcoming.slice(0, 7);
  const later = upcoming.slice(7);
  const nextStorm = upcoming.find((d) => d.maxKp !== null && levelInfo(d.maxKp, locale).g > 0);
  const indexPath = `${locale === "ru" ? "/ru" : ""}/magnitni-buri`;

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t.home, item: absoluteUrl(homeHref) },
      { "@type": "ListItem", position: 2, name: t.h1, item: absoluteUrl(indexPath) },
    ],
  };

  return (
    <main className="official-page-main">
      <div className="official-page-shell space-y-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
        <header className="official-page-header space-y-3">
          <nav className="official-page-breadcrumb text-sm" aria-label="Breadcrumb">
            <Link href={homeHref} className="transition-colors hover:text-foreground">{t.home}</Link>
            <span>/</span>
            <span className="text-foreground">{t.h1}</span>
          </nav>
          <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">{t.h1}</h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">{t.intro}</p>
        </header>

        <section className="rounded-2xl border border-primary/15 bg-card p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <Zap className="h-4 w-4 text-primary" />
            {t.nextStorm}
          </div>
          {nextStorm && nextStorm.maxKp !== null ? (
            <Link href={dailyPath(nextStorm.date, locale)} className="mt-2 block font-display text-2xl font-bold text-foreground transition-colors hover:text-primary">
              {dateLabel(nextStorm.date, locale)} — {levelInfo(nextStorm.maxKp, locale).label}
            </Link>
          ) : (
            <p className="mt-2 text-base text-foreground">{t.noStorm}</p>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <CalendarDays className="h-4 w-4 text-primary" /> {t.week}
          </h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {week.map((d, i) => (
              <DayCard key={d.date} d={d} locale={locale} badge={i === 0 ? t.today : i === 1 ? t.tomorrow : undefined} />
            ))}
          </div>
        </section>

        {later.length > 0 && (
          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
              <CalendarDays className="h-4 w-4 text-primary" /> {t.later}
            </h2>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {later.map((d) => (
                <DayCard key={d.date} d={d} locale={locale} />
              ))}
            </div>
          </section>
        )}

        {past.length > 0 && (
          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
              <History className="h-4 w-4 text-primary" /> {t.past}
            </h2>
            <div className="flex flex-wrap gap-2 text-sm">
              {[...past].reverse().map((d) => (
                <Link
                  key={d.date}
                  href={dailyPath(d.date, locale)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border/40 bg-background/40 px-3 py-1.5 text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {d.maxKp !== null && <span className={`h-2 w-2 rounded-full ${kpColorClass(d.maxKp)}`} aria-hidden="true" />}
                  {dateLabel(d.date, locale, false)}
                </Link>
              ))}
            </div>
          </section>
        )}

        <p className="text-xs text-muted-foreground/70">NOAA Space Weather Prediction Center · GFZ German Research Centre for Geosciences (CC BY 4.0)</p>
      </div>
    </main>
  );
}
