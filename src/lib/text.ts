import { COMMON_WORDS } from '../data/common';

/** Noto'g'ri fe'llar va ko'plik shakllari → asosiy shakl */
const IRREGULAR: Record<string, string> = {
  was: 'be', were: 'be', been: 'be', is: 'be', are: 'be', am: 'be',
  had: 'have', has: 'have', did: 'do', does: 'do', done: 'do',
  went: 'go', gone: 'go', goes: 'go', saw: 'see', seen: 'see', came: 'come', took: 'take', taken: 'take',
  made: 'make', got: 'get', gotten: 'get', gave: 'give', given: 'give', said: 'say', told: 'tell', thought: 'think',
  knew: 'know', known: 'know', found: 'find', felt: 'feel', left: 'leave', kept: 'keep', brought: 'bring',
  bought: 'buy', caught: 'catch', taught: 'teach', ran: 'run', sat: 'sit', stood: 'stand', wrote: 'write',
  written: 'write', ate: 'eat', eaten: 'eat', drank: 'drink', drove: 'drive', began: 'begin', begun: 'begin',
  spoke: 'speak', spoken: 'speak', heard: 'hear', met: 'meet', paid: 'pay', sent: 'send', spent: 'spend',
  built: 'build', lost: 'lose', won: 'win', slept: 'sleep', woke: 'wake', wore: 'wear', worn: 'wear',
  broke: 'break', broken: 'break', chose: 'choose', fell: 'fall', fallen: 'fall', flew: 'fly', forgot: 'forget',
  grew: 'grow', held: 'hold', led: 'lead', meant: 'mean', rode: 'ride', rose: 'rise', sang: 'sing', sold: 'sell',
  stole: 'steal', swam: 'swim', threw: 'throw', understood: 'understand', children: 'child', men: 'man',
  women: 'woman', feet: 'foot', teeth: 'tooth', mice: 'mouse', people: 'person', better: 'good', best: 'good',
  worse: 'bad', worst: 'bad', leaned: 'lean', smelled: 'smell', lying: 'lie', dying: 'die', tying: 'tie',
};

const STOP_NAMES = /^[A-Z][a-z]+$/;

export interface Token {
  text: string;
  /** So'z bo'lsa — kichik harfli asosiy shakli, aks holda null */
  lemma: string | null;
  /** Gap boshida bo'lmagan bosh harfli so'z (ism yoki nom) */
  isName: boolean;
}

