import { PHRASAL } from '@/data/phrasal';

/**
 * Lug'atimizda yo'q so'z uchun internetdan avtomatik ma'lumot:
 *  - tarjima: MyMemory (bepul, kalitsiz) — en → uz;
 *  - talaffuz, so'z turkumi va misol gap: Free Dictionary API (dictionaryapi.dev).
 * Internet bo'lmasa yoki topilmasa — null qaytaradi, foydalanuvchi o'zi yozadi.
 */

export interface LookupResult {
  translation?: string;
  /** Boshqa ma'nolar (asosiy tarjima ham shu ro'yxatda, birinchi) */
  options?: string[];
  /** Inglizcha lug'at bu so'zni taniydimi — tanimasa, tasodifiy tarjimaga ishonmaymiz */
  known?: boolean;
  ipa?: string;
  pos?: string;
  example?: string;
}

const POS_UZ: Record<string, string> = {
  noun: 'ot', verb: "fe'l", adjective: 'sifat', adverb: 'ravish', pronoun: 'olmosh',
  preposition: "ko'makchi", conjunction: "bog'lovchi", numeral: 'son', interjection: 'undov',
};

const CYR: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh',
  ъ: "'", ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: "o'", қ: 'q', ғ: "g'", ҳ: 'h',
};

/** O'zbek kirill yozuvini lotinchaga o'giradi (tarjima kirillda kelsa). So'z boshidagi «е» → «ye». */
export function cyrToLat(s: string): string {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    const lower = ch.toLowerCase();
    let lat = CYR[lower];
    if (lat === undefined) { out += ch; continue; }
    if (lower === 'е' && (i === 0 || !/[\u0400-\u04FFa-z']/i.test(s[i - 1]))) lat = 'ye';
    out += ch === lower ? lat : lat.charAt(0).toUpperCase() + lat.slice(1);
  }
  return out;
}

const ENTITIES: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' };
/** Tarjima xizmati qaytaradigan HTML belgilarini ochadi: «tug&#39;ilgan» → «tug'ilgan» */
export function decodeEntities(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .replace(/[\u2018\u2019\u02BB\u02BC`]/g, "'")
    .replace(/([og]) '(?=[a-z])/gi, "$1' "); // «chog 'o'tkazish» → «chog' o'tkazish»
}

/** Tarjima xotirasida diniy matnlar ko'p (Qur'on tarjimalari) — bunday «ma'no» lug'atga yaramaydi. */
const RELIGIOUS = /(alloh|olloh|xudo|oyat|qur'?on|jannat|do'zax|payg'ambar|rasul|iymon|namoz|ibodat|rabb|taolo|mo'min|kofir|qiyomat|farishta|savob|gunoh|zotdir)/;

/** Ruscha tarjima («узбекский») o'zbekcha ma'no emas: ы, щ harflari yoki -ский, -ый, -ая tugashi. */
const RUSSIAN = /[ыщ]|(ский|ская|ское|ая|ое|ые|ть)$/i;

/** O'quvchiga ko'rsatib bo'lmaydigan misollar (inglizcha lug'atda internetdan olingan iqtiboslar uchraydi). */
const RUDE = /\b(porn\w*|sex\w*|fuck\w*|shit\w*|bitch\w*|ass|asses|arse\w*|asshole\w*|dick|dicks|cocks?|cunt\w*|puss(y|ies)|whores?|sluts?|nud(e|es|ity)|naked|rap(e|ed|ist)|damn\w*|goddamn\w*|bastards?|penis\w*|vagina\w*|boobs?|tits?|breasts?|erotic\w*|orgasm\w*|masturbat\w*|prostitut\w*|nigg\w*|fag\w*|suicid\w*|cocaine|heroin)\b/i;

/** Misol gap kartada ko'rsatishga yaraydimi: odobli, iqtibos yoki havola emas, uzun emas. */
export function cleanExample(s: string | undefined): boolean {
  if (!s) return false;
  const t = s.trim();
  return t.length <= 110 && !RUDE.test(t) && !/^\W*\d{3,4}\b|https?:|www\.|[A-Z]{4,} [A-Z]{3,}/.test(t);
}

/**
 * Lug'atdagidek oddiy ma'no: 1–3 so'z, faqat lotincha harflar, gap emas, diniy ibora emas.
 * «(Ushbu oyat ma'nosida…», «ana o'shalarga adn jannatlar bordir» — o'tmaydi.
 */
export function cleanMeaning(raw: string | undefined | null, query: string): string | null {
  if (!raw || RUSSIAN.test(raw.trim())) return null;
  let t = cyrToLat(decodeEntities(raw)).replace(/\s+/g, ' ').trim();
  if (/MYMEMORY|QUERY LENGTH|INVALID/i.test(t)) return null;
  t = t.replace(/[.!]+$/, '').trim();
  if (/[«»()"“”:;?!.\[\]0-9–—]/.test(t)) return null; // gap yoki izoh
  t = t.toLowerCase();
  if (!/^[a-z' -]+$/.test(t) || t.length > 30 || t.split(' ').length > 3) return null;
  if (RELIGIOUS.test(t) || t === query.trim().toLowerCase()) return null;
  return t;
}

export function parseMyMemory(json: unknown, query: string): string | null {
  const j = json as { responseStatus?: number | string; responseData?: { translatedText?: string } };
  if (!j || Number(j.responseStatus) !== 200) return null;
  // «u, ana u» — birinchi toza ma'no
  for (const part of decodeEntities(j.responseData?.translatedText ?? '').split(/[;,]/)) {
    const t = cleanMeaning(part, query);
    if (t) return t;
  }
  return null;
}

export function parseDictionary(json: unknown, translation = ''): Omit<LookupResult, 'translation'> | null {
  if (!Array.isArray(json) || !json.length) return null;
  type Entry = { phonetic?: string; phonetics?: { text?: string }[]; meanings?: { partOfSpeech?: string; definitions?: { example?: string }[] }[] };
  const entries = json as Entry[];
  const ipa = entries.map((e) => e.phonetic || e.phonetics?.find((p) => p.text)?.text).find(Boolean);
  const meanings = entries.flatMap((e) => e.meanings ?? []);
  // So'z turkumi — ta'rifi eng ko'p bo'lgani («awkward»: ot 1 ta, sifat 4 ta → sifat)…
  const count = new Map<string, number>();
  for (const m of meanings) if (m.partOfSpeech) count.set(m.partOfSpeech, (count.get(m.partOfSpeech) ?? 0) + (m.definitions?.length ?? 0));
  let ranked = [...count].sort((x, y) => y[1] - x[1]).map(([p]) => p);
  // …lekin tarjimaga mos: «bosh barmoq» fe'l emas, «sayr qilish» — fe'l
  if (translation) {
    const verb = !/\b(barmoq|qaymoq|irmoq|tirnoq)$/.test(translation) && /(moq|lash|qilish|bo'lish|etish|siqish|olish|berish|chiqish)$/.test(translation);
    const fit = ranked.filter((p) => (p === 'verb') === verb);
    if (fit.length) ranked = [...fit, ...ranked.filter((p) => !fit.includes(p))];
  }
  const pos = ranked[0];
  // Misol — avval shu turkumdan; «To thumb a cannon» kabi lug'at bo'laklari misol emas
  const examples = (only: boolean) => meanings.filter((m) => !only || m.partOfSpeech === pos).flatMap((m) => m.definitions ?? []).map((d) => d.example);
  let example = [...examples(true), ...(translation ? [] : examples(false))].find((x) => cleanExample(x) && !/^to\s/i.test(x!));
  if (example) example = example.charAt(0).toUpperCase() + example.slice(1) + (/[.!?]$/.test(example) ? '' : '.');
  return { ipa: ipa || undefined, pos: pos ? POS_UZ[pos] ?? pos : undefined, example };
}

/**
 * MyMemory javobidan o'zbekcha ma'nolar: asosiy tarjima + muqobillari, ko'pi bilan `max` ta.
 * Muqobillar faqat AYNAN shu so'zning tarjimasi bo'lsa olinadi (uzun gaplarning tarjimasi emas).
 */
export function parseUzOptions(json: unknown, query: string, max = 4): string[] {
  type M = { segment?: string; translation?: string; quality?: number | string; 'created-by'?: string };
  const j = json as { responseStatus?: number | string; responseData?: { translatedText?: string }; matches?: M[] };
  if (!j || Number(j.responseStatus) !== 200) return [];
  const q = query.trim().toLowerCase();
  const same = (seg?: string) => (seg ?? '').trim().toLowerCase().replace(/[.!?]+$/, '') === q;
  // Avval mashina tarjimasi: odamlar kiritgan tarjima xotirasida shu so'zga aloqasiz yozuvlar ko'p («gorgeous» → «узбекский»)
  const own = (j.matches ?? []).filter((m) => same(m.segment) && Number(m.quality ?? 0) >= 50);
  const mt = (m: M) => m['created-by'] === 'MT!';
  const raw = [...own.filter(mt).map((m) => m.translation), j.responseData?.translatedText, ...own.filter((m) => !mt(m)).map((m) => m.translation)];
  const out: string[] = [];
  for (const r of raw) {
    for (const part of decodeEntities(r ?? '').split(/[;,]/)) {
      const t = cleanMeaning(part, query);
      if (!t || out.includes(t)) continue;
      out.push(t);
      if (out.length >= max) return out;
    }
  }
  return out;
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  // Bepul xizmatlar ba'zan bir lahzaga uziladi — bir marta qayta urinamiz
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(url, { signal });
      if (res.ok) return await res.json();
      if (res.status < 500 || i) return null;
    } catch (e) {
      if (i || signal?.aborted) throw e;
    }
    await new Promise((r) => setTimeout(r, 400));
  }
}

/** Ilovadagi phrasal verb'lar — tarjimasi tekshirilgan, internetnikidan afzal («hang out») */
const PV = new Map(PHRASAL.map((p) => [p[0], p[3]]));

/** Internet yo'q (ikkala xizmatga ham ulanib bo'lmadi) — «so'z topilmadi»dan farqli holat */
export class OfflineError extends Error {}

export async function lookupWord(word: string, signal?: AbortSignal): Promise<LookupResult | null> {
  const q = word.trim();
  const pv = PV.get(q.toLowerCase());
  const [tr, dict] = await Promise.allSettled([
    getJson(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=en|uz`, signal).then((j) => ({ main: parseMyMemory(j, q), options: parseUzOptions(j, q) })),
    getJson(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(q.toLowerCase())}`, signal),
  ]);
  if (tr.status === 'rejected' && dict.status === 'rejected' && !pv) throw new OfflineError();
  const options = pv ? [] : tr.status === 'fulfilled' ? tr.value.options : [];
  const translation = pv ?? (tr.status === 'fulfilled' ? options[0] ?? tr.value.main ?? undefined : undefined);
  const info = dict.status === 'fulfilled' ? parseDictionary(dict.value, translation) : null;
  if (!translation && !info) return null;
  // Misol gapda so'zning o'zi bo'lmasa (lug'at boshqa shaklini bergan: born → «bearing») — misolni olmaymiz
  if (info?.example && !new RegExp(`\\b${q.toLowerCase().replace(/[^a-z' -]/g, '')}`, 'i').test(info.example)) info.example = undefined;
  return { translation, options, known: !!info || !!pv, ...(info ?? {}) };
}

/** Inglizcha lug'at (dictionaryapi) so'zni taniydimi. */
export async function isEnglishWord(word: string, signal?: AbortSignal): Promise<boolean> {
  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.trim().toLowerCase())}`, { signal });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Matndagi shaklning asosiy shakli (hiking → hike): taxminlar inglizcha lug'atdan tartib bilan tekshiriladi.
 * Hech biri bo'lmasa — matndagi so'zning o'zi («groundbreaking»). Internet bo'lmasa — birinchi taxmin.
 */
export async function resolveBase(surface: string, forms: string[], signal?: AbortSignal): Promise<string> {
  for (const f of forms) {
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(f)}`, { signal });
      if (res.ok) return f;
      if (res.status !== 404) return forms[0]; // xizmat band — taxminda qolamiz
    } catch {
      return forms[0];
    }
  }
  return surface.toLowerCase();
}

/** MyMemory javobidan inglizcha variantlar (asosiy tarjima + muqobillari), ko'pi bilan `max` ta. */
export function parseEnglishOptions(json: unknown, query: string, max = 3): string[] {
  const j = json as { responseStatus?: number | string; responseData?: { translatedText?: string }; matches?: { translation?: string; quality?: number | string }[] };
  if (!j || Number(j.responseStatus) !== 200) return [];
  const raw = [j.responseData?.translatedText, ...(j.matches ?? []).filter((m) => Number(m.quality ?? 0) >= 50).map((m) => m.translation)];
  const out: string[] = [];
  for (const r of raw) {
    let t = decodeEntities(r ?? '').trim().replace(/[.!?,;:]+$/, '');
    if (!t || /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID/i.test(t)) continue;
    if (!/^[a-z][a-z' -]*$/i.test(t) || t.split(' ').length > 3) continue; // faqat qisqa inglizcha so'z
    t = t.toLowerCase();
    if (t === query.trim().toLowerCase() || out.includes(t)) continue;
    out.push(t);
    if (out.length >= max) break;
  }
  return out;
}

/** O'zbekcha so'zning inglizchasi (lug'atimizda bo'lmasa): uz → en. */
export async function lookupEnglish(uz: string, signal?: AbortSignal, isLocal: (w: string) => boolean = () => false): Promise<string[]> {
  const q = uz.trim();
  // Ulanib bo'lmasa — xato yuqoriga chiqadi (OfflineError), «topilmadi» deyilmaydi
  const j = await getJson(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=uz|en`, signal).catch(() => { throw new OfflineError(); });
  try {
    const options = parseEnglishOptions(j, q);
    // Faqat haqiqiy inglizcha so'zlar: lug'atimizda bor yoki inglizcha lug'at taniydi («killahj» chiqmaydi)
    const ok = await Promise.all(options.map((o) => (isLocal(o) || o.includes(' ') ? Promise.resolve(true) : isEnglishWord(o, signal))));
    return options.filter((_, i) => ok[i]);
  } catch {
    return [];
  }
}
