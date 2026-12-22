import { cleanExample, decodeEntities, lookupEnglish, lookupWord, OfflineError, parseEnglishOptions, cyrToLat, parseDictionary, parseMyMemory, parseUzOptions, resolveBase } from './lookup';

describe('lookup', () => {
  it('transliterates Uzbek Cyrillic', () => {
    expect(cyrToLat('ўжар')).toBe("o'jar");
    expect(cyrToLat('Ғалаба ва ер')).toBe("G'alaba va yer");
    expect(cyrToLat('omad')).toBe('omad');
  });

  it('parses MyMemory answers', () => {
    expect(parseMyMemory({ responseStatus: 200, responseData: { translatedText: 'Qaysar.' } }, 'stubborn')).toBe('qaysar');
    expect(parseMyMemory({ responseStatus: 200, responseData: { translatedText: 'stubborn' } }, 'stubborn')).toBeNull();
    expect(parseMyMemory({ responseStatus: 429, responseData: { translatedText: 'MYMEMORY WARNING: YOU USED ALL' } }, 'x')).toBeNull();
    expect(parseMyMemory(null, 'x')).toBeNull();
  });

  it('parses Free Dictionary answers', () => {
    const json = [{ word: 'stubborn', phonetic: '/ˈstʌbən/', meanings: [{ partOfSpeech: 'adjective', definitions: [{ definition: 'x' }, { definition: 'y', example: 'a stubborn child' }] }] }];
    expect(parseDictionary(json)).toEqual({ ipa: '/ˈstʌbən/', pos: 'sifat', example: 'A stubborn child.' });
    expect(parseDictionary({ title: 'No Definitions Found' })).toBeNull();
  });
});

describe('parseEnglishOptions', () => {
  it('collects short English options from MyMemory', () => {
    const j = { responseStatus: 200, responseData: { translatedText: 'Mushroom' }, matches: [{ translation: 'mushroom', quality: 100 }, { translation: 'fungus', quality: 80 }, { translation: 'Это гриб', quality: 70 }, { translation: 'a very long sentence about mushrooms here', quality: 90 }] };
    expect(parseEnglishOptions(j, "qo'ziqorin")).toEqual(['mushroom', 'fungus']);
  });
  it('ignores untranslated or failed responses', () => {
    expect(parseEnglishOptions({ responseStatus: 200, responseData: { translatedText: 'kitobxon' } }, 'kitobxon')).toEqual([]);
    expect(parseEnglishOptions({ responseStatus: 403 }, 'x')).toEqual([]);
  });
});

test("HTML belgilari ochiladi: tutuq belgisi to'g'ri chiqadi", () => {
  expect(decodeEntities('tug&#39;ilgan')).toBe("tug'ilgan");
  expect(decodeEntities('o&#x27;qimoq &amp; yozmoq')).toBe("o'qimoq & yozmoq");
  expect(parseMyMemory({ responseStatus: 200, responseData: { translatedText: 'tug&#39;ilgan' } }, 'born')).toBe("tug'ilgan");
});

describe('parseUzOptions', () => {
  it('collects short Latin Uzbek meanings from translation and matches', () => {
    const j = { responseStatus: 200, responseData: { translatedText: "O'ldirmoq" }, matches: [{ segment: 'kill', translation: 'nobud qilmoq, vaqt o&#39;tkazmoq', quality: 80 }, { segment: 'Kill', translation: 'kill', quality: 90 }, { segment: 'kill', translation: 'yomon', quality: 10 }, { segment: 'They kill the snake', translation: 'ular ilonni', quality: 90 }] };
    expect(parseUzOptions(j, 'kill')).toEqual(["o'ldirmoq", 'nobud qilmoq', "vaqt o'tkazmoq"]);
  });
  it('drops religious phrases, sentences and long glosses', () => {
    const j = { responseStatus: 200, responseData: { translatedText: 'Ana o‘shalarga Adn jannatlar bordir' }, matches: [
      { segment: 'that', translation: '(Ushbu oyat ma\'nosida «nishonlar» deb tarjima qilgan ibora', quality: 80 },
      { segment: 'that', translation: 'u, ana u', quality: 80 },
      { segment: 'that', translation: 'Alloh g‘olib va hikmatli zotdir', quality: 80 }] };
    expect(parseUzOptions(j, 'that')).toEqual(['u', 'ana u']);
    expect(parseMyMemory(j, 'that')).toBeNull();
  });
});