/** Matnni so'z va so'z bo'lmagan bo'laklarga ajratadi (asl matnni qayta yig'ish mumkin bo'lishi uchun). */
export function tokenize(text: string, dictionary?: WordSet): Token[] {
  const parts = text.match(/[A-Za-z]+(?:['’][A-Za-z]+)?|[^A-Za-z]+/g) ?? [];
  const tokens: Token[] = [];
  let sentenceStart = true;
  for (const part of parts) {
    if (/^[A-Za-z]/.test(part)) {
      const isName = !sentenceStart && STOP_NAMES.test(part) && part !== 'I';
      tokens.push({ text: part, lemma: lemmatize(part, dictionary), isName });
      sentenceStart = false;
    } else {
      tokens.push({ text: part, lemma: null, isName: false });
      if (/[.!?]/.test(part)) sentenceStart = true;
    }
  }
  return tokens;
}

const VOWEL = /[aeiouy]/;
interface WordSet { has(w: string): boolean }

/** «hiking» → «hike»: o'zak bir bo'g'inli bo'lib «undosh + unli + undosh» bilan tugasa yoki -at, -iz, -v, -c… bilan tugasa, «e» tushib qolgan. */
function dropsE(stem: string): boolean {
  if (/^[^aeiou]*[aeiouy][^aeiouwxy]$/.test(stem)) return true;
  return /([^aeiou]at|iz|v|c|[^aeiou]ut|dg|[aeiou]g|u|[^s]s|[bcdfgkpt]l)$/.test(stem);
}

/**
 * So'zning ehtimoliy asosiy shakllari, ishonchlisi birinchi: hiking → hike, hik; hopping → hop, hopp.
 * Faqat fe'l va ko'plik qo'shimchalari (-ing, -ed, -s): shular o'zakni o'zgartirmaydi.
 */
export function baseForms(word: string): string[] {
  const w = word.toLowerCase();
  const out: string[] = [];
  const stemmed = (stem: string) => {
    if (stem.length < 2 || !VOWEL.test(stem)) return; // bring, sing, red
    const dbl = /([^aeiou])\1$/.test(stem);
    if (dbl) out.push(...(/[lsfz]$/.test(stem) ? [stem, stem.slice(0, -1)] : [stem.slice(0, -1), stem]));
    else out.push(...(dropsE(stem) ? [stem + 'e', stem] : [stem, stem + 'e']));
  };
  if (w.length <= 3) return out;
  if (w.endsWith('ies') || w.endsWith('ied')) out.push(w.slice(0, -3) + 'y', w.slice(0, -1));
  else if (w.endsWith('ing')) stemmed(w.slice(0, -3));
  else if (w.endsWith('eed')) out.push(w.slice(0, -1)); // agreed
  else if (w.endsWith('ed')) stemmed(w.slice(0, -2));
  else if (/(ch|sh|x|ss|zz|o)es$/.test(w)) out.push(w.slice(0, -2), w.slice(0, -1));
  else if (/[^su]s$/.test(w) && !w.endsWith('is')) out.push(w.slice(0, -1));
  return out;
}

/**
 * So'zni lug'atdagi shakliga keltiradi: mending → mend, stories → story, commuting → commute.
 * `dictionary` — ilova lug'ati: shakl shu yerda bo'lsa, taxmin emas, aynan o'sha olinadi.
 */
export function lemmatize(word: string, dictionary?: WordSet): string {
  const w = word.toLowerCase().replace(/['’]s$/, '').replace(/n['’]t$/, '');
  if (IRREGULAR[w]) return IRREGULAR[w];
  if (w.length <= 3) return w;

  const base = baseForms(w);
  const extra: string[] = [];
  if (w.endsWith('es')) extra.push(w.slice(0, -2));
  if (w.endsWith('er')) extra.push(w.slice(0, -2), w.slice(0, -1));
  if (w.endsWith('est')) extra.push(w.slice(0, -3), w.slice(0, -2));
  if (w.endsWith('ly')) extra.push(w.slice(0, -2));

  // Ma'lum so'zlar ro'yxatida yoki lug'atda bor shaklni afzal ko'ramiz.
  const known = [...base, ...extra].find((c) => COMMON_WORDS.has(c)) ?? base.find((c) => dictionary?.has(c));
  if (known) return known;
  // «during», «wedding» — qo'shimchaga o'xshaydi, lekin so'zning o'zi
  if (COMMON_WORDS.has(w) || dictionary?.has(w)) return w;
  if (w.endsWith('eed')) return w;
  return base[0] ?? w;
}

export interface UnknownWord {
  lemma: string;
  /** Matnda uchragan shakli */
  surface: string;
  /** So'z uchragan gap (asl kontekst sifatida saqlanadi) */
  sentence: string;
}

/**
 * Matndan foydalanuvchiga notanish bo'lishi mumkin bo'lgan so'zlarni topadi.
 * Ma'lum deb hisoblanadi: eng ko'p ishlatiladigan so'zlar, foydalanuvchi o'rgangan
 * va "Bilaman" deb belgilagan so'zlar, ism va nomlar, 2 harfdan qisqa so'zlar.
 * `dictionary` — ilovadagi lug'at so'zlari: matndagi shakl lug'atda bo'lsa, o'shani ishlatamiz.
 */
export function findUnknownWords(text: string, knownLemmas: Set<string>, dictionary: Set<string> = new Set()): UnknownWord[] {
  const sentences = splitSentences(text);
  const seen = new Set<string>();
  const out: UnknownWord[] = [];
  for (const sentence of sentences) {
    for (const t of tokenize(sentence, dictionary)) {
      if (!t.lemma || t.isName) continue;
      // Lug'atda so'zning o'zi bor bo'lsa ("railing"), qisqartirilgan shaklni emas, uni olamiz.
      const surface = t.text.toLowerCase();
      if (dictionary.has(surface)) t.lemma = surface;
      if (t.lemma.length < 3) continue;
      if (COMMON_WORDS.has(t.lemma) || knownLemmas.has(t.lemma) || seen.has(t.lemma)) continue;
      seen.add(t.lemma);
      out.push({ lemma: t.lemma, surface: t.text, sentence: sentence.trim() });
    }
  }
  return out;
}

/** Misol gapda so'z (yoki uning shakli) bormi: "gap ichida to'ldirish" mashqi uchun. */
export function exampleHasWord(word: string, example: string): boolean {
  return clozeOf(word, example) !== null;
}

/** Misol gapdagi so'z (yoki shakli) uchun qidiruv ifodasi */
function wordPattern(word: string): RegExp {
  const first = word.split(' ')[0].toLowerCase();
  const stem = first.slice(0, Math.max(3, first.length - 1)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rest = word.split(' ').slice(1);
  const tail = rest.length ? `(?:\\s+${rest.join('\\s+')})?` : '';
  return new RegExp(`\\b${stem}[a-z'’]*${tail}`, 'i');
}

/** Misol gapdagi so'zni bo'sh joy bilan almashtiradi: "Bears love honey." → "Bears love _____." */
export function clozeOf(word: string, example: string): string | null {
  const re = wordPattern(word);
  return re.test(example) ? example.replace(re, '_____') : null;
}

/** Gapni so'zdan oldingi, so'zning o'zi (gapdagi shakli) va keyingi qismlarga ajratadi — «Matnda» mashqi uchun. */
export function clozeParts(word: string, example: string): { before: string; match: string; after: string } | null {
  const m = wordPattern(word).exec(example);
  if (!m) return null;
  return { before: example.slice(0, m.index), match: m[0], after: example.slice(m.index + m[0].length) };
}

export function splitSentences(text: string): string[] {
  return (text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*/g) ?? []).map((s) => s.trim()).filter(Boolean);
}
