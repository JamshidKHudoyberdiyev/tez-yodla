import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useColorScheme } from 'react-native';
import { WORDS, Word, Level, normalizeDecks } from '../data/words';
import { Card, completeLearning, completeRelearning, dayNumber, Grade, gradeCard, INTERVALS, MASTERED_INTERVAL, newCard } from './srs';
import { DayLog } from './plan';
import { computeStreak, StreakInfo } from './streak';
import { applyTheme, FontScaleContext, ThemeContext, type Scheme } from './theme';
import { configureSpeech } from './speech';
import { snapRate } from './speechRate';
import { pickExample } from './example';
import { migrateReminder, type ReminderPrefs } from './reminders';
import { boughtFreezes, claim, emptyCoins, FREEZE_PRICE, paidRepairs, REPAIR_PRICE, spend, type Coins } from './coins';
import { noteCorrect, noteMistake, type MistakeLog } from './mistakes';
import type { SessionDraft } from './draft';
import { EVENING_BUCKET, pushReview, retentionFactor, type ReviewEntry } from './retention';
import type { RateAsk } from './rate';

/** Telefondagi saqlash kaliti (vidjet ham shu yerdan o'qiydi: src/widget/load.ts) */
export const STORAGE_KEY = 'yodla:v1';
const KEY = STORAGE_KEY;

export type AnalyticsEvent = { name: string; at: number; props?: Record<string, string | number | boolean> };

export interface AppState {
  onboarded: boolean;
  name: string;
  level: Level;
  dailyNew: number;
  activeDecks: string[];
  customWords: Word[];
  cards: Record<string, Card>;
  /** "Bilaman" deb belgilangan so'zlar (asosiy shaklda) */
  knownLemmas: string[];
  log: Record<number, DayLog>;
  events: AnalyticsEvent[];
  /** Reja to'liq tugatilgan kunlar (streak uchun) */
  doneDays: number[];
  /** «Qaytarish» tanlangan uzilish kunlari */
  streakRepairs: number[];
  /** «Yangidan boshlash» tanlangan uzilish kunlari */
  streakDismissed: number[];
  /** «Xatolarim»: adashilgan so'zlar (lib/mistakes.ts) */
  mistakes: MistakeLog;
  /** Xatolar mashqi oxirgi marta qilingan kun — o'sha kuni bosh sahifada «Xatolarim» kartasi chiqmaydi */
  mistakesDoneDay?: number;
  /** Har takrorlash natijasi (oxirgi 90 kun) — «Esda qolish» va oraliqlarni moslash uchun (lib/retention.ts) */
  reviewLog: ReviewEntry[];
  /** Kechki mustahkamlash: qaysi kuni qilingan va qaysi so'zlarda adashilgan */
  evening?: { day: number; missed: string[] };
  /** To'xtatilgan mashg'ulot (lib/draft.ts) — bosh sahifada «Davom ettirish» */
  draft?: SessionDraft | null;
  /** Noto'g'ri fe'llar: fe'l (asos shakli) → takrorlash kartasi */
  verbs: Record<string, Card>;
  /** «Qiyinlar»: fe'l → xatolar soni */
  verbMistakes: Record<string, number>;
  /** Fe'l javoblari (oxirgi 60 ta): [kun, fe'l, to'g'rimi] — aniqlik uchun */
  verbAnswers: [number, string, boolean][];
  /** Play Market'da baho so'rash (lib/rate.ts) */
  rateAsk?: RateAsk;
  /** Tangalar: kunlik sovg'a va sarflar jurnali (lib/coins.ts) */
  coins: Coins;
  prefs: Prefs;
}

