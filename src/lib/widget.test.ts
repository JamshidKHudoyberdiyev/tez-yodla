import type { DayLog } from './plan';
import type { Card } from './srs';
import { moodAt, weekdayLabel, widgetModel } from './widget';

const T = 20804; // 2026-12-17, payshanba
const L = (n: number, fresh = 0): DayLog => ({ newLearned: fresh, reviewed: n, correct: n, total: n });
const card = (id: string, due: number): Card => ({ wordId: id, state: 'review', stage: 1, due, lapses: 0, reviews: 1, lastReviewed: null, learnedOn: null });
const base = { onboarded: true, doneDays: [] as number[], streakRepairs: [] as number[], streakDismissed: [] as number[], cards: {} as Record<string, Card>, dailyNew: 10, prefs: { reviewCap: 30 } };

describe('widgetModel', () => {
  it('labels weekdays in Uzbek', () => {
    expect(weekdayLabel(T)).toBe('Pa');
    expect(weekdayLabel(T + 3)).toBe('Ya');
  });
  it('shows a done day with the streak and the week dots', () => {
    const m = widgetModel({ ...base, log: { [T - 2]: L(6), [T - 1]: L(6), [T]: L(6, 10) } }, T);
    expect(m.todayDone).toBe(true);
    expect(m.streak).toBe(3);
    expect(m.days.map((d) => d.label)).toEqual(['Du', 'Se', 'Ch', 'Pa', 'Ju']);
    expect(m.days.map((d) => d.state)).toEqual(['missed', 'done', 'done', 'done', 'future']);
  });
  it('waits for today and counts the words left', () => {
    const cards = { a: card('a', T), b: card('b', T - 1), c: card('c', T + 2) };
    const m = widgetModel({ ...base, cards, log: { [T - 1]: L(6) } }, T);
    expect(m.todayDone).toBe(false);
    expect(m.days[3].state).toBe('today');
    expect(m.words).toBe(12); // 2 ta takror + 10 ta yangi
    expect(m.minutes).toBe(4);
  });
  it('is empty before onboarding', () => {
    expect(widgetModel({ ...base, onboarded: false, log: {} }, T).empty).toBe(true);
  });
  it('changes Irbis mood through the day until the practice is done', () => {
    expect([8, 11, 12, 16, 17, 19, 20, 23].map((h) => moodAt(false, h))).toEqual(['sleep', 'sleep', 'wait', 'wait', 'sad', 'sad', 'angry', 'angry']);
    expect(moodAt(true, 23)).toBe('done');
    expect(widgetModel({ ...base, log: {} }, T, 21).mood).toBe('angry');
  });
});