describe("bazada yo'q so'zlar", () => {
  const reply = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body });
  const realFetch = global.fetch;
  afterEach(() => { global.fetch = realFetch; });

  it('skips rude, quoted and advert examples', () => {
    const d = (example: string) => ({ example });
    const json = [{ meanings: [{ partOfSpeech: 'noun', definitions: [d('2001, "Gary", Wanna See Porn? Take a Look At These'), d('CLICK HERE now'), d('she hurt her thumb')] }] }];
    expect(parseDictionary(json)?.example).toBe('She hurt her thumb.');
    expect(cleanExample('Oh damn it, I laddered my tights!')).toBe(false);
    expect(cleanExample('The class passed the assessment.')).toBe(true);
  });
  it('takes the part of speech with most definitions', () => {
    const m = (partOfSpeech: string, n: number) => ({ partOfSpeech, definitions: Array(n).fill({}) });
    expect(parseDictionary([{ meanings: [m('noun', 1), m('adjective', 4)] }])?.pos).toBe('sifat');
  });
  it('matches part of speech and example to the translation', () => {
    const json = [{ meanings: [{ partOfSpeech: 'noun', definitions: [{ example: 'He hurt his thumb.' }] }, { partOfSpeech: 'verb', definitions: [{ example: 'to thumb the touch-hole of a cannon' }, { example: 'I thumbed through the book.' }] }] }];
    expect(parseDictionary(json, 'bosh barmoq')).toMatchObject({ pos: 'ot', example: 'He hurt his thumb.' });
    expect(parseDictionary(json, 'varaqlamoq')).toMatchObject({ pos: "fe'l", example: 'I thumbed through the book.' });
  });
  it('drops Russian and prefers machine translation over foreign memory entries', () => {
    const j = { responseStatus: 200, responseData: { translatedText: 'узбекский' }, matches: [
      { segment: 'Gorgeous \n', translation: 'узбекский', quality: '74', 'created-by': 'MateCat' },
      { segment: 'gorgeous', translation: 'ajoyib', quality: 70, 'created-by': 'MT!' }] };
    expect(parseUzOptions(j, 'gorgeous')).toEqual(['ajoyib']);
    expect(decodeEntities('vaqtni chog &#39;o&#39;tkazish')).toBe("vaqtni chog' o'tkazish");
  });
  it('checks the base form against the dictionary', async () => {
    const good = new Set(['hike']);
    global.fetch = (async (u: string) => reply(good.has(u.split('/').pop()!) ? 200 : 404, {})) as unknown as typeof fetch;
    expect(await resolveBase('hiking', ['hik', 'hike'])).toBe('hike');
    expect(await resolveBase('Groundbreaking', ['groundbreak', 'groundbreake'])).toBe('groundbreaking');
  });
  it('tells «no internet» from «not found»', async () => {
    global.fetch = (async () => { throw new Error('network'); }) as unknown as typeof fetch;
    await expect(lookupWord('sibling')).rejects.toBeInstanceOf(OfflineError);
    await expect(lookupEnglish('sabr')).rejects.toBeInstanceOf(OfflineError);
    expect((await lookupWord('hang out'))?.translation).toContain("vaqt o'tkazmoq");
    global.fetch = (async () => reply(404, {})) as unknown as typeof fetch;
    expect(await lookupWord('rizz')).toBeNull();
  });
});
