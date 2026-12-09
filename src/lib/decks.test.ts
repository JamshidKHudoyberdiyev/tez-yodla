import { cardsByWord, deckProgress, OTHER_SENSE, senseKey, wordStatus } from './decks';
import { WORDS } from '../data/words';
import { todayPlan } from './plan';
import { completeLearning, gradeCard, newCard } from './srs';

const T = 20000;

describe("to'plam holati", () => {
  test("so'z holati: yangi → o'rganilyapti → o'rganildi", () => {
    expect(wordStatus(undefined)).toBe('new');
    expect(wordStatus(newCard('a'))).toBe('new');
    const c0 = completeLearning(newCard('a'), T);
    expect(wordStatus(c0)).toBe('learning');
    const c1 = gradeCard(c0, 'good', T + 1);
    const c2 = gradeCard(c1, 'good', T + 4);
    expect(wordStatus(c2)).toBe('learned');
    expect(wordStatus(gradeCard(c2, 'again', T + 11))).toBe('learning');
  });

  test("to'plam progressi", () => {
    const words = ['a', 'b', 'c'].map((id) => ({ id, word: id, translation: id, deckId: 'd', level: 'A1' as const }));
    const p = deckProgress(words as never, { a: completeLearning(newCard('a'), T) });
    expect(p).toEqual({ total: 3, learned: 0, learning: 1, started: 1 });
  });

  test("boshqa to'plamda o'rganilgan bir xil so'z ham hisobga olinadi", () => {
    const core = { id: 'core:bread', word: 'bread', translation: 'non', deckId: 'core' };
    const kit = { id: 'kitchen:bread', word: 'bread', translation: 'non', deckId: 'kitchen' };
    const cards = { 'core:bread': completeLearning(newCard('core:bread'), T) };
    expect(deckProgress([kit], cards).started).toBe(0);
    expect(deckProgress([kit], cards, cardsByWord([core, kit], cards)).started).toBe(1);
  });

  test("boshqa ma'nodagi so'z (tie: bog'lamoq / galstuk) alohida o'rgatiladi", () => {
    const a2 = { id: 'a2:tie', word: 'tie', translation: "bog'lamoq", deckId: 'a2' };
    const clo = { id: 'clothes:tie', word: 'tie', translation: 'galstuk', deckId: 'clothes' };
    expect(senseKey(a2)).toBe('tie');
    expect(senseKey(clo)).toBe('tie#clothes');
    const cards = { 'a2:tie': completeLearning(newCard('a2:tie'), T) };
    expect(deckProgress([clo], cards, cardsByWord([a2, clo], cards)).started).toBe(0);
    const p = todayPlan({ words: [a2, clo] as never, cards, activeDecks: ['a2', 'clothes'], knownLemmas: new Set(), dailyNew: 5, log: {}, today: T });
    expect(p.newWords.map((w) => w.id)).toEqual(['clothes:tie']);
  });

  test("omonimlar ro'yxatidagi har so'z haqiqatan o'sha to'plamda bor va tarjimasi boshqacha", () => {
    for (const [word, decks] of Object.entries(OTHER_SENSE)) {
      const all = WORDS.filter((w) => w.word.toLowerCase() === word);
      for (const d of decks) {
        const here = all.find((w) => w.deckId === d);
        expect(here).toBeDefined();
        expect(all.some((w) => w.deckId !== d && w.translation !== here!.translation)).toBe(true);
      }
    }
  });
});
