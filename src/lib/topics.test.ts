import { newCard } from './srs';
import { SOON_TOPICS, topicInfos } from './topics';

describe('mavzular', () => {
  it('har mavzu o\'z kartalarini sanaydi, takrorlash soni bilan', () => {
    const c = (k: string, due: number) => ({ ...newCard(k), state: 'review' as const, stage: 1, due, learnedOn: 90 });
    const cards = { go: c('go', 100), buy: c('buy', 105), 'adj:big': c('adj:big', 99) };
    const [verbs, adj] = topicInfos(cards, 100);
    expect(verbs).toMatchObject({ id: 'verbs', started: 2, due: 1, total: 92 });
    expect(adj).toMatchObject({ id: 'adj', started: 1, due: 1, total: 53 });
    expect(topicInfos({}, 100).every((t) => t.started === 0 && t.due === 0)).toBe(true);
    expect(SOON_TOPICS.map((s) => s.title)).not.toContain('Predloglar');
    expect(topicInfos({}, 100).map((t) => t.id)).toContain('pr');
  });
});
