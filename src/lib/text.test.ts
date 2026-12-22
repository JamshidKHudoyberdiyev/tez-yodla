import { clozeParts, findUnknownWords, lemmatize, splitSentences } from './text';

describe('text', () => {
  test("so'zlarni asosiy shaklga keltiradi", () => {
    expect(lemmatize('mending')).toBe('mend');
    expect(lemmatize('weathered')).toBe('weather');
    expect(lemmatize('stories')).toBe('story');
    expect(lemmatize('went')).toBe('go');
    expect(lemmatize('Nets')).toBe('net');
    expect(lemmatize('running')).toBe('run');
    expect(lemmatize('making')).toBe('make');
  });

  test("matndan notanish so'zlarni topadi, oddiy so'zlar va ismlarni o'tkazib yuboradi", () => {
    const text =
      'The harbour was quiet at dawn. Fishermen were mending their nets, and the air smelled of salt and tar. Old Tom leaned on the railing.';
    const found = findUnknownWords(text, new Set(['tar']), new Set(['railing']));
    const lemmas = found.map((f) => f.lemma);
    expect(lemmas).toContain('harbour');
    expect(lemmas).toContain('mend');
    expect(lemmas).toContain('railing');
    expect(lemmas).not.toContain('tom');
    expect(lemmas).not.toContain('tar');
    expect(lemmas).not.toContain('quiet');
    expect(lemmas).not.toContain('smell');
    const mend = found.find((f) => f.lemma === 'mend');
    expect(mend?.sentence).toBe('Fishermen were mending their nets, and the air smelled of salt and tar.');
  });

  test("gaplarga ajratadi", () => {
    expect(splitSentences('One. Two!  Three?')).toEqual(['One.', 'Two!', 'Three?']);
  });
});

describe('clozeParts', () => {
  test("gapni so'zdan oldingi, so'z va keyingi qismga ajratadi (shakli bilan)", () => {
    expect(clozeParts('bear', 'Bears love honey.')).toEqual({ before: '', match: 'Bears', after: ' love honey.' });
    expect(clozeParts('look after', 'She will look after her brother.')).toEqual({ before: 'She will ', match: 'look after', after: ' her brother.' });
    expect(clozeParts('cat', 'I like dogs.')).toBeNull();
  });
});

describe("asosiy shakl: buzuq o'zak saqlanmaydi", () => {
  it('restores the dropped «e» and doubled consonants', () => {
    const cases = { hiking: 'hike', commuting: 'commute', procrastinated: 'procrastinate', organized: 'organize', hoping: 'hope', hopping: 'hop', kidnapped: 'kidnap', visited: 'visit', boxes: 'box', noses: 'nose', lying: 'lie' };
    for (const [w, base] of Object.entries(cases)) expect(lemmatize(w)).toBe(base);
  });
  it('keeps words that only look inflected', () => {
    for (const w of ['during', 'bring', 'thing', 'speed', 'always', 'famous', 'bus']) expect(lemmatize(w)).toBe(w);
    expect(lemmatize('wedding', new Set(['wedding']))).toBe('wedding');
  });
  it('prefers a form from the app dictionary', () => {
    expect(lemmatize('exciting', new Set(['excite']))).toBe('excite');
  });
});