/** Foydalanuvchi sozlamalari */
export interface Prefs {
  /** Guruh bosqichlari (Tanishish doim yoqiq) */
  steps: { recall: boolean; test: boolean; match: boolean; write: boolean; context: boolean };
  testOptions: 4 | 6;
  /** Kunlik takrorlash chegarasi (0 — cheksiz) */
  reviewCap: number;
  /** To'g'ri javobdan keyin o'zi keyingisiga o'tsinmi */
  autoAdvance: boolean;
  /** Yozishda harf kataklari */
  letterBoxes: boolean;
  accent: 'us' | 'uk';
  /** Tabiiy studiya ovozi (MP3) orqali so'zlarni o'qish (yo'q bo'lsa expo-speech) */
  naturalVoice: boolean;
  /** Ovoz tezligi: 0.7 (sekin) … 1.2 (tez) */
  rate: number;
  autoSpeakNew: boolean;
  autoSpeakCorrect: boolean;
  autoSpeakExample: boolean;
  fontScale: number;
  avatarColor: string;
  /** Bog' belgisi avatari (plant0…plant5, flame, ice); 'photo' — o'z rasmi; null — ism bosh harflari */
  avatarArt: string | null;
  /** O'z rasmi: 256×256 JPEG data URI (lib/avatarPhoto.ts). Progress bilan bulutga ketadi. */
  avatarPhoto: string | null;
  goals: string[];
  lastBackupAt: number | null;
  /** Kunlik eslatma: soat, daqiqa va kechki ogohlantirish */
  reminder: ReminderPrefs;
  /** Eslatma haqida bir marta so'ralganmi (birinchi mashg'ulotdan keyin) */
  reminderAsked: boolean;
  /** «Har kuni eslatib turaymi?» ekrani ko'rsatilganmi (yangilarga natijadan keyin, eskilarga bir marta ochilganda) */
  reminderPrompted: boolean;
  /** 3 kunlik streakda eslatma bir marta yana taklif qilinganmi */
  reminderStreakAsked: boolean;
  /** «Eslatma o'chiq» kartasi shu kungacha yashirilgan (kun raqami) */
  reminderCardHidden: number;
  /** «Eslatma o'chiq» kartasi necha marta yopilgan (3 tadan keyin chiqmaydi) */
  reminderCardDismissed: number;
  /** «Bosh ekranga vidjet qo'shing» taklifi tugagan (vidjet qo'shilgan yoki 3 marta rad etilgan) */
  widgetPromoDone: boolean;
  /** Taklif shu kungacha yashirilgan va necha marta rad etilgan */
  widgetPromoHidden: number;
  widgetPromoDismissed: number;
  /** O'yinlar rekordlari */
  gameBest: Record<string, number>;
  /** Mavzu: yorug' (default), tungi yoki telefon sozlamasiga qarab */
  theme: 'system' | 'light' | 'dark';
}

export const defaultPrefs: Prefs = {
  steps: { recall: true, test: true, match: true, write: true, context: true },
  reminder: { enabled: false, times: [{ h: 20, m: 0 }], evening: true },
  reminderAsked: false,
  reminderPrompted: false,
  reminderStreakAsked: false,
  reminderCardHidden: 0,
  reminderCardDismissed: 0,
  widgetPromoDone: false,
  widgetPromoHidden: 0,
  widgetPromoDismissed: 0,
  gameBest: {},
  theme: 'light',
  testOptions: 4,
  reviewCap: 30,
  autoAdvance: false,
  letterBoxes: true,
  accent: 'us',
  naturalVoice: true,
  rate: 1,
  autoSpeakNew: true,
  autoSpeakCorrect: true,
  autoSpeakExample: false,
  fontScale: 1,
  avatarColor: '#1F5A2E',
  avatarArt: null,
  avatarPhoto: null,
  goals: [],
  lastBackupAt: null,
};

/** Zaxira fayli formati */
export interface Backup { app: 'yodla'; version: 1; exportedAt: number; state: Omit<AppState, 'events'> }

/** Fe'l aniqligi uchun saqlanadigan oxirgi javoblar soni */
const VERB_ANSWERS = 60;

