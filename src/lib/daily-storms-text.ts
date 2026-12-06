import {
  dateLabel,
  formatKp,
  gLevelOf,
  kyivTime,
  levelInfo,
  weekdayLabel,
  type DailyLocale,
  type DayStorm,
  type KpSlot,
} from "@/lib/daily-storms";

// Builds the title, description, body text and FAQ for a per-day storm page
// from the actual numbers, so every date reads differently and states facts
// (peak time, storm window, change vs neighbouring days) instead of a template.

export type DayPageText = {
  title: string;
  h1: string;
  description: string;
  lead: string;
  paragraphs: string[];
  faq: { question: string; answer: string }[];
};

type Ctx = {
  day: DayStorm;
  prev: DayStorm | null;
  next: DayStorm | null;
  locale: DailyLocale;
  isTomorrowPage?: boolean;
};

const STORM_KP = 4.66; // NOAA counts Kp 5- (4.67) as G1

function peakSlot(slots: KpSlot[]) {
  return slots.reduce<KpSlot | null>((best, s) => (!best || s.kp > best.kp ? s : best), null);
}

// Contiguous windows of storm-level slots, as "20:00–02:00" in Kyiv time.
function stormWindows(slots: KpSlot[]) {
  const windows: string[] = [];
  let start: KpSlot | null = null;
  let last: KpSlot | null = null;
  for (const s of slots) {
    if (s.kp >= STORM_KP) {
      if (!start) start = s;
      last = s;
    } else if (start && last) {
      windows.push(`${kyivTime(start.timeUtc)}–${kyivTime(new Date(Date.parse(last.timeUtc) + 3 * 3600_000).toISOString())}`);
      start = null;
      last = null;
    }
  }
  if (start && last) {
    windows.push(`${kyivTime(start.timeUtc)}–${kyivTime(new Date(Date.parse(last.timeUtc) + 3 * 3600_000).toISOString())}`);
  }
  return windows;
}

function trend(day: DayStorm, other: DayStorm | null): "up" | "down" | "same" | null {
  if (!other || day.maxKp === null || other.maxKp === null) return null;
  const diff = day.maxKp - other.maxKp;
  if (diff >= 1) return "up";
  if (diff <= -1) return "down";
  return "same";
}

function advice(g: number, kp: number, locale: DailyLocale) {
  if (locale === "uk") {
    if (g >= 3) return "У такі дні метеочутливим людям варто зменшити фізичні й емоційні навантаження, більше відпочивати, пити достатньо води та стежити за тиском, якщо є проблеми із серцем і судинами.";
    if (g >= 1) return "Метеочутливі люди можуть відчути втому, головний біль або гірший сон. Допомагає звичайний режим дня, прогулянки та менше кави й важкої їжі ввечері.";
    if (kp >= 4) return "Збурене поле зазвичай майже не відчувається, хоча найчутливіші люди можуть помітити легку втому чи сонливість.";
    return "Для самопочуття такий фон нейтральний, тож магнітні бурі цього дня можна не враховувати під час планування.";
  }
  if (g >= 3) return "В такие дни метеочувствительным людям стоит снизить физические и эмоциональные нагрузки, больше отдыхать, пить достаточно воды и следить за давлением, если есть проблемы с сердцем и сосудами.";
  if (g >= 1) return "Метеочувствительные люди могут почувствовать усталость, головную боль или ухудшение сна. Помогает обычный режим дня, прогулки и меньше кофе и тяжёлой еды вечером.";
  if (kp >= 4) return "Возмущённое поле обычно почти не ощущается, хотя самые чувствительные люди могут заметить лёгкую усталость или сонливость.";
  return "Для самочувствия такой фон нейтральный, так что магнитные бури в этот день можно не учитывать при планировании.";
}

