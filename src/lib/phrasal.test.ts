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
