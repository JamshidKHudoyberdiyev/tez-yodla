import { mergeRateAsk, shouldAskRate } from './rate';

describe("baho so'rash", () => {
  test('3 kundan oldin so\'ralmaydi', () => {
    expect(shouldAskRate(undefined, 2, 100)).toBe(false);
    expect(shouldAskRate(undefined, 3, 100)).toBe(true);
  });
  test('7 kun oraliq, ko\'pi bilan 2 marta, baho bergandan keyin yo\'q', () => {
    expect(shouldAskRate({ day: 100, n: 1 }, 10, 106)).toBe(false);
    expect(shouldAskRate({ day: 100, n: 1 }, 10, 107)).toBe(true);
    expect(shouldAskRate({ day: 100, n: 2 }, 10, 200)).toBe(false);
    expect(shouldAskRate({ day: 100, n: 1, done: true }, 10, 200)).toBe(false);
  });
  test('birlashtirish', () => {
    expect(mergeRateAsk({ day: 5, n: 1 }, { day: 9, n: 1, done: true })).toEqual({ day: 9, n: 1, done: true });
    expect(mergeRateAsk(undefined, { day: 3, n: 1 })).toEqual({ day: 3, n: 1 });
  });
});
