import { ADJ_EXAMPLES, ADJECTIVES, type AdjGroupId } from '../data/adjectives';
import { IRREGULAR } from '../data/irregular';
import { VERB_EXAMPLES } from '../data/verbExamples';
import { isDue, normalize, type Card } from './srs';

/**
 * Uch shaklli mavzular: noto'g'ri fe'llar (buy · bought · bought) va sifat darajalari (good · better · best).
 * Ikkalasi bir xil tuzilishda: guruhlar, 3 ta gap, mashq, takrorlash. Fe'l kaliti — asos («buy»), sifatniki — «adj:good».
 */

export type TopicId = 'verbs' | 'adj';
export type GroupId = 'aaa' | 'ought' | 'aba' | 'td' | 'abb' | 'abc' | 'n' | AdjGroupId;
export type Letter = 'A' | 'B' | 'C';

export interface Verb {
  /** Saqlash kaliti: fe'lda asos, sifatda «adj:asos» */
  key: string;
  topic: TopicId;
  base: string;
  /** O'tgan shakl («/» — ikkalasi ham to'g'ri) */
  past: string;
  /** III shakl */
  part: string;
  uz: string;
  group: GroupId;
}

export interface VerbGroup {
  id: GroupId;
  topic: TopicId;
  title: string;
  /** Qoida — guruh sahifasida */
  rule: string;
  /** Fe'llarda: A · B · C belgisi */
  formula?: Letter[];
  /** Sifatlarda: qisqa belgi («+er», «y→i») */
  badge?: string;
  /** Ro'yxatdagi namuna */
  sample: string;
}

/** Osondan qiyinga */
const VERB_GROUP_LIST: Omit<VerbGroup, 'topic'>[] = [
  { id: 'aaa', sample: 'cut', title: 'Uchalasi bir xil', rule: "Uchala shakl bir xil yoziladi. Faqat read o'qilishi o'zgaradi: /riːd/ → /red/.", formula: ['A', 'A', 'A'] },
  { id: 'ought', sample: 'buy', title: '-ought / -aught', rule: "2- va 3-shakl bir xil, oxiri \u2011ought yoki \u2011aught.", formula: ['A', 'B', 'B'] },
  { id: 'aba', sample: 'come', title: '1- va 3-shakl bir xil', rule: "III shakl birinchisi bilan bir xil, faqat o'tgan shakl boshqacha.", formula: ['A', 'B', 'A'] },
  { id: 'td', sample: 'feel', title: '-t / -d bilan tugaydi', rule: "2- va 3-shakl bir xil, oxiri \u2011t yoki \u2011d.", formula: ['A', 'B', 'B'] },
  { id: 'abb', sample: 'make', title: '2- va 3-shakl bir xil', rule: "O'tgan shakl va III shakl bir xil.", formula: ['A', 'B', 'B'] },
  { id: 'abc', sample: 'sing', title: 'Uchalasi har xil', rule: "Uchala shakl har xil — ko'pincha unli harf o'zgaradi.", formula: ['A', 'B', 'C'] },
  { id: 'n', sample: 'take', title: 'III shakl -n bilan', rule: "III shakl \u2011n yoki \u2011en bilan tugaydi.", formula: ['A', 'B', 'C'] },
];

export const GROUPS: VerbGroup[] = VERB_GROUP_LIST.map((g) => ({ ...g, topic: 'verbs' }));

export const ADJ_GROUPS: VerbGroup[] = [
  { id: 'adj-irr', topic: 'adj', sample: 'good', badge: '!', title: "Noto'g'rilar", rule: "Bu sifatlar qoidaga bo'ysunmaydi: \u2011er / \u2011est qo'shilmaydi, shakli butunlay o'zgaradi." },
  { id: 'adj-er', topic: 'adj', sample: 'tall', badge: '+er', title: '-er / -est', rule: "Qisqa sifatga \u2011er (qiyosiy) va \u2011est (orttirma) qo'shiladi." },
  { id: 'adj-e', topic: 'adj', sample: 'nice', badge: '+r', title: '-e bilan tugaydi', rule: "Oxiri \u2011e bo'lsa, faqat \u2011r va \u2011st qo'shiladi." },
  { id: 'adj-y', topic: 'adj', sample: 'happy', badge: 'y→i', title: 'y → i', rule: "Oxiridagi y o'rniga i yoziladi, keyin \u2011er yoki \u2011est qo'shiladi." },
  { id: 'adj-dbl', topic: 'adj', sample: 'big', badge: '+g', title: 'Undosh ikkilanadi', rule: "Unli + undosh bilan tugasa, oxirgi undosh ikkilanadi: big → bigger → biggest." },
  { id: 'adj-more', topic: 'adj', sample: 'beautiful', badge: 'more', title: 'more / most', rule: "Uzun sifatlarda so'z o'zgarmaydi — oldiga more va most qo'yiladi." },
];

