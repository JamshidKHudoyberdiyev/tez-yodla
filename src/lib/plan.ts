import { Card, isDue, isHardWord, GROUP_SIZE } from './srs';
import type { Level, Word } from '../data/words';
import { senseKey } from './decks';

export interface DayLog {
  newLearned: number;
  reviewed: number;
  correct: number;
  total: number;
  /** O'rganilgan / takrorlangan noto'g'ri fe'llar (so'zlar rejasiga aralashmaydi, faqat streak va faollik uchun) */
  verbs?: number;
}

export interface PlanInput {
  words: Word[];
  cards: Record<string, Card>;
  activeDecks: string[];
  knownLemmas: Set<string>;
  dailyNew: number;
  /** Reja bajarilgandan keyin «Yana 5 ta so'z»: kunlik limit o'rniga shuncha yangi so'z beriladi */
  extraNew?: number;
  log: Record<number, DayLog>;
  today: number;
  /** Takrorlashda birinchi chiqadigan so'zlar (kechagi kechki tekshiruvda adashilganlar) */
  first?: string[];
}

export interface TodayPlan {
  newWords: Word[];
  groups: Word[][];
  reviews: Card[];
  newLeftToday: number;
}

/**
 * Kunlik maqsad uchun taxminiy vaqt (daqiqa): yangi so'zga ~0,8 daq, har yangi so'z keyinchalik
 * kuniga ~4 ta takror olib keladi (1–3–7–14–30), har biri ~0,25 daq → kuniga ~1,8 daq × so'z.
 */
export const dailyMinutes = (dailyNew: number) => Math.round(dailyNew * 1.8);

/** Kunlik takrorlash chegarasi variantlari; 0 — cheksiz */
export const REVIEW_CAPS = [20, 30, 50, 0] as const;
export const DEFAULT_REVIEW_CAP = 30;

/**
 * Kunlik takrorlash chegarasi: vaqti kelgan so'zlardan bugun nechtasi beriladi.
 * `reviews` allaqachon muhimligi bo'yicha saralangan (qayta yodlanayotganlar, keyin eng kechikkanlar).
 * `more` — foydalanuvchi «Yana N ta»ni bosdi: bugungi hisobdan qat'i nazar yana bir chegara miqdori beriladi.
 */
export function capReviews<C>(reviews: C[], cap: number, reviewedToday: number, more = false): { today: C[]; queued: number } {
  if (!cap || cap <= 0) return { today: reviews, queued: 0 };
  const allowed = more ? cap : Math.max(0, cap - reviewedToday);
  const today = reviews.slice(0, allowed);
  return { today, queued: reviews.length - today.length };
}

/**
 * Yangi so'zlarni 5 tadan guruhlaydi. Oxirida 1–2 ta so'z yolg'iz qolsa, oldingi guruhga qo'shiladi:
 * 6 → [6], 7 → [7], 11 → [5, 6], 20 → [5, 5, 5, 5]. (1 ta so'z bilan 6 bosqich o'tish ma'nosiz.)
 */
