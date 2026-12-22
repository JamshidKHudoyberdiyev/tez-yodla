import { PHRASAL, PV_EXAMPLES } from '../data/phrasal';
import { chipsOf, particleOf, particleTask, phraseOk, PVS, PV_GROUPS, sentencesOf, splitPhrase, topicTasks, verbByBase, verbsOf, whyOf } from './verbs';

describe('phrasal verbs', () => {
  test("har ibora noyob, guruhi bor, guruhlar bo'sh emas", () => {
    const bases = PHRASAL.map((p) => p[0]);
    expect(new Set(bases).size).toBe(bases.length);
    for (const g of PV_GROUPS) expect(verbsOf(g.id).length).toBeGreaterThan(0);
    expect(PVS.length).toBe(54);
    expect(verbByBase('pv:give up')?.uz).toContain('voz kechmoq');
  });

  test("har iboraga 3 ta gap: hozir / o'tgan / III shakl, ibora gapda aynan shu shaklda", () => {
    for (const v of PVS) {
      expect(PV_EXAMPLES[v.base]).toHaveLength(3);
      const s = sentencesOf(v);
      const forms = [v.base, v.past, v.part];
      s.forEach((x, i) => {
        expect(forms[i].toLowerCase().split('/')).toContain(x.word);
        expect(x.uz.length).toBeGreaterThan(3);
      });
    }
  });

  test("kichik so'z va fe'l qismi to'g'ri ajratiladi", () => {
    const v = verbByBase('pv:run out of')!;
    expect(particleOf(v)).toBe('out of');
    expect(splitPhrase('ran out of', v)).toEqual(['ran', 'out of']);
    expect(splitPhrase('looked forward to', verbByBase('pv:look forward to')!)).toEqual(['looked', 'forward to']);
  });

  test("tanlash mashqi: javob o'zining kichik so'zi, 4 ta noyob variant", () => {
    for (const v of PVS) {
      const t = particleTask(v, 1)!;
      expect(t.answer).toBe(particleOf(v));
      expect(new Set(t.options).size).toBe(4);
      expect(t.options.filter((o) => o === t.answer)).toHaveLength(1);
    }
  });

  test("gaplar mashqi: 3 ta shakl + boshqa kichik so'zli chalg'ituvchi", () => {
    const chips = chipsOf(verbByBase('pv:give up')!);
    expect(chips.slice(0, 3)).toEqual(['give up', 'gave up', 'given up']);
    expect(chips[3]).toMatch(/^gave (?!up)/);
  });

  test('tarjimadan yozish: katta harf va bo\'shliq farq qilmaydi', () => {
    const v = verbByBase('pv:give up')!;
    expect(phraseOk(v, '  Give   up ')).toBe(true);
    expect(phraseOk(v, 'give in')).toBe(false);
  });

  test("dashbord vazifasi va xato kartasi ishlaydi", () => {
    const tasks = topicTasks('pv', {}, {}, [], 100);
    expect(tasks[0]).toMatchObject({ id: 'learn', count: 5 });
    expect(whyOf(verbByBase('pv:turn off')!).examples[0]).toMatch(/ — /);
  });
});

describe('phrasal verbs: mavzu guruhlari', () => {
  const { PV_GROUPS, PVS, verbsOf, particleOf, pvRelated, whyOf } = require('./verbs');
  const { PV_REL } = require('../data/phrasal');
  it("5 ta mavzu, hammasi 54 ta, har guruhda kamida 3 xil kichik so'z", () => {
    expect(PV_GROUPS).toHaveLength(5);
    expect(PV_GROUPS.reduce((n: number, g: { id: string }) => n + verbsOf(g.id).length, 0)).toBe(PVS.length);
    for (const g of PV_GROUPS) {
      const parts = new Set(verbsOf(g.id).map(particleOf));
      expect(parts.size).toBeGreaterThanOrEqual(3);
    }
  });
  it("birinchi 5 talik ham aralash (javob oldindan bilinmaydi)", () => {
    for (const g of PV_GROUPS) expect(new Set(verbsOf(g.id).slice(0, 5).map(particleOf)).size).toBeGreaterThanOrEqual(2);
  });
  it("«Adashtirmang» faqat ro'yxatdagi iboralarga ishora qiladi", () => {
    for (const [base, rel] of Object.entries(PV_REL) as [string, [string, string][]][]) {
      expect(PVS.some((v: { base: string }) => v.base === base)).toBe(true);
      for (const [, other] of rel) expect(PVS.some((v: { base: string }) => v.base === other)).toBe(true);
    }
    const turnOn = PVS.find((v: { base: string }) => v.base === 'turn on');
    expect(pvRelated(turnOn).map((r: { kind: string; verb: { base: string } }) => `${r.kind}:${r.verb.base}`)).toEqual(['opp:turn off', 'sim:switch on', 'diff:turn up']);
    expect(whyOf(turnOn).rule).toContain('on');
  });
});

describe("phrasal verbs: chalg'ituvchilar to'g'ri javob bo'lib qolmaydi", () => {
  const { PVS, particleChoices } = require('./verbs');
  const { PV_NOT } = require('../data/phrasal');
  it("boshqa haqiqiy ibora va qo'lda taqiqlangan so'zlar chiqmaydi", () => {
    const bases = new Set(PVS.map((v: { base: string }) => v.base));
    for (const v of PVS) {
      const c: string[] = particleChoices(v, 3);
      expect(c).toHaveLength(3);
      const head = v.base.split(' ')[0];
      for (const p of c) {
        expect(bases.has(`${head} ${p}`)).toBe(false);
        expect(PV_NOT[v.base] ?? []).not.toContain(p);
      }
    }
    const turnOn = PVS.find((v: { base: string }) => v.base === 'turn on');
    expect(particleChoices(turnOn, 3)).not.toEqual(expect.arrayContaining(['off']));
  });
});
