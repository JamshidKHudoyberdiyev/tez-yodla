import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Fragment, useMemo, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { BackHeader, Group, RoundIconButton, Screen, T } from '@/components/ui';
import { VerbRow } from '@/components/VerbParts';
import { TodayCard, TopicHero } from '@/components/TopicDash';
import { shuffle } from '@/lib/drill';
import { useStore } from '@/lib/store';
import { colors, font } from '@/lib/theme';
import { searchVerbs, topicTasks, TOPICS, verbsOf, verbStats, verbStatus, type TopicId, type TopicTask, type VerbGroup } from '@/lib/verbs';

/** Mavzu guruhi belgisi ranglari. colors mavzu almashganda joyida yangilanadi — shuning uchun har chizishda o'qiladi */
const tintOf = (t: NonNullable<VerbGroup['tint']>): [string, string] => ({
  amber: [colors.amberSoft, colors.amber], blue: [colors.blueSoft, colors.blue], lime: [colors.limeSoft, colors.forestText],
  purple: [colors.purpleSoft, colors.inkSoft], peach: [colors.peach, colors.error],
} as Record<string, [string, string]>)[t];

/** «Noto'g'ri fe'llar», «Sifat darajalari» (?t=adj) yoki «Phrasal verbs» (?t=pv) bo'limi: dashbord (halqa, bugungi vazifa), guruhlar | hammasi, qidiruv */
export default function VerbsHub() {
  const { t } = useLocalSearchParams<{ t?: string }>();
  const topic = TOPICS[(t === 'adj' || t === 'pv' || t === 'pr' ? t : 'verbs') as TopicId];
  const ITEMS = topic.items;
  const { state, today } = useStore();
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<'groups' | 'all'>('groups');
  const [searching, setSearching] = useState(false);
  const tasks = topicTasks(topic.id, state.verbs, state.verbMistakes, state.verbAnswers ?? [], today);
  const run = (task: TopicTask) => {
    if (task.id === 'review') return router.push({ pathname: '/verb-session', params: { mode: 'review', t: topic.id } });
    if (task.id === 'hard') return router.push({ pathname: '/verb-session', params: { mode: 'hard', t: topic.id } });
    if (task.group) router.push({ pathname: '/verb-session', params: { mode: 'learn', group: task.group.id } });
  };
  // Hammasi bajarilgach: yana yangilar yoki o'rganilganlardan aralash mashq
  const extra = () => {
    const g = topic.groups.find((x) => verbsOf(x.id).some((v) => !state.verbs[v.key]));
    if (g) return router.push({ pathname: '/verb-session', params: { mode: 'learn', group: g.id } });
    const started = ITEMS.filter((v) => state.verbs[v.key]);
    router.push({ pathname: '/verb-session', params: { mode: 'practice', list: shuffle(started).slice(0, 10).map((v) => v.key).join(','), nonce: String(Date.now()) } });
  };
  const status = (base: string) => verbStatus(state.verbs[base]);
  const st = verbStats(state.verbs, state.verbMistakes, state.verbAnswers ?? [], today, topic.id);
  const results = useMemo(() => searchVerbs(q, topic.id), [q, topic.id]);
  const open = (base: string) => router.push({ pathname: '/verbs/[base]', params: { base } });

  const letters = useMemo(() => {
    const m = new Map<string, typeof ITEMS>();
    for (const v of ITEMS) {
      const k = v.base[0].toUpperCase();
      m.set(k, [...(m.get(k) ?? []), v]);
    }
    return [...m.entries()];
  }, [ITEMS]);

  return (
    <Screen>
      <BackHeader title={topic.title} right={
        <RoundIconButton icon={searching ? 'x' : 'search'} label={searching ? 'Qidiruvni yopish' : 'Qidirish'} onPress={() => { setSearching(!searching); setQ(''); }} />
      } />
      {searching ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 50, paddingHorizontal: 14, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: q ? colors.forest : colors.line }}>
        <Feather name="search" size={19} color={colors.muted} />
        <TextInput value={q} onChangeText={setQ} placeholder={topic.search} placeholderTextColor={colors.placeholder}
          autoCapitalize="none" autoCorrect={false} returnKeyType="search" accessibilityLabel={topic.search} autoFocus
          style={{ flex: 1, fontFamily: font.medium, fontSize: 16, color: colors.ink, paddingVertical: 0 }} />
        {q ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Tozalash" hitSlop={8} onPress={() => setQ('')}
            style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: colors.divider, alignItems: 'center', justifyContent: 'center' }}>
            <Feather name="x" size={13} color={colors.muted} />
          </Pressable>
        ) : null}
      </View> : null}

      {q.trim() ? (
        results.length ? (
          <>
            <T w="bold" size={12} color={colors.muted} style={{ letterSpacing: 1, marginLeft: 4 }}>{results.length} TA NATIJA</T>
            <Group>{results.map((v, i) => <VerbRow key={v.key} verb={v} status={status(v.key)} first={i === 0} onPress={() => open(v.key)} />)}</Group>
            <T size={13} color={colors.muted} style={{ marginHorizontal: 4 }}>Uchala shakl va tarjima bo'yicha qidiradi.</T>
          </>
        ) : (
          <T size={15} color={colors.muted} style={{ textAlign: 'center', marginTop: 24 }}>«{q.trim()}» topilmadi</T>
        )
      ) : (
        <>
          <TopicHero total={ITEMS.length} unit={topic.unit} st={st} mascot={topic.id !== 'adj'} />
          <TodayCard unit={topic.unit} tasks={tasks} onRun={run} onExtra={extra} />

          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 4, marginHorizontal: 4 }}>
            <T w="extrabold" size={18} accessibilityRole="header">{tab === 'groups' ? 'Guruhlar' : `Hammasi · ${ITEMS.length}`}</T>
            <Pressable accessibilityRole="button" hitSlop={10} onPress={() => setTab(tab === 'groups' ? 'all' : 'groups')}>
              <T w="bold" size={13.5} color={colors.forestText}>{tab === 'groups' ? `Hammasi ${ITEMS.length}` : 'Guruhlar'}</T>
            </Pressable>
          </View>

          {tab === 'groups' ? (
            <Group>
              {topic.groups.map((g, i) => {
                const list = verbsOf(g.id);
                const done = list.filter((v) => status(v.key) !== 'new').length;
                const s = list.find((v) => v.base === g.sample);
                return (
                  <Pressable key={g.id} accessibilityRole="button" accessibilityLabel={`${g.title}: ${list.length} ta ${topic.unit}, ${done} tasi o'rganildi`}
                    onPress={() => router.push({ pathname: '/verbs/group/[id]', params: { id: g.id } })}
                    style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 76, paddingVertical: 12, paddingLeft: 14, paddingRight: 16, borderTopWidth: i ? 1 : 0, borderTopColor: colors.divider, backgroundColor: g.id === 'top' ? colors.limeWash : 'transparent', opacity: pressed ? 0.7 : 1 })}>
                    {/* Mavzu guruhi: rangli belgi; boshqalarda ixcham yorliq «A‑B‑B», «+er»; to'liq yopilganda — to'q yashil */}
                    {g.icon ? (
                      <View style={{ width: g.id === 'top' ? 60 : 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: done === list.length ? colors.forest : tintOf(g.tint ?? 'lime')[0] }}>
                        <Feather name={g.icon} size={20} color={done === list.length ? colors.lime : tintOf(g.tint ?? 'lime')[1]} />
                      </View>
                    ) : <View style={{ minWidth: topic.id === 'verbs' ? 60 : 52, height: 30, paddingHorizontal: 8, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
                      backgroundColor: done === list.length ? colors.forest : colors.limeSoft }}>
                      <T w="extrabold" size={12.5} color={done === list.length ? colors.lime : colors.forestText}>{g.badge ?? (g.formula ?? []).join('‑')}</T>
                    </View>}
                    <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <T w="extrabold" size={15.5} numberOfLines={1} style={{ flex: 1 }}>{g.title}</T>
                        {done === list.length ? <Feather name="check" size={15} color={colors.forestText} accessibilityLabel="Yopilgan" />
                          : <T w="bold" size={13} color={done ? colors.ink : colors.muted}>{done}/{list.length}</T>}
                      </View>
                      {topic.id === 'pv' || topic.id === 'pr' ? <T size={13} color={colors.muted} numberOfLines={1}>{list.slice(0, topic.id === 'pr' ? 5 : 3).map((v) => v.base).join(' · ')}</T>
                        : g.id === 'top' ? <T size={13} color={colors.muted} numberOfLines={1}>go, see, take, know, get</T>
                        : s ? <T size={13} color={colors.muted} numberOfLines={1}>{s.base} · {s.past} · {s.part}</T> : null}
                      <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.divider, overflow: 'hidden', marginTop: 6 }}>
                        <View style={{ width: `${(done / list.length) * 100}%`, height: 6, borderRadius: 3, backgroundColor: done === list.length ? colors.forest : colors.lime }} />
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </Group>
          ) : (
            letters.map(([letter, list]) => (
              <Fragment key={letter}>
                <T w="extrabold" size={13} color={colors.muted} style={{ marginLeft: 4, marginBottom: -8 }}>{letter}</T>
                <Group>{list.map((v, i) => <VerbRow key={v.key} verb={v} status={status(v.key)} first={i === 0} onPress={() => open(v.key)} />)}</Group>
              </Fragment>
            ))
          )}
        </>
      )}
    </Screen>
  );
}