function auroraNote(kp: number, locale: DailyLocale) {
  if (kp < 6.67) return "";
  if (locale === "uk") {
    return kp >= 8
      ? "Бурі такої сили дають реальний шанс побачити полярне сяйво в більшості областей України. Дивитися варто на північний горизонт, подалі від міських вогнів."
      : "При такому Kp полярне сяйво можна спробувати побачити на півночі України, у Чернігівській, Сумській, Волинській чи Рівненській областях, якщо небо буде чистим.";
  }
  return kp >= 8
    ? "Бури такой силы дают реальный шанс увидеть полярное сияние в большинстве областей Украины. Смотреть стоит на северный горизонт, подальше от городских огней."
    : "При таком Kp полярное сияние можно попробовать увидеть на севере Украины, в Черниговской, Сумской, Волынской или Ровенской областях, если небо будет чистым.";
}

export function buildDayPageText({ day, prev, next, locale, isTomorrowPage }: Ctx): DayPageText {
  const uk = locale === "uk";
  const dLong = dateLabel(day.date, locale); // "5 грудня 2026"
  const dShort = dateLabel(day.date, locale, false); // "5 грудня"
  const weekday = weekdayLabel(day.date, locale);
  const kp = day.maxKp;
  const info = kp !== null ? levelInfo(kp, locale) : null;
  const peak = peakSlot(day.slots);
  const windows = stormWindows(day.slots);
  const hasSlots = day.slots.length > 0;
  const vsPrev = trend(day, prev);

  // ---- title / h1 ----
  let title: string;
  let h1: string;
  if (isTomorrowPage) {
    title = uk ? `Магнітні бурі завтра, ${dShort} — прогноз Kp по годинах` : `Магнитные бури завтра, ${dShort} — прогноз Kp по часам`;
    h1 = uk ? `Магнітні бурі завтра, ${dShort}` : `Магнитные бури завтра, ${dShort}`;
  } else if (day.kind === "today") {
    title = uk ? `Магнітні бурі сьогодні, ${dLong} — Kp по годинах` : `Магнитные бури сегодня, ${dLong} — Kp по часам`;
    h1 = uk ? `Магнітні бурі ${dLong}` : `Магнитные бури ${dLong}`;
  } else if (day.kind === "past") {
    title = uk ? `Магнітні бурі ${dLong} — якою була геомагнітна обстановка` : `Магнитные бури ${dLong} — какой была геомагнитная обстановка`;
    h1 = uk ? `Магнітні бурі ${dLong}` : `Магнитные бури ${dLong}`;
  } else {
    title = hasSlots
      ? uk ? `Магнітні бурі ${dLong} — прогноз Kp по годинах` : `Магнитные бури ${dLong} — прогноз Kp по часам`
      : uk ? `Магнітні бурі ${dLong} — прогноз геомагнітної активності` : `Магнитные бури ${dLong} — прогноз геомагнитной активности`;
    h1 = uk ? `Магнітні бурі ${dLong}` : `Магнитные бури ${dLong}`;
  }

  // ---- lead (one-line answer) ----
  let lead: string;
  if (kp === null || !info) {
    lead = uk
      ? `Прогнозу на ${dShort} поки немає. Він з'явиться, щойно NOAA опублікує дані для цієї дати.`
      : `Прогноза на ${dShort} пока нет. Он появится, как только NOAA опубликует данные для этой даты.`;
  } else if (day.kind === "past") {
    lead = info.g > 0
      ? uk ? `${dShort} була магнітна буря рівня G${info.g}, максимальний Kp ${formatKp(kp, locale)}.` : `${dShort} была магнитная буря уровня G${info.g}, максимальный Kp ${formatKp(kp, locale)}.`
      : uk ? `${dShort} магнітних бур не було, максимальний Kp ${formatKp(kp, locale)}.` : `${dShort} магнитных бурь не было, максимальный Kp ${formatKp(kp, locale)}.`;
  } else {
    lead = info.g > 0
      ? uk ? `${dShort} очікується магнітна буря рівня G${info.g}, Kp до ${formatKp(kp, locale)}.` : `${dShort} ожидается магнитная буря уровня G${info.g}, Kp до ${formatKp(kp, locale)}.`
      : kp >= 4
        ? uk ? `${dShort} бурі не очікується, але магнітне поле буде збуреним, Kp до ${formatKp(kp, locale)}.` : `${dShort} бури не ожидается, но магнитное поле будет возмущённым, Kp до ${formatKp(kp, locale)}.`
        : uk ? `${dShort} магнітних бур не очікується, Kp до ${formatKp(kp, locale)}.` : `${dShort} магнитных бурь не ожидается, Kp до ${formatKp(kp, locale)}.`;
  }

  // ---- body ----
  const paragraphs: string[] = [];
  if (kp !== null && info) {
    const capWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
    if (hasSlots && peak) {
      const peakTime = kyivTime(peak.timeUtc);
      const calmSlots = day.slots.filter((s) => s.kp < 3).length;
      if (day.kind === "past") {
        paragraphs.push(
          uk
            ? `${capWeekday}, ${dLong}. Найвищий Kp-індекс ${formatKp(peak.kp, locale)} зафіксували в інтервалі, що почався о ${peakTime} за київським часом. ${windows.length ? `Буря тривала в проміжку ${windows.join(" та ")}.` : `Порогу магнітної бурі того дня не досягли.`} Kp нижче 3 трималося в ${calmSlots} з ${day.slots.length} тригодинних інтервалів.`
            : `${capWeekday}, ${dLong}. Самый высокий Kp-индекс ${formatKp(peak.kp, locale)} зафиксировали в интервале, начавшемся в ${peakTime} по киевскому времени. ${windows.length ? `Буря длилась в промежутке ${windows.join(" и ")}.` : `Порога магнитной бури в тот день не достигли.`} Kp ниже 3 держался в ${calmSlots} из ${day.slots.length} трёхчасовых интервалов.`,
        );
      } else {
        paragraphs.push(
          uk
            ? `${capWeekday}, ${dLong}. ${peak.status === "observed" ? `Найвищий Kp-індекс ${formatKp(peak.kp, locale)} уже зафіксували в інтервалі з ${peakTime} за київським часом.` : `За прогнозом NOAA найвищий Kp-індекс ${formatKp(peak.kp, locale)} очікується в інтервалі з ${peakTime} за київським часом.`} ${windows.length ? `Магнітна буря найімовірніша в проміжку ${windows.join(" та ")}.` : `До порогу магнітної бурі активність не дійде.`} ${calmSlots > 0 ? `Kp нижче 3 прогнозують у ${calmSlots} з ${day.slots.length} тригодинних інтервалів.` : `Спокійних інтервалів з Kp нижче 3 цього дня не прогнозують.`}`
            : `${capWeekday}, ${dLong}. ${peak.status === "observed" ? `Самый высокий Kp-индекс ${formatKp(peak.kp, locale)} уже зафиксировали в интервале с ${peakTime} по киевскому времени.` : `По прогнозу NOAA самый высокий Kp-индекс ${formatKp(peak.kp, locale)} ожидается в интервале с ${peakTime} по киевскому времени.`} ${windows.length ? `Магнитная буря наиболее вероятна в промежутке ${windows.join(" и ")}.` : `До порога магнитной бури активность не дойдёт.`} ${calmSlots > 0 ? `Kp ниже 3 прогнозируют в ${calmSlots} из ${day.slots.length} трёхчасовых интервалов.` : `Спокойных интервалов с Kp ниже 3 в этот день не прогнозируют.`}`,
        );
      }
    } else {
      paragraphs.push(
        uk
          ? `${capWeekday}, ${dLong}. Для цієї дати поки є лише 27-денний прогноз NOAA, і за ним максимальний Kp-індекс становитиме близько ${formatKp(kp, locale)} (${info.label.toLowerCase()}). Детальний прогноз по годинах з'явиться приблизно за три дні до дати, і сторінка оновиться автоматично.`
          : `${capWeekday}, ${dLong}. Для этой даты пока есть только 27-дневный прогноз NOAA, и по нему максимальный Kp-индекс составит около ${formatKp(kp, locale)} (${info.label.toLowerCase()}). Подробный прогноз по часам появится примерно за три дня до даты, и страница обновится автоматически.`,
      );
    }

    const trendText =
      vsPrev === "up"
        ? uk ? "Порівняно з попереднім днем геомагнітна активність помітно вища." : "По сравнению с предыдущим днём геомагнитная активность заметно выше."
        : vsPrev === "down"
          ? uk ? "Порівняно з попереднім днем активність помітно нижча." : "По сравнению с предыдущим днём активность заметно ниже."
          : vsPrev === "same"
            ? uk ? "Рівень активності приблизно такий самий, як напередодні." : "Уровень активности примерно такой же, как накануне."
            : "";
    const nextText =
      next && next.maxKp !== null
        ? gLevelOf(next.maxKp) > 0
          ? uk ? `Наступного дня, ${dateLabel(next.date, locale, false)}, прогнозують бурю рівня G${gLevelOf(next.maxKp)}.` : `На следующий день, ${dateLabel(next.date, locale, false)}, прогнозируют бурю уровня G${gLevelOf(next.maxKp)}.`
          : uk ? `Наступного дня, ${dateLabel(next.date, locale, false)}, бур не очікується.` : `На следующий день, ${dateLabel(next.date, locale, false)}, бурь не ожидается.`
        : "";
    const adv = day.kind === "past" ? "" : advice(info.g, kp, locale);
    const second = [trendText, day.kind === "past" ? "" : nextText, adv].filter(Boolean).join(" ");
    if (second) paragraphs.push(second);

    const aurora = auroraNote(kp, locale);
    if (aurora) paragraphs.push(aurora);
  }

  // ---- description ----
  const description = [
    lead,
    peak && day.kind !== "past"
      ? uk ? `Пік близько ${kyivTime(peak.timeUtc)} за Києвом.` : `Пик около ${kyivTime(peak.timeUtc)} по Киеву.`
      : "",
    uk ? "Kp-індекс по годинах, рівень бурі та поради метеочутливим." : "Kp-индекс по часам, уровень бури и советы метеочувствительным.",
  ]
    .filter(Boolean)
    .join(" ");

  // ---- FAQ ----
  const faq: DayPageText["faq"] = [];
  if (kp !== null && info) {
    faq.push({
      question: day.kind === "past"
        ? uk ? `Чи була магнітна буря ${dShort}?` : `Была ли магнитная буря ${dShort}?`
        : uk ? `Чи буде магнітна буря ${dShort}?` : `Будет ли магнитная буря ${dShort}?`,
      answer: lead,
    });
    if (peak) {
      faq.push({
        question: uk ? `О котрій годині ${dShort} найвища геомагнітна активність?` : `В котором часу ${dShort} самая высокая геомагнитная активность?`,
        answer: uk
          ? `Найвищий Kp ${formatKp(peak.kp, locale)} ${day.kind === "past" ? "зафіксували" : "очікується"} в тригодинному інтервалі, що починається о ${kyivTime(peak.timeUtc)} за київським часом.`
          : `Самый высокий Kp ${formatKp(peak.kp, locale)} ${day.kind === "past" ? "зафиксировали" : "ожидается"} в трёхчасовом интервале, который начинается в ${kyivTime(peak.timeUtc)} по киевскому времени.`,
      });
    }
    faq.push({
      question: uk ? "Наскільки точний цей прогноз?" : "Насколько точен этот прогноз?",
      answer: day.kind === "past"
        ? uk ? "Для минулих днів ми показуємо фактично виміряні значення Kp, а не прогноз. Дані надають NOAA SWPC та GFZ Potsdam." : "Для прошедших дней мы показываем фактически измеренные значения Kp, а не прогноз. Данные предоставляют NOAA SWPC и GFZ Potsdam."
        : hasSlots
          ? uk ? "Прогноз NOAA на 1–3 дні досить надійний, але сонячні викиди можуть змінити його за кілька годин. Сторінка оновлюється автоматично." : "Прогноз NOAA на 1–3 дня достаточно надёжен, но солнечные выбросы могут изменить его за несколько часов. Страница обновляется автоматически."
          : uk ? "Це довгостроковий 27-денний прогноз, він показує лише загальну тенденцію. Детальний прогноз по годинах з'явиться приблизно за три дні до дати." : "Это долгосрочный 27-дневный прогноз, он показывает лишь общую тенденцию. Подробный прогноз по часам появится примерно за три дня до даты.",
    });
  }

  return { title, h1, description, lead, paragraphs, faq };
}
