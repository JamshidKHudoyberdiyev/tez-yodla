import { isDue, type Card } from './srs';
import { TOPICS, verbByBase, type TopicId } from './verbs';

/**
 * Mavzular (bosh sahifadagi «Mavzular» qatori va «Mavzular» sahifasi uchun):
 * har biri — alohida bo'lim (o'z dashbordi, takrorlashi). Hozircha fe'llar va sifatlar;
 * qolganlari «Tez orada» ro'yxatida turadi (soxta raqamsiz).
 */
export interface TopicInfo {
  id: TopicId;
  title: string;
  /** Kartadagi qisqa misol */
  short: string;
  /** Ro'yxatdagi to'liq misol */
  example: string;
  total: number;
  started: number;
  due: number;
}

const EXAMPLES: Record<TopicId, [string, string]> = {
  verbs: ['buy · bought', 'buy · bought · bought'],
  adj: ['big · bigger', 'big · bigger · biggest'],
};

export const SOON_TOPICS: { title: string; example: string }[] = [
  { title: 'Predloglar', example: 'at · on · in' },
  { title: 'Phrasal verbs', example: 'get up · give up' },
  { title: "Noto'g'ri ko'plik", example: 'child · children' },
  { title: 'Artikllar', example: 'a · an · the' },
];

export function topicInfos(cards: Record<string, Card>, today: number): TopicInfo[] {
  return (Object.keys(TOPICS) as TopicId[]).map((id) => {
    const t = TOPICS[id];
    let started = 0;
    let due = 0;
    for (const c of Object.values(cards)) {
      if (verbByBase(c.wordId)?.topic !== id) continue;
      started++;
      if (isDue(c, today)) due++;
    }
    return { id, title: t.title, short: EXAMPLES[id][0], example: EXAMPLES[id][1], total: t.items.length, started, due };
  });
}

/** Mavzu bo'limiga o'tish manzili */
export const topicHref = (id: TopicId) => ({ pathname: '/verbs' as const, params: id === 'adj' ? { t: 'adj' } : {} });