export function groupWords<X>(items: X[], size = GROUP_SIZE): X[][] {
  const out: X[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  if (out.length > 1 && out[out.length - 1].length <= 2) out[out.length - 2].push(...out.pop()!);
  return out;
}

/** Takrorlashning bir bo'limida eng ko'pi shuncha so'z (~3 daqiqa) */
export const REVIEW_PART = 11;

/**
 * Ro'yxatni teng bo'limlarga bo'ladi: 32 → 11, 11, 10 (oxirida 1–2 ta so'z yolg'iz qolmaydi). Tartib saqlanadi.
 * 15 tagacha (~4 daqiqa) bo'linmaydi — kichik takrorlashni bo'lish ortiqcha.
 */
export function splitParts<X>(items: X[], size = REVIEW_PART): X[][] {
  const pages = items.length <= size + 4 ? Math.min(1, items.length) : Math.ceil(items.length / size);
  const out: X[][] = [];
  for (let i = 0, at = 0; i < pages; i++) {
    const n = Math.ceil((items.length - at) / (pages - i));
    out.push(items.slice(at, at + n));
    at += n;
  }
  return out;
}

/** Bir xil turdagi savollar ketma-ket kelmasin: har safar oldingisidan boshqa turdagi eng birinchi element olinadi. */
export function spreadBy<X>(items: X[], key: (x: X) => string): X[] {
  const rest = [...items];
  const out: X[] = [];
  while (rest.length) {
    const prev = out.length ? key(out[out.length - 1]) : null;
    const i = Math.max(0, rest.findIndex((x) => key(x) !== prev));
    out.push(rest.splice(i, 1)[0]);
  }
  return out;
}

/** `extra` elementlarini `base` orasiga teng oraliqda joylaydi (masalan, fe'llar so'zlar orasiga): bo'limlarga bo'linganda hammasi oxirgisiga tushmasin. */
export function interleave<X>(base: X[], extra: X[]): X[] {
  if (!extra.length) return [...base];
  if (!base.length) return [...extra];
  const out: X[] = [];
  const step = (base.length + extra.length) / extra.length;
  let e = 0;
  for (let i = 0, b = 0; i < base.length + extra.length; i++) {
    const wantExtra = e < extra.length && i >= Math.floor(step * e + step / 2) - 1;
    if ((wantExtra || b >= base.length) && e < extra.length) out.push(extra[e++]);
    else out.push(base[b++]);
  }
  return out;
}

/** «Yana N ta so'z» tugmasi bir bosishda beradigan qo'shimcha yangi so'zlar */
export const EXTRA_NEW = 5;

/** Bugungi reja: kunlik limitgacha yangi so'zlar (5 tadan guruh) va vaqti kelgan takrorlashlar. */
export function todayPlan(input: PlanInput): TodayPlan {
  const learnedToday = input.log[input.today]?.newLearned ?? 0;
  const newLeftToday = input.extraNew ?? Math.max(0, input.dailyNew - learnedToday);
  // Bir xil so'z bir nechta to'plamda bo'lsa (masalan, "honey"), u faqat bir marta o'rgatiladi.
  const taken = new Set(
    input.words.filter((w) => input.cards[w.id] && input.cards[w.id].state !== 'new').map(senseKey),
  );
  // To'plamlar navbatma-navbat so'z beradi (eng oxirgi qo'shilgan to'plamdan boshlab).
  // Aks holda katta to'plam (1000 so'z) kunlik limitni doim to'ldirib, yangi mavzu so'zlariga navbat kelmasdi.
  const byDeck = new Map<string, Word[]>();
  for (const w of input.words) {
    if (!input.activeDecks.includes(w.deckId)) continue;
    if (input.cards[w.id] && input.cards[w.id].state !== 'new') continue;
    const list = byDeck.get(w.deckId);
    if (list) list.push(w);
    else byDeck.set(w.deckId, [w]);
  }
  const order = [...input.activeDecks].reverse().filter((d, i, a) => byDeck.has(d) && a.indexOf(d) === i);
  const pos = new Map<string, number>(order.map((d) => [d, 0]));
  const newWords: Word[] = [];
  let progressed = true;
  while (newWords.length < newLeftToday && progressed) {
    progressed = false;
    for (const d of order) {
      if (newWords.length >= newLeftToday) break;
      const list = byDeck.get(d)!;
      let i = pos.get(d)!;
      while (i < list.length) {
        const w = list[i++];
        const key = senseKey(w);
        if (input.knownLemmas.has(w.word.toLowerCase()) || taken.has(key)) continue;
        taken.add(key);
        newWords.push(w);
        progressed = true;
        break;
      }
      pos.set(d, i);
    }
  }
  const groups = groupWords(newWords);
  const first = new Set(input.first ?? []);
  const rank = (c: Card) => (c.state === 'relearning' ? 0 : first.has(c.wordId) ? 1 : 2);
  const reviews = Object.values(input.cards)
    .filter((c) => isDue(c, input.today))
    // Qayta yodlanayotganlar birinchi, keyin kechqurun adashilganlar, keyin eng uzoq kutganlar.
    .sort((a, b) => rank(a) - rank(b) || a.due - b.due);
  return { newWords, groups, reviews, newLeftToday };
}

/** Bugun birinchi marta o'rganilgan so'zlar — kechki mustahkamlash uchun */
export function learnedOn(cards: Record<string, Card>, day: number): string[] {
  return Object.values(cards).filter((c) => c.learnedOn === day && c.state === 'review' && c.stage === 0).map((c) => c.wordId);
}

/** Kechki mustahkamlash shu soatdan boshlab taklif qilinadi */
export const EVENING_FROM_HOUR = 18;

/** Ketma-ket shug'ullangan kunlar soni (bugun hali shug'ullanmagan bo'lsa, kechagacha hisoblanadi). */
export function streak(log: Record<number, DayLog>, today: number): number {
  const active = (d: number) => !!log[d] && log[d].newLearned + log[d].reviewed + (log[d].verbs ?? 0) > 0;
  let day = active(today) ? today : today - 1;
  let n = 0;
  while (active(day)) {
    n++;
    day--;
  }
  return n;
}

export interface Stats {
  learned: number;
  mastered: number;
  inProgress: number;
  hard: Card[];
  accuracy: number | null;
  week: { day: number; count: number }[];
}

export function computeStats(cards: Record<string, Card>, log: Record<number, DayLog>, today: number): Stats {
  const all = Object.values(cards).filter((c) => c.state !== 'new');
  const mastered = all.filter((c) => c.state === 'mastered').length;
  let correct = 0;
  let total = 0;
  const week: { day: number; count: number }[] = [];
  for (let d = today - 6; d <= today; d++) {
    const l = log[d];
    week.push({ day: d, count: l ? l.newLearned + l.reviewed + (l.verbs ?? 0) : 0 });
  }
  for (const k of Object.keys(log)) {
    const l = log[Number(k)];
    if (Number(k) > today - 30) {
      correct += l.correct;
      total += l.total;
    }
  }
  return {
    learned: all.length,
    mastered,
    inProgress: all.length - mastered,
    hard: all.filter(isHardWord).sort((a, b) => b.lapses - a.lapses),
    accuracy: total ? Math.round((correct / total) * 100) : null,
    week,
  };
}

/** Daraja testi natijasidan darajani aniqlash: har bosqichda 3 savoldan kamida 2 tasi to'g'ri bo'lishi kerak. */
export function estimateLevel(correctByLevel: Record<string, number>): { level: Level; knownWords: number } {
  const order: Level[] = ['A1', 'A2', 'B1', 'B2'];
  let level: Level = 'A1';
  for (const l of order) {
    if ((correctByLevel[l] ?? 0) >= 2) level = l;
    else break;
  }
  const knownWords = { A1: 500, A2: 1200, B1: 2400, B2: 4000, C1: 6000, C2: 8000 }[level];
  return { level, knownWords };
}

/** Darajaga mos boshlang'ich to'plam */
export function recommendedDeck(level: Level): string {
  return level.toLowerCase();
}
