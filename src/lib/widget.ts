import { dueWordsOn } from './reminders';
import type { AppState } from './store';
import { computeStreak } from './streak';
import { boughtFreezes, paidRepairs, type Coins } from './coins';

/** Bosh ekran vidjeti uchun holat (sof funksiya — test qilinadi). */
export type DotState = 'done' | 'today' | 'missed' | 'future';
export interface WidgetDay { label: string; state: DotState }
export interface WidgetModel {
  streak: number;
  todayDone: boolean;
  /** Bugundan 3 kun oldin … ertaga (5 ta) */
  days: WidgetDay[];
  /** Bugun qilinadigan so'zlar (takror + yangi), 0 — reja bo'sh */
  words: number;
  minutes: number;
  /** Hisob ochilmagan / onboarding tugamagan */
  empty: boolean;
}

const WEEK = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
export const weekdayLabel = (day: number) => WEEK[new Date(day * 86_400_000).getUTCDay()];

export function widgetModel(
  state: Pick<AppState, 'onboarded' | 'log' | 'doneDays' | 'streakRepairs' | 'streakDismissed' | 'cards' | 'dailyNew'> & { prefs: { reviewCap?: number }; coins?: Coins },
  today: number,
): WidgetModel {
  const s = computeStreak({
    log: state.log, doneDays: state.doneDays, repairs: state.streakRepairs, dismissed: state.streakDismissed, today,
    bought: state.coins ? boughtFreezes(state.coins) : [], paid: state.coins ? paidRepairs(state.coins) : [],
  });
  const counted = (d: number) => s.active.has(d) || s.frozen.has(d) || s.repaired.has(d);
  const days: WidgetDay[] = [-3, -2, -1, 0, 1].map((k) => {
    const d = today + k;
    const state: DotState = k > 0 ? 'future' : counted(d) ? 'done' : k === 0 ? 'today' : 'missed';
    return { label: weekdayLabel(d), state };
  });
  const cap = state.prefs.reviewCap || Infinity;
  const due = Math.min(dueWordsOn(state.cards, today).length, cap);
  const newLeft = Math.max(0, state.dailyNew - (state.log[today]?.newLearned ?? 0));
  const words = due + newLeft;
  return {
    streak: s.current,
    todayDone: s.todayDone,
    days,
    words,
    minutes: Math.max(2, Math.ceil(words * 0.3)),
    empty: !state.onboarded,
  };
}