/** «learnt/learned» → «learnt» */
export const first = (form: string) => form.split('/')[0];

export function groupOf(base: string, past: string, part: string): GroupId {
  const p = first(past);
  const q = first(part);
  if (base === p && p === q) return 'aaa';
  if (base === q && p !== base) return 'aba';
  // i → a → u (begin, drink, sing, swim): «-n» bilan tugasa ham — unli o'zgaradigan guruh
  if (base.includes('i') && p === base.replace('i', 'a') && q === base.replace('i', 'u')) return 'abc';
  if (p === q && /(ought|aught)$/.test(p)) return 'ought';
  if (p === q && /[td]$/.test(p) && !/(ood|ld|old)$/.test(p)) return 'td';
  if (p === q) return 'abb';
  if (q.endsWith('n')) return 'n';
  return 'abc';
}

export const VERBS: Verb[] = IRREGULAR.map(([base, past, part, uz]) => ({ key: base, topic: 'verbs', base, past, part, uz, group: groupOf(base, past, part) }));
export const ADJS: Verb[] = ADJECTIVES.map(([base, past, part, uz, group]) => ({ key: 'adj:' + base, topic: 'adj', base, past, part, uz, group }));
const BY_KEY = new Map([...VERBS, ...ADJS].map((v) => [v.key, v]));
/** Kalit bo'yicha (fe'l: «buy», sifat: «adj:good») */
export const verbByBase = (key: string) => BY_KEY.get(key);
export const groupById = (id: string) => [...GROUPS, ...ADJ_GROUPS].find((g) => g.id === id);
export const verbsOf = (id: GroupId) => [...VERBS, ...ADJS].filter((v) => v.group === id);

export const FORM_LABELS = ['HOZIR', "O'TGAN", 'III SHAKL'] as const;

/** Mavzu matnlari va ro'yxatlari */
export interface Topic {
  id: TopicId;
  title: string;
  /** «fe'l» / «sifat» */
  unit: string;
  labels: readonly [string, string, string];
  items: Verb[];
  groups: VerbGroup[];
  /** Tanishishdagi yorliq */
  newLabel: string;
  /** 2-qadam (bitta shaklni yozish) */
  pastStep: string;
  pastPrompt: string;
  writePrompt: string;
  pairStep: string;
  pairPrompt: string;
  search: string;
}

export const TOPICS: Record<TopicId, Topic> = {
  verbs: {
    id: 'verbs', title: "Noto'g'ri fe'llar", unit: "fe'l", labels: FORM_LABELS, items: VERBS, groups: GROUPS,
    newLabel: "YANGI FE'L", pastStep: "O'tgan shakl", pastPrompt: "O'TGAN SHAKLINI YOZING", writePrompt: 'SHAKLLARINI YOZING',
    pairStep: 'Juftlik', pairPrompt: 'CHALKASH JUFTLIK', search: "Fe'l yoki tarjima qidiring",
  },
  adj: {
    id: 'adj', title: 'Sifat darajalari', unit: 'sifat', labels: ['ODDIY', 'QIYOSIY', 'ORTTIRMA'], items: ADJS, groups: ADJ_GROUPS,
    newLabel: 'YANGI SIFAT', pastStep: 'Qiyosiy', pastPrompt: 'QIYOSIY SHAKLINI YOZING', writePrompt: 'DARAJALARINI YOZING',
    pairStep: "To'g'ri shakl", pairPrompt: "QAYSI BIRI TO'G'RI?", search: 'Sifat yoki tarjima qidiring',
  },
};
export const topicOf = (v: Verb) => TOPICS[v.topic];

export interface VerbSentence {
  form: 0 | 1 | 2;
  /** Gapdagi aynan shu shakl, kichik harfda (masalan «learnt») */
  word: string;
  before: string;
  after: string;
  /** To'liq gap (o'qish uchun) */
  text: string;
  uz: string;
}

