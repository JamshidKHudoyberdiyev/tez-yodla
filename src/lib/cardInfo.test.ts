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

  it("A1, A2 va B1 dagi har bir ot, fe'l, sifat va ravishda «Ma'nosi» bor", () => {
    const missing = WORDS.filter((w) => ['A1', 'A2', 'B1'].includes(w.level ?? '') && !FUNCTION_POS.includes(w.pos ?? '') && !QUESTION_WORDS.includes(w.word) && !meaningOf(senseKey(w))).map((w) => w.word);
    expect([...new Set(missing)]).toEqual([]);
  });

  it("izoh Essential uslubida: to'liq gap, so'zning o'zi bor, 22 so'zdan oshmaydi (ikki ma'noli so'zlarda ikki gap)", () => {
    for (const k of cardInfoKeys()) {
      const m = meaningOf(k);
      if (m) {
        const head = k.split('#')[0].toLowerCase();
        expect([k, m.toLowerCase().includes(head)]).toEqual([k, true]);
        expect([k, /^[A-Z]/.test(m) && m.endsWith('.')]).toEqual([k, true]);
        expect([k, m.split(' ').length <= 22]).toEqual([k, true]);
      }
      const e = emojiOf(k);
      if (e) expect(e.length).toBeLessThanOrEqual(8);
    }
  });

  it("bitta emoji faqat bitta so'zga beriladi", () => {
    const seen = new Map<string, string>();
    const dups: string[] = [];
    for (const k of cardInfoKeys()) {
      const e = emojiOf(k);
      if (!e) continue;
      if (seen.has(e)) dups.push(`${e} ${seen.get(e)} / ${k}`);
      else seen.set(e, k);
    }
    expect(dups).toEqual([]);
  });
});
