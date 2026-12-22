import { ADJ_EXAMPLES, ADJECTIVES, type AdjGroupId } from '../data/adjectives';
import { IRREGULAR } from '../data/irregular';
import { PARTICLE_RULE, PHRASAL, PV_EXAMPLES, PV_NOT, PV_REL, type PvGroupId } from '../data/phrasal';
import { PR_EXAMPLES, PREPS, type PrGroupId, type PrScene } from '../data/prepositions';
import { VERB_EXAMPLES } from '../data/verbExamples';
import { VERB_NEG } from '../data/verbNeg';
import { isDue, normalize, type Card } from './srs';

/**
 * Uch shaklli mavzular: noto'g'ri fe'llar (buy · bought · bought) va sifat darajalari (good · better · best).
 * Ikkalasi bir xil tuzilishda: guruhlar, 3 ta gap, mashq, takrorlash. Fe'l kaliti — asos («buy»), sifatniki — «adj:good».
 */

export type TopicId = 'verbs' | 'adj' | 'pv' | 'pr';
export type GroupId = 'top' | 'aaa' | 'ought' | 'aba' | 'td' | 'abb' | 'abc' | 'n' | AdjGroupId | PvGroupId | PrGroupId;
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
  /** Mavzu guruhlarida: belgi (Feather) va rang — yorliq o'rniga */
  icon?: 'star' | 'sun' | 'home' | 'navigation' | 'calendar' | 'heart';
  tint?: 'amber' | 'blue' | 'lime' | 'purple' | 'peach';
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

/** Eng ko'p ishlatiladigan 20 ta fe'l (ko'p ishlatilishi tartibida): yangi foydalanuvchi shulardan boshlaydi. Har biri o'z guruhida ham turadi. */
export const TOP_VERBS = ['be', 'have', 'do', 'go', 'say', 'get', 'make', 'know', 'think', 'take', 'see', 'come', 'give', 'find', 'tell', 'feel', 'leave', 'put', 'keep', 'let'];
export const TOP_GROUP: VerbGroup = { id: 'top', topic: 'verbs', sample: 'go', icon: 'star', tint: 'lime', title: 'Eng kerakli 20 ta', rule: "Har kuni eng ko'p ishlatiladigan fe'llar. Shulardan boshlang." };

export const ADJ_GROUPS: VerbGroup[] = [
  { id: 'adj-irr', topic: 'adj', sample: 'good', badge: '!', title: "Noto'g'rilar", rule: "Bu sifatlar qoidaga bo'ysunmaydi: \u2011er / \u2011est qo'shilmaydi, shakli butunlay o'zgaradi." },
  { id: 'adj-er', topic: 'adj', sample: 'tall', badge: '+er', title: '-er / -est', rule: "Qisqa sifatga \u2011er (qiyosiy) va \u2011est (orttirma) qo'shiladi." },
  { id: 'adj-e', topic: 'adj', sample: 'nice', badge: '+r', title: '-e bilan tugaydi', rule: "Oxiri \u2011e bo'lsa, faqat \u2011r va \u2011st qo'shiladi." },
  { id: 'adj-y', topic: 'adj', sample: 'happy', badge: 'y→i', title: 'y → i', rule: "Oxiridagi y o'rniga i yoziladi, keyin \u2011er yoki \u2011est qo'shiladi." },
  { id: 'adj-dbl', topic: 'adj', sample: 'big', badge: '+g', title: 'Undosh ikkilanadi', rule: "Unli + undosh bilan tugasa, oxirgi undosh ikkilanadi: big → bigger → biggest." },
  { id: 'adj-more', topic: 'adj', sample: 'beautiful', badge: 'more', title: 'more / most', rule: "Uzun sifatlarda so'z o'zgarmaydi — oldiga more va most qo'yiladi." },
];

