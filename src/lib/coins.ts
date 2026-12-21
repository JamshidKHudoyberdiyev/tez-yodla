/**
 * Tangalar: kunlik sovg'a (1-kun 10, 2-kun 20 … 7-kun 70, keyin yana 10 dan; bir kun qoldirilsa ham 10 dan)
 * va sarflash (streak muzlatish, uzilgan streakni qaytarish).
 * Balans saqlanmaydi — yozuvlar jurnalidan hisoblanadi, shuning uchun ikki telefonni birlashtirish xavfsiz.
 */
export const REWARD_STEP = 10;
export const CYCLE = 7;
export const FREEZE_PRICE = 150;
export const REPAIR_PRICE = 300;

/** Kunlik sovg'a olingan kun: d — kun, k — haftaning nechanchi kuni (1–7), a — tanga */
export interface CoinClaim { d: number; k: number; a: number }
/** Sarf: id — yagona (birlashtirish uchun), d — kun, what — nima olindi, a — narx, target — qaytarilgan uzilish kuni */
export interface CoinSpend { id: string; d: number; what: 'freeze' | 'repair'; a: number; target?: number }
export interface Coins { claims: CoinClaim[]; spends: CoinSpend[] }

export const emptyCoins = (): Coins => ({ claims: [], spends: [] });

export const rewardFor = (k: number) => k * REWARD_STEP;

export function balance(c: Coins): number {
  return c.claims.reduce((s, x) => s + x.a, 0) - c.spends.reduce((s, x) => s + x.a, 0);
}

export interface RewardDay {
  /** Bugungi (yoki bugun olingan) sovg'a kuni, 1–7 */
  k: number;
  amount: number;
  claimed: boolean;
  /** Ertangi sovg'a (bugun olinsa / olingan bo'lsa) */
  nextAmount: number;
}

/** Bugungi sovg'a: kecha olingan bo'lsa — davomi, aks holda 1-kundan */
export function rewardToday(c: Coins, today: number): RewardDay {
  const last = c.claims.reduce<CoinClaim | null>((m, x) => (!m || x.d > m.d ? x : m), null);
  if (last && last.d === today) return { k: last.k, amount: last.a, claimed: true, nextAmount: rewardFor((last.k % CYCLE) + 1) };
  const k = last && last.d === today - 1 ? (last.k % CYCLE) + 1 : 1;
  return { k, amount: rewardFor(k), claimed: false, nextAmount: rewardFor((k % CYCLE) + 1) };
}

export function claim(c: Coins, today: number): Coins {
  const r = rewardToday(c, today);
  if (r.claimed) return c;
  return { ...c, claims: [...c.claims, { d: today, k: r.k, a: r.amount }].slice(-400) };
}

export function spend(c: Coins, s: CoinSpend): Coins | null {
  if (balance(c) < s.a) return null;
  return { ...c, spends: [...c.spends, s] };
}

/** Sotib olingan muzlatish kunlari va tanga bilan qaytarilgan uzilishlar (streak hisobi uchun) */
export const boughtFreezes = (c: Coins) => c.spends.filter((s) => s.what === 'freeze').map((s) => s.d);
export const paidRepairs = (c: Coins) => c.spends.filter((s) => s.what === 'repair' && s.target !== undefined).map((s) => s.target as number);

/** Ikki telefon: sovg'a kuniga bitta, sarflar id bo'yicha bir marta */
export function mergeCoins(a: Coins | undefined, b: Coins | undefined): Coins {
  const claims = new Map<number, CoinClaim>();
  for (const x of [...(a?.claims ?? []), ...(b?.claims ?? [])]) if (!claims.has(x.d)) claims.set(x.d, x);
  const spends = new Map<string, CoinSpend>();
  for (const x of [...(a?.spends ?? []), ...(b?.spends ?? [])]) if (!spends.has(x.id)) spends.set(x.id, x);
  return { claims: [...claims.values()].sort((x, y) => x.d - y.d), spends: [...spends.values()].sort((x, y) => x.d - y.d) };
}
