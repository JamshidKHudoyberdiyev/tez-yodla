import { balance, claim, emptyCoins, mergeCoins, rewardToday, spend, boughtFreezes, paidRepairs } from './coins';

const T = 20808;
const claimDays = (days: number[]) => days.reduce((c, d) => claim(c, d), emptyCoins());

describe('daily reward', () => {
  it('grows 10 → 70 over seven days in a row, then starts again', () => {
    let c = emptyCoins();
    const got: number[] = [];
    for (let i = 0; i < 9; i++) { got.push(rewardToday(c, T + i).amount); c = claim(c, T + i); }
    expect(got).toEqual([10, 20, 30, 40, 50, 60, 70, 10, 20]);
    expect(balance(c)).toBe(280 + 30);
  });
  it('starts again from 10 after a missed day', () => {
    const c = claimDays([T, T + 1, T + 2]);
    expect(rewardToday(c, T + 3).k).toBe(4);
    expect(rewardToday(c, T + 4)).toMatchObject({ k: 1, amount: 10, claimed: false });
  });
  it('claims only once a day and tells tomorrow', () => {
    const c = claimDays([T, T]);
    expect(c.claims).toHaveLength(1);
    expect(rewardToday(c, T)).toEqual({ k: 1, amount: 10, claimed: true, nextAmount: 20 });
  });
});

describe('spending', () => {
  it('refuses when there are not enough coins', () => {
    const c = claimDays([T, T + 1]);
    expect(spend(c, { id: 'a', d: T + 1, what: 'freeze', a: 150 })).toBeNull();
    const rich = claimDays([T, T + 1, T + 2, T + 3, T + 4]);
    const after = spend(rich, { id: 'a', d: T + 4, what: 'freeze', a: 150 })!;
    expect(balance(after)).toBe(0);
    expect(boughtFreezes(after)).toEqual([T + 4]);
  });
  it('lists paid repairs by the break day', () => {
    const c = { claims: [{ d: T, k: 1, a: 500 }], spends: [{ id: 'r', d: T, what: 'repair' as const, a: 300, target: T - 1 }] };
    expect(paidRepairs(c)).toEqual([T - 1]);
  });
});

describe('mergeCoins', () => {
  it('keeps each claim and spend once', () => {
    const a = claimDays([T, T + 1]);
    const b = claimDays([T + 1, T + 2]);
    const s = { id: 'x', d: T + 2, what: 'freeze' as const, a: 10 };
    const m = mergeCoins({ ...a, spends: [s] }, { ...b, spends: [s] });
    expect(m.claims.map((x) => x.d)).toEqual([T, T + 1, T + 2]);
    expect(m.spends).toHaveLength(1);
    expect(mergeCoins(undefined, undefined)).toEqual(emptyCoins());
  });
});