/** Phrasal verbs: mavzu bo'yicha guruhlar — bitta guruhda kichik so'zlar aralash */
export const PV_GROUPS: VerbGroup[] = [
  { id: 'pv-day', topic: 'pv', sample: 'get up', icon: 'sun', tint: 'amber', title: 'Kun tartibi', rule: "Har kungi ishlar: turish, kiyinish, ko'chaga chiqish, qaytib kelish." },
  { id: 'pv-home', topic: 'pv', sample: 'turn on', icon: 'home', tint: 'blue', title: 'Uy va texnika', rule: "Uyda va texnika bilan: yoqish, o'chirish, ovozni balandlatish, yig'ishtirish." },
  { id: 'pv-trip', topic: 'pv', sample: 'get on', icon: 'navigation', tint: 'lime', title: "Yo'l va safar", rule: "Yo'lda: transportga chiqish va tushish, yo'lga chiqish, davom etish." },
  { id: 'pv-work', topic: 'pv', sample: 'put off', icon: 'calendar', tint: 'purple', title: 'Reja va ish', rule: "Reja va ish: keyinga qoldirish, bekor qilish, bilib olish, hal qilish." },
  { id: 'pv-people', topic: 'pv', sample: 'give up', icon: 'heart', tint: 'peach', title: "Odamlar va his-tuyg'ular", rule: "Odamlar va his-tuyg'ular: tinchlanish, g'amxo'rlik, voz kechish." },
];