/** 3 ta misol gapi: fe'lda hozirgi / o'tgan / III shakl, sifatda oddiy / qiyosiy / orttirma */
export function sentencesOf(v: Verb): VerbSentence[] {
  const ex = v.topic === 'adj' ? ADJ_EXAMPLES[v.base] : VERB_EXAMPLES[v.base];
  if (!ex) return [];
  return ex.map(([en, uz], i) => {
    const m = /^(.*?)\*(.+?)\*(.*)$/.exec(en);
    const before = m ? m[1] : en;
    const word = m ? m[2].toLowerCase() : '';
    const after = m ? m[3] : '';
    const shown = m ? m[2] : '';
    return { form: i as 0 | 1 | 2, word, before, after, text: before + shown + after, uz };
  });
}

/** Shakllar (o'qish uchun): «buy, bought, bought» */
export const formsOf = (v: Verb) => [v.base, first(v.past), first(v.part)];

/** -ing shakli (chalg'ituvchi uchun): make → making, burn → burning */
export const ingOf = (base: string) => (base.endsWith('e') && base !== 'be' ? base.slice(0, -1) : base) + 'ing';

/** Qoidali qilib xato yasash: buy → buyed, make → maked */
export function regularOf(base: string): string {
  if (base.endsWith('e')) return base + 'd';
  return base + 'ed';
}

/** Bo'laklar: o'tgan shaklni 2–3 qismga bo'lish va chalg'ituvchi bo'laklar */
export function chunksOf(v: Verb): { target: string; parts: string[]; extra: string[] } {
  const target = first(v.past);
  let k = 0;
  while (k < v.base.length && k < target.length && v.base[k] === target[k]) k++;
  k = Math.max(1, Math.min(k, target.length - 2));
  const head = target.slice(0, k);
  const rest = target.slice(k);
  const parts = rest.length > 2 && /[tdn]$/.test(rest) ? [head, rest.slice(0, -1), rest.slice(-1)] : [head, rest];
  const extra: string[] = [];
  const add = (s: string) => { if (s && !parts.includes(s) && !extra.includes(s)) extra.push(s); };
  if (rest.includes('ough')) add('augh');
  else if (rest.includes('augh')) add('ough');
  add(v.base.slice(head.length) || 'e');
  add('ed');
  return { target, parts: parts.filter(Boolean), extra: extra.slice(0, 2) };
}

/** Bir-biriga o'xshash, chalkashtiriladigan fe'llar */
const CONFUSE: Record<string, string> = {
  buy: 'bring', bring: 'buy', think: 'teach', teach: 'think', catch: 'teach', fight: 'find', find: 'fight',
  fall: 'feel', feel: 'fall', lie: 'lay', lay: 'lie', lend: 'leave', leave: 'lend', send: 'spend', spend: 'send',
  sell: 'tell', tell: 'sell', rise: 'ride', ride: 'rise', wake: 'wear', wear: 'wake', feed: 'feel',
};

function close(a: string, b: string): boolean {
  if (a === b) return false;
  if (Math.abs(a.length - b.length) > 2) return false;
  let diff = 0;
  for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) diff++;
  return diff <= 2;
}

export interface VerbPair {
  sentence: VerbSentence;
  answer: string;
  other: string;
  /** Javob uchun izoh: «brought — olib keldi» */
  answerNote: string;
  otherNote: string;
}

/** «Juftlik» mashqi: o'tgan shakl va unga o'xshash shakl (drank/drunk, bought/brought). Yo'q bo'lsa — null. */
export function pairOf(v: Verb): VerbPair | null {
  const s = sentencesOf(v)[1];
  if (!s) return null;
  if (v.topic === 'adj') {
    // O'quvchilarning haqiqiy xatosi: «more taller», «more better», «biger», «happyer», «beautifuler»
    return { sentence: s, answer: s.word, other: adjWrong(v)[0], answerNote: 'qiyosiy daraja', otherNote: 'bunday deyilmaydi' };
  }
  const p = first(v.past);
  const q = first(v.part);
  if (p !== q && close(p, q)) {
    return { sentence: s, answer: s.word, other: q, answerNote: "o'tgan shakl", otherNote: 'III shakl' };
  }
  const partner = CONFUSE[v.base] ? verbByBase(CONFUSE[v.base]) : undefined;
  if (partner) {
    const o = first(partner.past);
    if (o !== s.word) return { sentence: s, answer: s.word, other: o, answerNote: `${v.base} · ${v.uz}`, otherNote: `${partner.base} · ${partner.uz}` };
  }
  return null;
}

