import { adjWrong, ADJ_GROUPS, ADJS, sentenceCase, topicTasks, typedOk, uzDegrees, whyOf, chipsOf, chunksOf, first, formOk, GROUPS, groupOf, pairOf, searchVerbs, sentencesOf, verbByBase, VERBS, verbsOf, verbStats, verbStatus } from './verbs';
import { newCard } from './srs';

describe('verbs', () => {
  it('har bir fe\'lda 3 ta gap bor va gapdagi so\'z shu shakl', () => {
    for (const v of VERBS) {
      const s = sentencesOf(v);
      expect(s).toHaveLength(3);
      s.forEach((x, i) => {
        const full = [v.base, v.past, v.part][i];
        expect(full.split('/')).toContain(x.word);
        expect(x.text).not.toContain('*');
      });
    }
  });
  it('qoliplar hamma fe\'lni qamraydi', () => {
    const total = GROUPS.reduce((n, g) => n + verbsOf(g.id).length, 0);
    expect(total).toBe(VERBS.length);
    expect(groupOf('cut', 'cut', 'cut')).toBe('aaa');
    expect(groupOf('buy', 'bought', 'bought')).toBe('ought');
    expect(groupOf('come', 'came', 'come')).toBe('aba');
    expect(groupOf('feel', 'felt', 'felt')).toBe('td');
    expect(groupOf('take', 'took', 'taken')).toBe('n');
    expect(groupOf('sing', 'sang', 'sung')).toBe('abc');
    expect(groupOf('begin', 'began', 'begun')).toBe('abc');
    expect(chipsOf(VERBS.find((v) => v.base === 'burn')!)).toContain('burning');
  });
  it('bo\'laklar so\'zni to\'liq tuzadi', () => {
    for (const v of VERBS) {
      const c = chunksOf(v);
      expect(c.parts.join('')).toBe(first(v.past));
      expect(c.parts.length).toBeGreaterThanOrEqual(2);
      c.extra.forEach((e) => expect(c.parts).not.toContain(e));
    }
    expect(chunksOf(VERBS.find((v) => v.base === 'bring')!).parts).toEqual(['br', 'ough', 't']);
  });
  it('juftlik va so\'zlar', () => {
    const buy = VERBS.find((v) => v.base === 'buy')!;
    expect(pairOf(buy)?.other).toBe('brought');
    const drink = VERBS.find((v) => v.base === 'drink')!;
    expect(pairOf(drink)?.other).toBe('drunk');
    expect(chipsOf(buy)).toEqual(expect.arrayContaining(['buy', 'bought', 'buyed', 'brought']));
    const learn = VERBS.find((v) => v.base === 'learn')!;
    expect(formOk(learn, 1, 'learned', 'learnt')).toBe(true);
    expect(formOk(learn, 1, 'learn', 'learnt')).toBe(false);
  });
  it('holat va qidiruv', () => {
    expect(verbStatus(undefined)).toBe('new');
    expect(verbStatus({ ...newCard('x'), state: 'review', stage: 0 })).toBe('learning');
    expect(verbStatus({ ...newCard('x'), state: 'review', stage: 2 })).toBe('learned');
    expect(searchVerbs('ought').map((v) => v.base)).toEqual(expect.arrayContaining(['buy', 'bring', 'think', 'fight']));
    expect(searchVerbs('sindir').map((v) => v.base)).toEqual(['break']);
  });
  it('statistika', () => {
    const c = (b: string, stage: number, learnedOn: number) => ({ ...newCard(b), state: 'review' as const, stage, learnedOn });
    const cards = { buy: c('buy', 2, 100), go: c('go', 0, 98), cut: c('cut', 1, 90), foo: c('foo', 3, 100) };
    const answers: [number, string, boolean][] = Array.from({ length: 12 }, (_, i) => [100, 'buy', i % 4 !== 0]);
    const st = verbStats(cards, { cut: 2, go: 1 }, answers, 100);
    expect(st).toMatchObject({ started: 3, strong: 1, growing: 0, hard: 2, week: 2, accuracy: 75 });
    expect(st.hardest?.base).toBe('cut');
    expect(verbStats({}, {}, [], 100).accuracy).toBeNull();
  });
});