/** Predloglar: ma'nosi bo'yicha guruhlar */
export const PR_GROUPS: VerbGroup[] = [
  { id: 'pr-place', topic: 'pr', sample: 'in', badge: 'in', title: 'Joy — qayerda?', rule: "Narsa qayerda turibdi: ichida, ustida, ostida, yonida. O'zbekchada bu qo'shimcha (-da) yoki so'z oxirida (ustida), inglizchada — oldinda: on the table." },
  { id: 'pr-move', topic: 'pr', sample: 'into', badge: 'into', title: 'Harakat — qayerga?', rule: "Qayerga yoki qayerdan harakat: ichiga, ustiga, orqali, bo'ylab. Joyida tursa — in / on, harakat bo'lsa — into / onto." },
  { id: 'pr-time', topic: 'pr', sample: 'at-t', badge: 'at', title: 'Vaqt — qachon?', rule: "Kichik vaqtdan kattasiga: at — soat (at 7), on — kun (on Monday), in — oy, yil, fasl (in May)." },
  { id: 'pr-other', topic: 'pr', sample: 'with', badge: 'with', title: 'Boshqalar', rule: "Bilan, -siz, haqida, uchun: with, without, about, for. Har birini gap ichida yodlang." },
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
export const PVS: Verb[] = PHRASAL.map(([base, past, part, uz, , group]) => ({ key: 'pv:' + base, topic: 'pv', base, past, part, uz, group }));
/** Predlog: key «pr:in», base — ko'rinadigan predlog («in»), past/part — bo'sh */
export const PRS: Verb[] = PREPS.map(([id, base, uz, group]) => ({ key: 'pr:' + id, topic: 'pr', base, past: '', part: '', uz, group }));
const PR_INFO = new Map(PREPS.map(([id, , , , note, wrong, scene]) => [id, { note, wrong, scene }]));
/** «pr:at-t» → «at-t» (misollar va rasm kaliti) */
export const prId = (v: Verb) => v.key.slice(3);
/** Predlog qoidasi (bir gap), chalg'ituvchilari va rasmi */
export const prInfo = (v: Verb) => PR_INFO.get(prId(v)) ?? { note: '', wrong: ['in', 'on', 'at'] as [string, string, string], scene: undefined as PrScene | undefined };
const PV_LIT = new Map(PHRASAL.map(([base, , , , lit]) => [base, lit]));
/** «give up» → «bermoq + yuqoriga» (so'zma-so'z — ataylab noto'g'ri) */
export const literalOf = (v: Verb) => (v.topic === 'pv' ? PV_LIT.get(v.base) ?? '' : '');
const ALL = [...VERBS, ...ADJS, ...PVS, ...PRS];
const BY_KEY = new Map(ALL.map((v) => [v.key, v]));
/** Kalit bo'yicha (fe'l: «buy», sifat: «adj:good», ibora: «pv:give up») */
export const verbByBase = (key: string) => BY_KEY.get(key);
export const groupById = (id: string) => [TOP_GROUP, ...GROUPS, ...ADJ_GROUPS, ...PV_GROUPS, ...PR_GROUPS].find((g) => g.id === id);

/** Guruh ichidagi bo'lak: shakllari bir xil ohangda o'zgaradigan fe'llar (blew, knew, grew) */
export interface SoundSet {
  title: string;
  /** Kichik eslatma (o'qilishi boshqacha bo'lsa) */
  note?: string;
  bases: string[];
  /** Rang bilan ajratiladigan joy: o'tgan shaklda va III shaklda */
  past?: RegExp;
  part?: RegExp;
}

const SOUNDS: Partial<Record<GroupId, SoundSet[]>> = {
  ought: [{ title: '', bases: [], past: /(ought|aught)$/, part: /(ought|aught)$/ }],
  td: [
    { title: '-ept, -elt, -eft', bases: ['keep', 'sleep', 'feel', 'mean', 'dream', 'leave'], past: /e[a-z]*t$/, part: /e[a-z]*t$/ },
    { title: '-d → -t', bases: ['send', 'spend', 'lend', 'build'], past: /t$/, part: /t$/ },
    { title: '-aid', note: "said — /sed/ deb o'qiladi", bases: ['pay', 'lay', 'say'], past: /aid$/, part: /aid$/ },
    { title: '-ed, -et', bases: ['feed', 'lead', 'meet'], past: /e[dt]$/, part: /e[dt]$/ },
    { title: '-ot', bases: ['get', 'shoot'], past: /ot$/, part: /ot$/ },
    { title: '-rnt', bases: ['burn', 'learn'], past: /rnt$/, part: /rnt$/ },
  ],
  abb: [
    { title: '-old', bases: ['sell', 'tell'], past: /old$/, part: /old$/ },
    { title: '-ood', bases: ['stand', 'understand'], past: /ood$/, part: /ood$/ },
    { title: '-ung, -ug', bases: ['hang', 'dig'], past: /u[ng]+$/, part: /u[ng]+$/ },
  ],
  abc: [{ title: 'i → a → u', bases: ['begin', 'drink', 'ring', 'sing', 'sink', 'swim'], past: /a/, part: /u/ }],
  n: [
    { title: '-ew, -own', bases: ['blow', 'know', 'grow', 'throw', 'fly', 'draw'], past: /ew$/, part: /(own|awn)$/ },
    { title: '-o-, -en', bases: ['speak', 'break', 'steal', 'choose', 'freeze', 'wake', 'forget'], past: /o(?=[klszt]e?$)/, part: /en$/ },
    { title: 'i → o, -en', bases: ['drive', 'ride', 'rise', 'write'], past: /o(?=[a-z]e$)/, part: /en$/ },
    { title: '-ook, -aken', bases: ['take', 'shake'], past: /ook$/, part: /aken$/ },
    { title: '-ave, -iven', bases: ['give', 'forgive'], past: /ave$/, part: /iven$/ },
    { title: '-ore, -orn', bases: ['wear', 'tear'], past: /ore$/, part: /orn$/ },
  ],
};
/** Hech qaysi bo'lakka tushmaganlar */
const REST = 'Boshqalari';

export interface Section { title: string; note?: string; verbs: Verb[]; past?: RegExp; part?: RegExp }

/** Guruhni ohangdosh bo'laklarga ajratish; bo'laksiz guruh — bitta nomsiz bo'lak */
export function sectionsOf(id: GroupId): Section[] {
  const all = id === 'top' ? TOP_VERBS.map((b) => BY_KEY.get(b)!) : ALL.filter((v) => v.group === id);
  const sets = SOUNDS[id];
  if (!sets) return [{ title: '', verbs: all }];
  if (!sets[0].bases.length) return [{ ...sets[0], verbs: all }];
  const used = new Set(sets.flatMap((s) => s.bases));
  const rest = all.filter((v) => !used.has(v.base));
  return [...sets.map((s) => ({ ...s, verbs: s.bases.map((b) => BY_KEY.get(b)!) })), ...(rest.length ? [{ title: REST, verbs: rest }] : [])];
}

/** Guruhdagi fe'llar; ohangdoshlar yonma-yon (o'rganish ham shu tartibda boradi) */
const LISTS = new Map<GroupId, Verb[]>();
export function verbsOf(id: GroupId): Verb[] {
  let list = LISTS.get(id);
  if (!list) { list = sectionsOf(id).flatMap((s) => s.verbs); LISTS.set(id, list); }
  return list;
}
/** Shu fe'lning ohangdoshlari (bo'lmasa — butun guruh) */
const matesOf = (v: Verb) => sectionsOf(v.group).find((s) => s.title !== REST && s.verbs.includes(v))?.verbs ?? verbsOf(v.group);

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
  /** «Fe'llar» / «Sifatlar» / «Iboralar» */
  plural: string;
}