export const initialState: AppState = {
  onboarded: false,
  name: '',
  level: 'A1',
  dailyNew: 10,
  activeDecks: [],
  customWords: [],
  cards: {},
  knownLemmas: [],
  log: {},
  events: [],
  doneDays: [],
  streakRepairs: [],
  streakDismissed: [],
  coins: emptyCoins(),
  mistakes: {},
  reviewLog: [],
  verbs: {},
  verbMistakes: {},
  verbAnswers: [],
  prefs: defaultPrefs,
};

/** Saqlangan (yoki zaxiradan kelgan) holatni joriy formatga keltiradi: yangi maydonlar standart qiymat oladi. */
export function hydrate(raw: Partial<AppState>): AppState {
  const prefs = { ...defaultPrefs, ...(raw.prefs ?? {}) };
  prefs.steps = { ...defaultPrefs.steps, ...(raw.prefs?.steps ?? {}) };
  prefs.reminder = migrateReminder(raw.prefs?.reminder, defaultPrefs.reminder);
  prefs.rate = snapRate(prefs.rate);
  prefs.gameBest = { ...(raw.prefs?.gameBest ?? {}) };
  // Matndan olingan eski so'zlar: uzun «asl gap» o'rniga lug'atdagi misol (bo'lsa); qisqa bo'lmasa — misolsiz.
  const customWords = (raw.customWords ?? []).map((w) => {
    if (!w.source) return w;
    const { source: _source, ...rest } = w;
    const dict = BUILTIN.get(w.word.toLowerCase());
    return { ...rest, example: undefined, exampleUz: undefined, ...pickExample(w.word, { dict, sentence: w.example }) };
  });
  const activeDecks = normalizeDecks(raw.activeDecks ?? []);
  return { ...initialState, ...raw, customWords, activeDecks, prefs };
}
const BUILTIN = new Map(WORDS.map((w) => [w.word.toLowerCase(), w]));

export function parseBackup(text: string): AppState | null {
  try {
    const j = JSON.parse(text.trim()) as Partial<Backup>;
    if (j?.app !== 'yodla' || !j.state || typeof j.state.cards !== 'object' || !Array.isArray(j.state.customWords)) return null;
    return hydrate({ ...j.state, events: [] });
  } catch {
    return null;
  }
}

