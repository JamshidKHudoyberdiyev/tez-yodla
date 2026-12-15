import { senseKey } from '@/lib/decks';
import { WORDS } from '@/data/words';
import { cardInfoKeys, emojiOf, meaningOf } from '@/data/cardInfo';

const FUNCTION_POS = ['olmosh', "ko'makchi", "bog'lovchi", 'son'];
/** So'roq so'zlari: tarjimaning o'zi yetarli */
const QUESTION_WORDS = ['where', 'when', 'why', 'how'];

describe('cardInfo', () => {
  const keys = new Set(WORDS.map((w) => senseKey(w)));

  it("har kalit lug'atdagi so'zga tegishli (xato yozilmagan)", () => {
    expect(cardInfoKeys().filter((k) => !keys.has(k))).toEqual([]);
  });

  it("A1 dagi har bir ot, fe'l, sifat va ravishda «Ma'nosi» bor", () => {
    const missing = WORDS.filter((w) => w.level === 'A1' && !FUNCTION_POS.includes(w.pos ?? '') && !QUESTION_WORDS.includes(w.word) && !meaningOf(senseKey(w))).map((w) => w.word);
    expect([...new Set(missing)]).toEqual([]);
  });

  it("izoh qisqa va nuqta bilan tugaydi, emoji bitta belgi", () => {
    for (const k of cardInfoKeys()) {
      const m = meaningOf(k);
      if (m) { expect(m.split(' ').length).toBeLessThanOrEqual(16); expect(m.endsWith('.')).toBe(true); }
      const e = emojiOf(k);
      if (e) expect(e.length).toBeLessThanOrEqual(8);
    }
  });
});