export const TOPICS: Record<TopicId, Topic> = {
  verbs: {
    id: 'verbs', title: "Noto'g'ri fe'llar", unit: "fe'l", labels: FORM_LABELS, items: VERBS, groups: [TOP_GROUP, ...GROUPS],
    newLabel: "YANGI FE'L", pastStep: "O'tgan shakl", pastPrompt: "O'TGAN SHAKLINI YOZING", writePrompt: 'SHAKLLARINI YOZING',
    pairStep: 'Juftlik', pairPrompt: 'CHALKASH JUFTLIK', search: "Fe'l yoki tarjima qidiring", plural: "Fe'llar",
  },
  adj: {
    id: 'adj', title: 'Sifat darajalari', unit: 'sifat', labels: ['ODDIY', 'QIYOSIY', 'ORTTIRMA'], items: ADJS, groups: ADJ_GROUPS,
    newLabel: 'YANGI SIFAT', pastStep: 'Qiyosiy', pastPrompt: 'QIYOSIY SHAKLINI YOZING', writePrompt: 'DARAJALARINI YOZING',
    pairStep: "To'g'ri shakl", pairPrompt: "QAYSI BIRI TO'G'RI?", search: 'Sifat yoki tarjima qidiring', plural: 'Sifatlar',
  },
  pv: {
    id: 'pv', title: 'Phrasal verbs', unit: 'ibora', labels: FORM_LABELS, items: PVS, groups: PV_GROUPS,
    newLabel: 'YANGI IBORA', pastStep: "O'tgan shakl", pastPrompt: "O'TGAN SHAKLINI YOZING", writePrompt: 'IBORANI YOZING',
    pairStep: 'Tanlash', pairPrompt: 'QAYSI BIRI MOS?', search: 'Ibora yoki tarjima qidiring', plural: 'Iboralar',
  },
  pr: {
    id: 'pr', title: 'Predloglar', unit: 'predlog', labels: FORM_LABELS, items: PRS, groups: PR_GROUPS,
    newLabel: 'YANGI PREDLOG', pastStep: 'Tanlash', pastPrompt: "BO'SH JOYNI TO'LDIRING", writePrompt: "BO'SH JOYNI TO'LDIRING",
    pairStep: 'Tanlash', pairPrompt: "BO'SH JOYNI TO'LDIRING", search: 'Predlog yoki tarjima qidiring', plural: 'Predloglar',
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
  const ex = v.topic === 'adj' ? ADJ_EXAMPLES[v.base] : v.topic === 'pv' ? PV_EXAMPLES[v.base] : v.topic === 'pr' ? PR_EXAMPLES[prId(v)] : VERB_EXAMPLES[v.base];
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
  if (v.topic === 'pv' || v.topic === 'pr') return null;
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

/** «To'g'ri shaklni tanlang» mashqi: ishora so'z (didn't / yesterday / have) qaysi shakl kerakligini bildiradi */
export type FormKind = 'did' | 'past' | 'part';
export interface FormTask {
  kind: FormKind;
  sentence: VerbSentence;
  /** Gapdagi ishora so'z («didn't») — ostiga chiziladi */
  cue: string;
  answer: string;
  options: string[];
  /** Xato bo'lganda uch qatorli jadval: ishora → shakl, gap */
  table: { kind: FormKind; cue: string; form: string; text: string }[];
}

const CUES: Record<FormKind, RegExp> = {
  did: /\bdid(n't)?\b/i,
  past: /\b(yesterday('s)?|last (night|week|weekend|month|year|summer|winter|sunday)|an hour ago|this morning)\b/i,
  part: /\b(have|has)(n't)?\b/i,
};
const cueIn = (s: VerbSentence, k: FormKind) => (s.before.match(CUES[k]) ?? s.after.match(CUES[k]))?.[0] ?? '';

function negOf(v: Verb): VerbSentence | null {
  const m = /^(.*?)\*(.+?)\*(.*)$/.exec(VERB_NEG[v.base]?.[0] ?? '');
  return m ? { form: 0, word: m[2], before: m[1], after: m[3], text: m[1] + m[2] + m[3], uz: VERB_NEG[v.base][1] } : null;
}

/** Fe'l uchun mashq; uchala shakli bir xil fe'llar va «be» uchun — null. `pick` — navbat: did → past → part */
export function formTask(v: Verb, pick = 0): FormTask | null {
  if (v.topic !== 'verbs') return null;
  const neg = negOf(v);
  const [, past, part] = sentencesOf(v);
  if (!neg || !past || !part) return null;
  const by: Record<FormKind, VerbSentence> = { did: neg, past, part };
  const order: FormKind[] = ['did', 'past', 'part'];
  // O'tgan zamonga ishora (yesterday…) bo'lmagan gap berilmaydi: javob bir ma'noli bo'lsin
  const kind = [order[pick % 3], 'did' as FormKind].find((k) => cueIn(by[k], k))!;
  const sentence = by[kind];
  const forms = [v.base, kind === 'past' ? past.word : first(v.past), kind === 'part' ? part.word : first(v.part)];
  const full = [v.base, ...v.past.split('/'), ...v.part.split('/')];
  // burnt / burned — ikkalasi ham to'g'ri bo'lsa, bittasi qoladi
  const valid = kind === 'did' ? [v.base] : (kind === 'past' ? v.past : v.part).split('/');
  const uniq = [...new Set(forms)].filter((f) => f === sentence.word || !valid.includes(f));
  const reg = regularOf(v.base);
  if (uniq.length < 3) uniq.push(full.includes(reg) ? ingOf(v.base) : reg);
  const row = (k: FormKind) => ({ kind: k, cue: k === 'did' ? 'did, didn\'t' : k === 'part' ? 'have, has' : (cueIn(past, 'past') || "o'tgan vaqt").toLowerCase(), form: by[k].word, text: by[k].text });
  return { kind, sentence, cue: cueIn(sentence, kind), answer: sentence.word, options: uniq, table: order.map(row) };
}

/** Juftlikdagi ikkinchi shakl shu fe'lning o'ziniki (drank / drunk) — buni «To'g'ri shaklni tanlang» mashqi ham o'rgatadi */
export const ownPair = (v: Verb) => v.topic === 'verbs' && pairOf(v)?.otherNote === 'III shakl';

/** Gaplarni to'ldirish uchun so'zlar: 3 ta javob + 1–2 chalg'ituvchi */
export function chipsOf(v: Verb): string[] {
  const s = sentencesOf(v);
  const chips = s.map((x) => x.word);
  if (v.topic === 'adj') {
    for (const w of adjWrong(v)) if (!chips.includes(w)) chips.push(w);
    return chips;
  }
  if (v.topic === 'pr') return chips;
  if (v.topic === 'pv') {
    // Xuddi shu fe'l, lekin boshqa kichik so'z bilan: «gave up» o'rniga «gave out»
    const [verbPart] = splitPhrase(first(v.past), v);
    const other = particleChoices(v, 1)[0];
    const wrong = `${verbPart} ${other}`;
    if (!chips.includes(wrong)) chips.push(wrong);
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
  const g = groupById(v.group);
  if (!g) return { badge: v.base, title: v.base, rule: '', examples: [] };
  const others = (v.topic === 'verbs' ? matesOf(v) : verbsOf(v.group)).filter((x) => x.key !== v.key);
  if (v.topic === 'pr') {
    const note = prInfo(v).note;
    return { badge: v.base, title: `${v.base} — ${v.uz}`, rule: note || g.rule, examples: [] };
  }
  if (v.topic === 'pv') {
    const p = particleOf(v);
    const rel = pvRelated(v).map((r) => `${r.verb.base} — ${r.verb.uz.split(/[,;]/)[0]}`);
    return { badge: p, title: `${v.base} — ${v.uz.split(/[;]/)[0]}`, rule: PARTICLE_RULE[p] ?? g.rule, examples: rel.slice(0, 2) };
  }
  const examples = v.topic === 'adj'
    ? others.slice(0, 3).map((x) => `${x.base} → ${first(x.past)}`)
    : others.slice(0, 2).map((x) => `${x.base} · ${first(x.past)} · ${first(x.part)}`);
  return { badge: g.badge ?? (g.formula ?? []).join('‑'), title: g.title, rule: g.rule, examples };
}

// ——— Phrasal verbs ———

/** Ibora qaysi kichik so'z bilan: «give up» → «up», «run out of» → «out of», «look forward to» → «forward to» */
export const particleOf = (v: Verb) => v.base.split(' ').slice(1).join(' ');

/** Iborani fe'l va kichik so'zga ajratish (shaklda ham): «gave up» → ["gave", "up"] */
export function splitPhrase(phrase: string, v: Verb): [string, string] {
  const n = particleOf(v).split(' ').length;
  const w = phrase.split(' ');
  return [w.slice(0, w.length - n).join(' '), w.slice(w.length - n).join(' ')];
}

const PARTICLES = ['up', 'down', 'on', 'off', 'out', 'in', 'back', 'away', 'over', 'for', 'after'];
const PV_BASES = new Set(PHRASAL.map((r) => r[0]));

/** Chalg'ituvchi kichik so'zlar: o'zinikidan boshqa, iboraning birinchi so'zi bilan to'qnashmaydigan (n tagacha) */
export function particleChoices(v: Verb, n = 3): string[] {
  const own = particleOf(v);
  const head = own.split(' ')[0];
  // Barqaror tartib: har ibora uchun bir xil chalg'ituvchilar (kalitdan hisoblangan siljish)
  let h = 0;
  for (const ch of v.base) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  // Shu fe'l bilan boshqa haqiqiy ibora hosil qiladigan so'z (turn on → off, up, down) va qo'lda belgilanganlar (throw away → out) chalg'ituvchi bo'lmaydi
  const verb = v.base.split(' ')[0];
  const pool = PARTICLES.filter((p) => p !== head && !PV_BASES.has(`${verb} ${p}`) && !(PV_NOT[v.base] ?? []).includes(p));
  const score = (p: string) => { let x = h; for (const ch of p) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
  return [...pool].sort((a, b) => score(a) - score(b)).slice(0, n);
}

export interface ParticleTask {
  sentence: VerbSentence;
  /** Gapdagi fe'l qismi («turned») — u ko'rinib turadi */
  verbPart: string;
  answer: string;
  options: string[];
}

/** «Qaysi biri mos?» mashqi: gapda fe'l ko'rinadi, kichik so'z bo'sh — 4 ta variantdan tanlanadi */
export function particleTask(v: Verb, form: 0 | 1 | 2 = 1): ParticleTask | null {
  const s = sentencesOf(v)[form] ?? sentencesOf(v)[0];
  if (!s) return null;
  const [verbPart, answer] = splitPhrase(s.word, v);
  return { sentence: s, verbPart, answer, options: [answer, ...particleChoices(v, 3)] };
}

/** Iborani yozib eslash: «give up» (katta-kichik harf, ortiqcha bo'shliq hisobga olinmaydi) */
export const phraseOk = (v: Verb, typed: string) => !!normalize(typed) && normalize(typed) === normalize(v.base);

// ——— Predloglar ———

/** Predloglarning rasmli to'plami (rasm → so'z va so'z → rasm mashqlari uchun) */
export const PR_SCENES = PRS.filter((v) => prInfo(v).scene);
export const sceneOf = (v: Verb) => prInfo(v).scene;

export interface PrepTask {
  sentence: VerbSentence;
  answer: string;
  options: string[];
}

/**
 * «Bo'sh joyni to'ldiring»: 2- yoki 3-gap (1-gap — tanishish/rasm gapi), javob + 3 ta chalg'ituvchi.
 * Chalg'ituvchilar ma'lumotda qo'lda tanlangan: shu gaplarga aniq mos kelmaydi.
 */
export function prepTask(v: Verb, pick = 1): PrepTask | null {
  const all = sentencesOf(v);
  const s = all.length > 1 ? all[1 + (pick % (all.length - 1))] : all[0];
  if (!s) return null;
  return { sentence: s, answer: s.word, options: [s.word, ...prInfo(v).wrong.filter((w) => w !== s.word)].slice(0, 4) };
}

/** Rasmda bir-biridan ajratish qiyin juftlar — bitta savolda birga chiqmaydi */
const CLASH: Record<string, string[]> = { near: ['next to'], 'next to': ['near'], under: ['below'], below: ['under'] };
/** Shu predlog bilan bitta savolga tushishi mumkin bo'lgan rasmlilar: o'z guruhidan (joy yoki harakat), chalkash juftsiz */
const sceneMates = (v: Verb) => PR_SCENES.filter((x) => x.key !== v.key && x.group === v.group && !(CLASH[v.base] ?? []).includes(x.base));

/** Rasm → so'z: rasmdagi predlog + shu guruhdagi boshqa rasmli predloglardan 3 tasi */
export function sceneChoices(v: Verb, n = 3): string[] {
  const out: string[] = [];
  for (const x of sceneMates(v).sort(() => Math.random() - 0.5)) {
    if (out.length >= n) break;
    if (!out.includes(x.base) && !out.some((o) => (CLASH[o] ?? []).includes(x.base))) out.push(x.base);
  }
  return out;
}

/** So'z → rasm: o'zi + shu guruhdagi 3 ta boshqa rasmli predlog */
export function scenePicks(v: Verb, n = 3): Verb[] {
  const out: Verb[] = [];
  for (const x of sceneMates(v).sort(() => Math.random() - 0.5)) {
    if (out.length >= n) break;
    if (!out.some((o) => (CLASH[o.base] ?? []).includes(x.base))) out.push(x);
  }
  return out;
}

/** Vaqt predloglari (at / on / in) — xatoda «kichikdan kattaga» jadvali ko'rsatiladi */
export const isTimeTriad = (v: Verb) => ['pr:at-t', 'pr:on-t', 'pr:in-t'].includes(v.key);

/** «Adashtirmang»: teskarisi, o'xshashi va chalkashtiriladigani (faqat ro'yxatdagilar) */
export type PvRelKind = 'opp' | 'sim' | 'diff';
export const PV_REL_LABEL: Record<PvRelKind, string> = { opp: 'teskarisi', sim: "o'xshashi", diff: 'farqli' };
export function pvRelated(v: Verb): { kind: PvRelKind; verb: Verb }[] {
  return (PV_REL[v.base] ?? []).map(([kind, base]) => ({ kind, verb: verbByBase('pv:' + base)! })).filter((r) => !!r.verb);
}