describe('sifat darajalari', () => {
  it('har bir sifatda 3 ta gap, belgilangan so\'z shu daraja', () => {
    for (const v of ADJS) {
      const s = sentencesOf(v);
      expect(s).toHaveLength(3);
      s.forEach((x, i) => {
        expect([v.base, v.past, v.part][i].split('/')).toContain(x.word);
        expect(x.text).not.toContain('*');
      });
    }
  });
  it('guruhlar hammasini qamraydi, kalitlar ajralgan', () => {
    expect(ADJ_GROUPS.reduce((n, g) => n + verbsOf(g.id).length, 0)).toBe(ADJS.length);
    expect(new Set(ADJS.map((v) => v.key)).size).toBe(ADJS.length);
    expect(verbByBase('adj:good')?.past).toBe('better');
    expect(verbByBase('good')).toBeUndefined();
    expect(verbByBase('go')?.topic).toBe('verbs');
  });
  it('juftlik, chiplar va javob tekshirish', () => {
    const good = verbByBase('adj:good')!;
    expect(pairOf(good)?.other).toBe('more better');
    expect(chipsOf(good)).toEqual(expect.arrayContaining(['better', 'best', 'gooder']));
    const beautiful = verbByBase('adj:beautiful')!;
    expect(pairOf(beautiful)?.other).toBe('beautifuler');
    expect(formOk(beautiful, 1, '  More   beautiful ', 'more beautiful')).toBe(true);
    expect(formOk(verbByBase('adj:far')!, 2, 'furthest', 'farthest')).toBe(true);
    expect(searchVerbs('yaxshi', 'adj').map((v) => v.base)).toContain('good');
    expect(searchVerbs('yaxshi', 'verbs').every((v) => v.topic === 'verbs')).toBe(true);
  });
  it('statistika mavzu bo\'yicha ajraladi', () => {
    const c = (b: string) => ({ ...newCard(b), state: 'review' as const, stage: 2, learnedOn: 100 });
    const cards = { buy: c('buy'), 'adj:good': c('adj:good'), 'adj:big': c('adj:big') };
    expect(verbStats(cards, {}, [], 100).started).toBe(1);
    expect(verbStats(cards, {}, [], 100, 'adj').started).toBe(2);
  });
});

describe('bugungi vazifa', () => {
  const c = (b: string, due: number, learnedOn = 90) => ({ ...newCard(b), state: 'review' as const, stage: 1, due, learnedOn });
  it('yangi foydalanuvchi: faqat 5 ta yangi (birinchi guruhdan)', () => {
    const t = topicTasks('verbs', {}, {}, [], 100);
    expect(t.map((x) => x.id)).toEqual(['learn']);
    expect(t[0].done).toBe(false);
    expect(t[0].group?.id).toBe('aaa');
    expect(t[0].count).toBe(5);
  });
  it('takrorlash vaqti kelganda bajarilmagan, qolmasa bajarilgan', () => {
    expect(topicTasks('verbs', { cut: c('cut', 100) }, {}, [], 100)[0]).toMatchObject({ id: 'review', done: false, count: 1 });
    expect(topicTasks('verbs', { cut: c('cut', 103) }, {}, [], 100)[0]).toMatchObject({ id: 'review', done: true });
  });
  it('bugun 5 ta o\'rganilsa — yangi bajarilgan; mavzular aralashmaydi', () => {
    const cards = Object.fromEntries(['cut', 'hit', 'let', 'put', 'set'].map((b) => [b, c(b, 101, 100)]));
    const t = topicTasks('verbs', cards, {}, [], 100);
    expect(t.find((x) => x.id === 'learn')?.done).toBe(true);
    expect(topicTasks('adj', cards, {}, [], 100).map((x) => x.id)).toEqual(['learn']);
  });
  it('qiyinlar: avval xato, bugun to\'g\'ri — bajarilgan', () => {
    const cards = { cut: c('cut', 105) };
    expect(topicTasks('verbs', cards, { cut: 2 }, [[99, 'cut', false]], 100).find((x) => x.id === 'hard')).toMatchObject({ done: false, count: 1 });
    expect(topicTasks('verbs', cards, { cut: 1 }, [[99, 'cut', false], [100, 'cut', true]], 100).find((x) => x.id === 'hard')?.done).toBe(true);
    expect(topicTasks('verbs', cards, {}, [[99, 'cut', false], [100, 'cut', true]], 100).find((x) => x.id === 'hard')?.done).toBe(true);
  });
});

describe('mashq yordamchilari', () => {
  it('guruhga mos xato shakllar', () => {
    expect(adjWrong(verbByBase('adj:tall')!)).toEqual(['more taller', 'more tall']);
    expect(adjWrong(verbByBase('adj:big')!)).toEqual(['biger', 'bigest']);
    expect(adjWrong(verbByBase('adj:happy')!)).toEqual(['happyer', 'happyest']);
    expect(adjWrong(verbByBase('adj:good')!)[0]).toBe('more better');
    for (const v of ADJS) {
      const forms = [v.base, v.past, v.part].flatMap((f) => f.split('/'));
      for (const w of adjWrong(v)) expect(forms).not.toContain(w);
    }
  });
  it('yozilgan javob: the bilan orttirma, ikki variant', () => {
    expect(typedOk(verbByBase('adj:good')!, 2, 'the best')).toBe(true);
    expect(typedOk(verbByBase('adj:beautiful')!, 1, 'More  beautiful')).toBe(true);
    expect(typedOk(verbByBase('learn')!, 1, 'learned')).toBe(true);
    expect(typedOk(verbByBase('go')!, 2, 'the gone')).toBe(false);
  });
  it('yorliq, ko\'prik va sabab', () => {
    expect(sentenceCase("III SHAKL")).toBe('III shakl');
    expect(sentenceCase("QIYOSIY SHAKLINI YOZING")).toBe('Qiyosiy shaklini yozing');
    expect(uzDegrees(verbByBase('adj:tall')!)).toEqual(["bo'yli", "bo'yliroq", "eng bo'yli"]);
    const w = whyOf(verbByBase('adj:big')!);
    expect(w.title).toBe('Undosh ikkilanadi');
    expect(w.examples.length).toBeGreaterThan(0);
    expect(w.examples.join(' ')).not.toContain('big →');
  });
});