/** Gaplarni to'ldirish uchun so'zlar: 3 ta javob + 1–2 chalg'ituvchi */
export function chipsOf(v: Verb): string[] {
  const s = sentencesOf(v);
  const chips = s.map((x) => x.word);
  if (v.topic === 'adj') {
    for (const w of adjWrong(v)) if (!chips.includes(w)) chips.push(w);
    return chips;
  }
  const reg = regularOf(v.base);
  // burn → burned to'g'ri javob bo'lsa, chalg'ituvchi sifatida -ing shakli qo'yiladi
  chips.push(chips.includes(reg) ? ingOf(v.base) : reg);
  const pair = pairOf(v);
  if (pair && !chips.includes(pair.other)) chips.push(pair.other);
  return chips;
}

/** Javob to'g'rimi: aynan gapdagi so'z yoki shu shaklning boshqa varianti (learnt/learned) */
export function formOk(v: Verb, form: 0 | 1 | 2, answer: string, expected: string): boolean {
  const a = answer.trim().toLowerCase().replace(/\s+/g, ' ').replace(v.topic === 'adj' && form === 2 ? /^the / : /^$/, '');
  if (a === expected.toLowerCase()) return true;
  const full = [v.base, v.past, v.part][form];
  return full.split('/').some((f) => f.toLowerCase() === a);
}

export type VerbStatus = 'new' | 'learning' | 'learned';

export function verbStatus(card: Card | undefined): VerbStatus {
  if (!card) return 'new';
  if (card.state === 'mastered' || (card.stage >= 1 && card.state !== 'relearning')) return 'learned';
  return 'learning';
}

/** Qidiruv: shakllar va tarjima bo'yicha */
export function searchVerbs(q: string, topic: TopicId = 'verbs'): Verb[] {
  const t = q.trim().toLowerCase();
  if (!t) return [];
  const hit = (v: Verb) => [v.base, ...v.past.split('/'), ...v.part.split('/')].some((f) => f.includes(t)) || v.uz.toLowerCase().includes(t);
  return TOPICS[topic].items.filter(hit).sort((a, b) => Number(!a.base.startsWith(t)) - Number(!b.base.startsWith(t)));
}

export interface VerbStats {
  /** Boshlangan (kartasi bor) fe'llar */
  started: number;
  /** 7+ kun yodda turganlar */
  strong: number;
  /** Hali o'sayotganlar */
  growing: number;
  /** «Qiyinlar»dagilar */
  hard: number;
  /** Oxirgi 7 kunda o'rganilganlar */
  week: number;
  /** Oxirgi 30 javob aniqligi, % (10 tadan kam javob bo'lsa — null) */
  accuracy: number | null;
  /** Eng ko'p xato qilingan fe'l */
  hardest?: Verb;
}

export function verbStats(cards: Record<string, Card>, mistakes: Record<string, number>, answers: [number, string, boolean][], today: number, topic: TopicId = 'verbs'): VerbStats {
  const mine = (k: string) => BY_KEY.get(k)?.topic === topic;
  let strong = 0, growing = 0, hard = 0, week = 0;
  for (const c of Object.values(cards)) {
    if (!mine(c.wordId)) continue;
    if (mistakes[c.wordId]) hard++;
    else if (c.state === 'mastered' || c.stage >= 2) strong++;
    else growing++;
    if (c.learnedOn != null && c.learnedOn > today - 7) week++;
  }
  const last = answers.filter((a) => mine(a[1])).slice(-30);
  const accuracy = last.length >= 10 ? Math.round((last.filter((a) => a[2]).length / last.length) * 100) : null;
  const top = Object.entries(mistakes).filter(([b]) => mine(b)).sort((a, b) => b[1] - a[1])[0];
  return { started: strong + growing + hard, strong, growing, hard, week, accuracy, hardest: top ? BY_KEY.get(top[0]) : undefined };
}

/** Bo'lim dashbordidagi «Bugungi vazifa» bandi */
export interface TopicTask {
  id: 'review' | 'learn' | 'hard';
  done: boolean;
  /** review: vaqti kelganlar; learn: bugun o'rganiladigan yangi; hard: qiyinlar soni */
  count: number;
  /** learn: navbatdagi guruh va undagi yangi elementlar */
  group?: VerbGroup;
  sample?: string[];
}

export const DAILY_NEW = 5;

/**
 * Bo'lim uchun bugungi 1–3 ta vazifa:
 *   takrorlash (bo'limda o'rganilgan narsa bo'lsa) — vaqti kelganlar qolmasa bajarilgan;
 *   yangi 5 ta (yangi qolgan bo'lsa) — bugun 5 tasi o'rganilsa bajarilgan;
 *   qiyinlar (qiyin bo'lsa) — bugun ilgari xato qilingan birortasiga to'g'ri javob berilsa bajarilgan.
 */
