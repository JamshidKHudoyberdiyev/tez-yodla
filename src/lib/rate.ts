/**
 * Play Market'da baho so'rash. Faqat ilovadan bir necha kun foydalangan odamdan so'raladi,
 * ko'pi bilan 2 marta va kamida 7 kun oraliq bilan. Baho bergan odamdan qayta so'ralmaydi.
 */
export interface RateAsk {
  /** Oxirgi marta so'ralgan kun */
  day: number;
  /** Necha marta so'ralgan */
  n: number;
  /** «Baho berish» bosilgan */
  done?: boolean;
}

export const RATE_MIN_DAYS = 3;
export const RATE_GAP_DAYS = 7;
export const RATE_MAX_ASKS = 2;
export const STORE_URL = 'market://details?id=uz.tezyodla.app';
export const STORE_WEB_URL = 'https://play.google.com/store/apps/details?id=uz.tezyodla.app';

/** Bugun baho so'rash kerakmi: kamida 3 kun reja bajarilgan, avval so'ralmagan yoki 7 kun o'tgan */
export function shouldAskRate(r: RateAsk | undefined, totalDays: number, today: number): boolean {
  if (totalDays < RATE_MIN_DAYS) return false;
  if (!r) return true;
  if (r.done || r.n >= RATE_MAX_ASKS) return false;
  return today - r.day >= RATE_GAP_DAYS;
}

/** Ikki qurilmadagi holatni birlashtirish: baho berilgan bo'lsa — shu, aks holda ko'proq so'ralgani */
export function mergeRateAsk(a?: RateAsk, b?: RateAsk): RateAsk | undefined {
  if (!a) return b;
  if (!b) return a;
  return { day: Math.max(a.day, b.day), n: Math.max(a.n, b.n), done: a.done || b.done || undefined };
}
