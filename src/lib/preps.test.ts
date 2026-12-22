import { PR_EXAMPLES, PREPS } from '../data/prepositions';
import { prepTask, PR_GROUPS, PR_SCENES, PRS, sceneChoices, scenePicks, sentencesOf, topicTasks, verbByBase, whyOf } from './verbs';

describe('predloglar', () => {
  it("har predlogda 3 ta gap, gapdagi so'z — predlogning o'zi", () => {
    for (const v of PRS) {
      const s = sentencesOf(v);
      expect(s).toHaveLength(3);
      for (const x of s) expect(x.word).toBe(v.base);
    }
  });

  it('kalitlar takrorlanmaydi va misollar hammasiga bor', () => {
    const ids = PREPS.map((p) => p[0]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(PR_EXAMPLES[id]).toBeDefined();
    expect(Object.keys(PR_EXAMPLES).sort()).toEqual([...ids].sort());
  });

  it("chalg'ituvchilar javobning o'zi emas, takrorlanmaydi", () => {
    for (const v of PRS) {
      const t = prepTask(v, 0)!;
      expect(t.options).toHaveLength(4);
      expect(new Set(t.options).size).toBe(4);
      expect(t.options.filter((o) => o === t.answer)).toHaveLength(1);
    }
  });

  it("mashq gapi 1-gap emas (1-gap — tanishish/rasm gapi)", () => {
    const v = verbByBase('pr:under')!;
    expect(prepTask(v, 0)!.sentence.text).not.toContain('Irbis');
    expect(prepTask(v, 1)!.sentence.text).not.toContain('Irbis');
  });

  it('8 ta rasmli predlog; variantlar boshqa rasmlilardan', () => {
    expect(PR_SCENES.map((v) => v.base)).toEqual(['in', 'on', 'under', 'next to', 'behind', 'in front of', 'between', 'above']);
    const v = verbByBase('pr:in')!;
    for (let i = 0; i < 20; i++) {
      const c = sceneChoices(v);
      expect(c).toHaveLength(3);
      expect(c).not.toContain('in');
      expect(scenePicks(v).map((x) => x.key)).not.toContain('pr:in');
    }
  });

  it("guruhlar: 4 ta, har biri bo'sh emas; vazifa — birinchi guruhdan 5 ta", () => {
    expect(PR_GROUPS).toHaveLength(4);
    for (const g of PR_GROUPS) expect(PRS.some((v) => v.group === g.id)).toBe(true);
    const learn = topicTasks('pr', {}, {}, [], 100).find((t) => t.id === 'learn')!;
    expect(learn.group?.id).toBe('pr-place');
    expect(learn.sample).toEqual(['in', 'on', 'under']);
  });

  it("xatoda — predlogning o'z qoidasi", () => {
    const w = whyOf(verbByBase('pr:in-t')!);
    expect(w.title).toBe('in — oyda, yilda, faslda');
    expect(w.rule).toContain('in May');
  });
});