export function topicTasks(topic: TopicId, cards: Record<string, Card>, mistakes: Record<string, number>, answers: [number, string, boolean][], today: number): TopicTask[] {
  const t = TOPICS[topic];
  const mine = (k: string) => BY_KEY.get(k)?.topic === topic;
  const own = Object.values(cards).filter((c) => mine(c.wordId));
  const out: TopicTask[] = [];
  // Takrorlash — faqat vaqti kelganlari bo'lsa (tugagach ro'yxatdan chiqadi)
  const due = own.filter((c) => isDue(c, today)).length;
  if (due) out.push({ id: 'review', done: false, count: due });
  const learnedToday = own.filter((c) => c.learnedOn === today).length;
  const group = t.groups.find((g) => verbsOf(g.id).some((v) => !cards[v.key]));
  if (group || learnedToday) {
    const fresh = group ? verbsOf(group.id).filter((v) => !cards[v.key]) : [];
    out.push({ id: 'learn', done: !group || learnedToday >= DAILY_NEW, count: Math.min(DAILY_NEW, fresh.length), group, sample: fresh.slice(0, 3).map((v) => v.base) });
  }
  const hard = Object.keys(mistakes).filter((k) => mine(k) && mistakes[k] > 0).length;
  const wrongBefore = new Set<string>();
  let hardDone = false;
  for (const [d, k, ok] of answers) {
    if (!mine(k)) continue;
    if (d === today && ok && wrongBefore.has(k)) hardDone = true;
    if (!ok) wrongBefore.add(k);
  }
  if (hard || hardDone) out.push({ id: 'hard', done: hardDone, count: hard });
  return out;
}

/**
 * Sifat guruhiga mos «haqiqiy» xato shakllar (chalg'ituvchi va «To'g'ri shakl» mashqi uchun):
 *   tall → more taller · nice → nicer o'rniga niceer · happy → happyer · big → biger · good → more better · beautiful → beautifuler
 */
export function adjWrong(v: Verb): string[] {
  const b = v.base;
  const c = first(v.past);
  switch (v.group) {
    case 'adj-irr': return c === 'more' ? [b + 'er', b + 'est'] : ['more ' + c, b + 'er'];
    case 'adj-er': return ['more ' + c, 'more ' + b];
    case 'adj-e': return [b + 'er', 'more ' + c];
    case 'adj-y': return [b + 'er', b + 'est'];
    case 'adj-dbl': return [b + 'er', b + 'est'];
    default: return [b + 'er', b + 'est'];
  }
}

/** Yozilgan javob: «learnt/learned» dan biri; orttirma darajada «the» bilan yozilsa ham qabul */
export function typedOk(v: Verb, form: 1 | 2, typed: string): boolean {
  const t = v.topic === 'adj' && form === 2 ? typed.trim().replace(/^the\s+/i, '') : typed;
  const expected = form === 1 ? v.past : v.part;
  const n = normalize(t);
  return !!n && (expected.split('/').some((f) => normalize(f) === n) || normalize(expected) === n);
}

/** «QIYOSIY SHAKLINI YOZING» → «Qiyosiy shaklini yozing» (III saqlanadi) */
export const sentenceCase = (s: string) => (s.charAt(0) + s.slice(1).toLowerCase()).replace(/\biii\b/gi, 'III');

/** O'zbekcha ko'prik: baland → balandroq → eng baland */
export function uzDegrees(v: Verb): [string, string, string] {
  const w = v.uz.split(',')[0].replace(/\s*\(.*?\)/g, '').trim();
  return [w, w + 'roq', 'eng ' + w];
}

/** Xato bo'lganda: qaysi qoida va shu guruhdan 2–3 ta misol */
export function whyOf(v: Verb): { badge: string; title: string; rule: string; examples: string[] } {
  const g = groupById(v.group)!;
  const others = verbsOf(v.group).filter((x) => x.key !== v.key);
  const examples = v.topic === 'adj'
    ? others.slice(0, 3).map((x) => `${x.base} → ${first(x.past)}`)
    : others.slice(0, 2).map((x) => `${x.base} · ${first(x.past)} · ${first(x.part)}`);
  return { badge: g.badge ?? (g.formula ?? []).join('‑'), title: g.title, rule: g.rule, examples };
}