interface Store {
  ready: boolean;
  state: AppState;
  today: number;
  words: Word[];
  wordById: (id: string) => Word | undefined;
  /** Streak holati (qoidalar: lib/streak.ts) */
  streak: StreakInfo;
  finishOnboarding: (p: { name: string; level: Level; dailyNew: number; deckId: string; topics?: string[] }) => void;
  setDailyNew: (n: number) => void;
  setName: (n: string) => void;
  toggleDeck: (deckId: string) => void;
  /** Yangi so'z guruhi tugadi: har bir so'z takrorlashga tushadi */
  learnWords: (results: { wordId: string; correct: boolean }[]) => void;
  /** Takrorlashdagi baho */
  review: (wordId: string, grade: Grade) => void;
  /** Mashqdagi xato — so'z «Xatolarim»ga tushadi */
  noteMistake: (wordId: string) => void;
  /** Xatolar mashqidagi to'g'ri javob; so'z ro'yxatdan chiqsa — true */
  noteMistakeCorrect: (wordId: string) => boolean;
  /** Xatolar mashqi tugadi */
  mistakesPracticed: () => void;
  /** Kechki mustahkamlash tugadi: adashilganlar ertaga birinchi chiqadi, so'z bosqichi o'zgarmaydi */
  eveningDone: (results: { wordId: string; ok: boolean }[]) => void;
  /** Qayta yodlash tugadi */
  relearned: (wordIds: string[]) => void;
  addCustomWords: (words: Omit<Word, 'id' | 'deckId'>[]) => void;
  /** O'zi qo'shgan so'zni tahrirlash (tarjima, misol, rasm) */
  updateCustomWord: (id: string, patch: Partial<Pick<Word, 'translation' | 'example' | 'image'>>) => void;
  /** O'zi qo'shgan so'zlarni o'chirish (takrorlash tarixi bilan birga) */
  removeCustomWords: (ids: string[]) => void;
  setPrefs: (patch: Partial<Prefs>) => void;
  setLevel: (level: Level) => void;
  /** Zaxira nusxa matni (JSON) */
  exportBackup: () => string;
  restoreBackup: (s: AppState) => void;
  /** So'zlar va sozlamalar qoladi, natijalar o'chadi */
  resetProgress: () => void;
  /** Bugungi reja to'liq tugadi */
  markDayDone: () => void;
  /** To'xtatilgan mashg'ulot joyini saqlash (null — o'chirish) */
  setDraft: (d: SessionDraft | null) => void;
  repairStreak: (breakDay: number) => void;
  /** Bugungi kunlik sovg'ani olish */
  claimReward: () => void;
  /** Tangaga: streak muzlatish / uzilgan streakni darhol qaytarish. false — tanga yetmadi */
  buyFreeze: () => boolean;
  buyRepair: (breakDay: number) => boolean;
  dismissBreak: (breakDay: number) => void;
  markKnown: (lemmas: string[]) => void;
  /** «Bilaman» bekor qilindi / o'rganishga qaytarildi */
  unmarkKnown: (lemma: string) => void;
  /** Baho so'raldi (done — «Baho berish» bosildi) */
  noteRateAsk: (done: boolean) => void;
  /** Fe'llar guruhi o'rganildi: o'rganilganlar takrorlashga tushadi, «Bilaman» — bilingan deb belgilanadi */
  learnVerbs: (learned: string[], known: string[], wrong?: string[]) => void;
  /** Fe'l takrorlandi: xato bo'lsa ertaga yana chiqadi */
  reviewVerb: (base: string, ok: boolean) => void;
  /** Qo'shimcha fe'l mashqi (Qiyinlar / Mashq): kunlik faollikka qo'shiladi */
  logVerbs: (n: number) => void;
  /** Fe'l mashqidagi xato/to'g'ri javob — «Qiyinlar» ro'yxati uchun */
  noteVerb: (base: string, ok: boolean) => void;
  track: (name: string, props?: AnalyticsEvent['props']) => void;
  /** Joriy mavzu (tizim sozlamasi hisobga olingan) */
  scheme: Scheme;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

function bumpLog(log: Record<number, DayLog>, day: number, patch: Partial<DayLog>): Record<number, DayLog> {
  const cur = log[day] ?? { newLearned: 0, reviewed: 0, correct: 0, total: 0 };
  return {
    ...log,
    [day]: {
      newLearned: cur.newLearned + (patch.newLearned ?? 0),
      reviewed: cur.reviewed + (patch.reviewed ?? 0),
      correct: cur.correct + (patch.correct ?? 0),
      total: cur.total + (patch.total ?? 0),
      ...(cur.verbs || patch.verbs ? { verbs: (cur.verbs ?? 0) + (patch.verbs ?? 0) } : {}),
    },
  };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);
  /** Joriy holat — natijani darhol qaytaradigan amallar uchun (noteMistakeCorrect) */
  const stateRef = useRef(state);
  stateRef.current = state;
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);
  const today = dayNumber();

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState(hydrate(JSON.parse(raw)));
      })
      .catch(() => undefined)
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => undefined);
  }, [state]);

  // Ovoz sozlamalari: talaffuz, tezlik va tabiiy studiya ovozi
  useEffect(() => {
    // Sifatli yozilgan ovoz har doim yoqiq (sozlamadan olib tashlandi); yo'q joyda telefon ovozi ishlaydi
    configureSpeech({ accent: state.prefs.accent, rate: state.prefs.rate, naturalVoice: true });
  }, [state.prefs.accent, state.prefs.rate]);

  // Foydalanuvchi o'zi saqlagan so'zlar birinchi o'rganiladi.
  const words = useMemo(() => [...state.customWords, ...WORDS], [state.customWords]);
  const byId = useMemo(() => new Map(words.map((w) => [w.id, w])), [words]);

  const withEvent = (s: AppState, name: string, props?: AnalyticsEvent['props']): AppState => ({
    ...s,
    events: [...s.events.slice(-499), { name, at: Date.now(), props }],
  });

  const track = useCallback((name: string, props?: AnalyticsEvent['props']) => {
    setState((s) => withEvent(s, name, props));
  }, []);

  const streak = useMemo(
    () => computeStreak({ log: state.log, doneDays: state.doneDays, repairs: state.streakRepairs, dismissed: state.streakDismissed, today, bought: boughtFreezes(state.coins), paid: paidRepairs(state.coins) }),
    [state.log, state.doneDays, state.streakRepairs, state.streakDismissed, state.coins, today],
  );

  // Mavzu: ranglar render paytida yangilanadi, keyin butun daraxt qayta chiziladi.
  const system = useColorScheme();
  const scheme: Scheme = state.prefs.theme === 'system' ? (system === 'dark' ? 'dark' : 'light') : state.prefs.theme;
  applyTheme(scheme);

  const store: Store = {
    scheme,
    ready,
    state,
    today,
    words,
    streak,
    wordById: (id) => byId.get(id),
    finishOnboarding: ({ name, level, dailyNew, deckId, topics = [] }) =>
      setState((s) => withEvent({ ...s, onboarded: true, name, level, dailyNew, activeDecks: Array.from(new Set([deckId, ...topics, 'mine'])) }, 'onboarding_completed', { level, dailyNew, deckId, topics: topics.join(',') })),
    setDailyNew: (n) => setState((s) => withEvent({ ...s, dailyNew: n }, 'daily_goal_changed', { dailyNew: n })),
    setName: (name) => setState((s) => ({ ...s, name })),
    toggleDeck: (deckId) =>
      setState((s) => {
        const on = s.activeDecks.includes(deckId);
        return withEvent({ ...s, activeDecks: on ? s.activeDecks.filter((d) => d !== deckId) : [...s.activeDecks, deckId] }, on ? 'deck_removed' : 'deck_added', { deckId });
      }),
    learnWords: (results) =>
      setState((s) => {
        const cards = { ...s.cards };
        for (const r of results) cards[r.wordId] = completeLearning(cards[r.wordId] ?? newCard(r.wordId), today);
        const correct = results.filter((r) => r.correct).length;
        return withEvent(
          { ...s, cards, draft: null, log: bumpLog(s.log, today, { newLearned: results.length, correct, total: results.length }) },
          'group_completed',
          { words: results.length, writtenCorrect: correct },
        );
      }),
    review: (wordId, grade) =>
      setState((s) => {
        const card = s.cards[wordId];
        if (!card) return s;
        const ok = grade === 'good' || grade === 'easy';
        const next = gradeCard(card, grade, today, retentionFactor(s.reviewLog, today));
        const reviewLog = card.state === 'relearning' ? s.reviewLog : pushReview(s.reviewLog, { d: today, b: card.state === 'mastered' ? 5 : card.stage, ok: grade !== 'again' });
        return withEvent(
          { ...s, reviewLog, mistakes: grade === 'again' ? noteMistake(s.mistakes, wordId, today) : s.mistakes, cards: { ...s.cards, [wordId]: next }, log: bumpLog(s.log, today, { reviewed: 1, correct: ok ? 1 : 0, total: 1 }) },
          'card_reviewed',
          { grade, stage: card.stage },
        );
      }),
    noteMistake: (wordId) => setState((s) => ({ ...s, mistakes: noteMistake(s.mistakes, wordId, today) })),
    noteMistakeCorrect: (wordId) => {
      const r = noteCorrect(stateRef.current.mistakes, wordId);
      setState((s) => ({ ...s, mistakes: noteCorrect(s.mistakes, wordId).log }));
      return r.cleared;
    },
    mistakesPracticed: () => setState((s) => ({ ...s, mistakesDoneDay: dayNumber() })),
    eveningDone: (results) =>
      setState((s) => {
        let reviewLog = s.reviewLog;
        let mistakes = s.mistakes;
        for (const r of results) {
          reviewLog = pushReview(reviewLog, { d: today, b: EVENING_BUCKET, ok: r.ok });
          if (!r.ok) mistakes = noteMistake(mistakes, r.wordId, today);
        }
        const missed = results.filter((r) => !r.ok).map((r) => r.wordId);
        return withEvent({ ...s, reviewLog, mistakes, evening: { day: today, missed } }, 'evening_done', { words: results.length, missed: missed.length });
      }),
    relearned: (ids) =>
      setState((s) => {
        const cards = { ...s.cards };
        for (const id of ids) if (cards[id]) cards[id] = completeRelearning(cards[id], today);
        return withEvent({ ...s, cards }, 'relearning_completed', { words: ids.length });
      }),
    addCustomWords: (list) =>
      setState((s) => {
        // Bir so'zning boshqa ma'nosi — alohida karta («kill — o'ldirmoq», «kill — vaqt o'tkazmoq»)
        const keyOf = (w: { word: string; translation: string }) => `${w.word.toLowerCase()}|${w.translation.trim().toLowerCase()}`;
        const existing = new Set(s.customWords.map(keyOf));
        const fresh: Word[] = list
          .filter((w) => !existing.has(keyOf(w)))
          .map((w, i) => ({ ...w, id: `mine:${w.word.toLowerCase()}:${Date.now()}${i ? `-${i}` : ''}`, deckId: 'mine' }));
        const activeDecks = s.activeDecks.includes('mine') ? s.activeDecks : [...s.activeDecks, 'mine'];
        return withEvent({ ...s, customWords: [...fresh, ...s.customWords], activeDecks }, 'words_saved', { count: fresh.length });
      }),
    updateCustomWord: (id, patch) =>
      setState((s) => ({ ...s, customWords: s.customWords.map((w) => (w.id === id ? { ...w, ...patch } : w)) })),
    removeCustomWords: (ids) =>
      setState((s) => {
        const drop = new Set(ids);
        const cards = { ...s.cards };
        for (const id of ids) delete cards[id];
        return withEvent({ ...s, customWords: s.customWords.filter((w) => !drop.has(w.id)), cards }, 'words_removed', { count: ids.length });
      }),
    setPrefs: (patch) => setState((s) => ({ ...s, prefs: { ...s.prefs, ...patch } })),
    setLevel: (level) => setState((s) => withEvent({ ...s, level }, 'level_retaken', { level })),
    exportBackup: () => {
      const { events: _e, ...rest } = state;
      const backup: Backup = { app: 'yodla', version: 1, exportedAt: Date.now(), state: rest };
      setState((s) => ({ ...s, prefs: { ...s.prefs, lastBackupAt: Date.now() } }));
      return JSON.stringify(backup);
    },
    restoreBackup: (restored) => setState(withEvent(restored, 'backup_restored', { cards: Object.keys(restored.cards).length })),
    resetProgress: () =>
      setState((s) => withEvent({ ...s, cards: {}, log: {}, knownLemmas: [], doneDays: [], streakRepairs: [], streakDismissed: [], reviewLog: [], evening: undefined, draft: null, verbs: {}, verbMistakes: {}, verbAnswers: [] }, 'progress_reset')),
    setDraft: (d) => setState((s) => ({ ...s, draft: d })),
    markDayDone: () =>
      setState((s) => (s.doneDays.includes(today) ? s : { ...s, doneDays: [...s.doneDays.slice(-120), today] })),
    repairStreak: (day) =>
      setState((s) => withEvent({ ...s, streakRepairs: [...s.streakRepairs, day] }, 'streak_repair_started', { day })),
    claimReward: () =>
      setState((s) => {
        const coins = claim(s.coins, today);
        return coins === s.coins ? s : withEvent({ ...s, coins }, 'coins_claimed', { k: coins.claims[coins.claims.length - 1].k });
      }),
    buyFreeze: () => {
      const next = spend(state.coins, { id: `${today}-f-${Date.now()}`, d: today, what: 'freeze', a: FREEZE_PRICE });
      if (!next) return false;
      setState((s) => withEvent({ ...s, coins: next }, 'coins_spent', { what: 'freeze' }));
      return true;
    },
    buyRepair: (day) => {
      const next = spend(state.coins, { id: `${today}-r-${day}`, d: today, what: 'repair', a: REPAIR_PRICE, target: day });
      if (!next) return false;
      setState((s) => withEvent({ ...s, coins: next }, 'coins_spent', { what: 'repair' }));
      return true;
    },
    dismissBreak: (day) =>
      setState((s) => withEvent({ ...s, streakDismissed: [...s.streakDismissed, day] }, 'streak_restarted', { day })),
    markKnown: (lemmas) =>
      setState((s) => ({ ...s, knownLemmas: Array.from(new Set([...s.knownLemmas, ...lemmas.map((l) => l.toLowerCase())])) })),
    unmarkKnown: (lemma) =>
      setState((s) => ({ ...s, knownLemmas: s.knownLemmas.filter((l) => l !== lemma.toLowerCase()) })),
    noteRateAsk: (done) =>
      setState((s) => {
        const prev = s.rateAsk;
        const asked = prev && prev.day === dayNumber() ? prev : { day: dayNumber(), n: (prev?.n ?? 0) + 1 };
        return withEvent({ ...s, rateAsk: { ...asked, done: done || prev?.done || undefined } }, done ? 'rate_opened' : 'rate_asked');
      }),
    learnVerbs: (learned, known, wrong = []) =>
      setState((s) => {
        const verbs = { ...s.verbs };
        const answers = [...(s.verbAnswers ?? []), ...learned.map((b): [number, string, boolean] => [today, b, !wrong.includes(b)])].slice(-VERB_ANSWERS);
        for (const b of learned) verbs[b] = completeLearning(verbs[b] ?? newCard(b), today);
        for (const b of known) verbs[b] = { ...newCard(b), state: 'mastered', stage: INTERVALS.length, due: today + MASTERED_INTERVAL, reviews: 1, lastReviewed: today, learnedOn: today };
        return withEvent({ ...s, verbs, verbAnswers: answers, log: learned.length ? bumpLog(s.log, today, { verbs: learned.length }) : s.log }, 'verbs_learned', { count: learned.length, known: known.length });
      }),
    reviewVerb: (base, ok) =>
      setState((s) => {
        const cur = s.verbs[base];
        if (!cur) return s;
        const graded = gradeCard(cur, ok ? 'good' : 'again', today);
        const verbAnswers = [...(s.verbAnswers ?? []), [today, base, ok] as [number, string, boolean]].slice(-VERB_ANSWERS);
        return { ...s, verbs: { ...s.verbs, [base]: ok ? graded : completeRelearning(graded, today) }, verbAnswers, log: bumpLog(s.log, today, { verbs: 1 }) };
      }),
    logVerbs: (n) => setState((s) => (n > 0 ? { ...s, log: bumpLog(s.log, today, { verbs: n }) } : s)),
    noteVerb: (base, ok) =>
      setState((s) => {
        const n = (s.verbMistakes[base] ?? 0) + (ok ? -1 : 1);
        const verbMistakes = { ...s.verbMistakes };
        if (n > 0) verbMistakes[base] = n; else delete verbMistakes[base];
        return { ...s, verbMistakes };
      }),
    track,
    reset: () => setState(initialState),
  };

  return (
    <Ctx.Provider value={store}>
      <ThemeContext.Provider value={scheme}>
        <FontScaleContext.Provider value={state.prefs.fontScale}>{children}</FontScaleContext.Provider>
      </ThemeContext.Provider>
    </Ctx.Provider>
  );
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
