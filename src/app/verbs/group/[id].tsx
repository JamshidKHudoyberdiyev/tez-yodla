import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { BackHeader, Button, Group, Screen, SectionLabel, T } from '@/components/ui';
import { GroupMark, VerbRow } from '@/components/VerbParts';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';
import { first, groupById, TOPICS, verbsOf, verbStatus } from '@/lib/verbs';
import { GROUP_SIZE } from '@/lib/srs';
import { shuffle } from '@/lib/drill';

/** Guruh sahifasi: qoida, misollar, fe'llar ro'yxati va o'rganish tugmasi */
export default function VerbGroup() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useStore();
  const g = groupById(String(id));
  if (!g) {
    return (
      <Screen>
        <BackHeader />
        <T size={15} color={colors.muted} style={{ textAlign: 'center', marginTop: 40 }}>Guruh topilmadi</T>
      </Screen>
    );
  }
  const list = verbsOf(g.id);
  const topic = TOPICS[g.topic];
  const fresh = list.filter((v) => verbStatus(state.verbs[v.key]) === 'new');
  const n = Math.min(GROUP_SIZE, fresh.length);
  const samples = list.slice(0, 2);
  return (
    <Screen footer={
      <View style={{ gap: 6 }}>
        {n ? <T size={12.5} color={colors.muted} style={{ textAlign: 'center' }}>{topic.id === 'pr' ? 'Tanishish · Rasm · Gap' : topic.id === 'pv' ? "Tanishish · Tanlash · Gaplar · Yozish" : `Tanishish · ${topic.pastStep} · Gaplar · ${topic.pairStep} · Yozish`}</T> : null}
        <Button title={n ? `${n} ta ${topic.unit} o'rganish` : 'Takrorlash'} iconRight="arrow-right"
          onPress={() => router.push({ pathname: '/verb-session', params: n ? { mode: 'learn', group: g.id } : { mode: 'practice', list: shuffle(list).slice(0, 10).map((v) => v.key).join(',') } })} />
      </View>
    }>
      <BackHeader title={g.title} />
      <View style={{ backgroundColor: colors.surface, borderRadius: 22, padding: 18, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <T w="bold" size={12} color={colors.forestText} style={{ flex: 1, letterSpacing: 1 }}>QOIDA</T>
          <GroupMark group={g} size={20} />
        </View>
        <T w="semibold" size={17} style={{ lineHeight: 24 }}>{g.rule}</T>
        <View style={{ height: 1, backgroundColor: colors.divider }} />
        {topic.id === 'pv' || topic.id === 'pr' ? samples.map((v) => (
          <T key={v.key} w="extrabold" size={17}>{v.base}<T size={17} color={colors.faint}>  —  </T><T w="semibold" size={16} color={colors.forestText}>{v.uz.split(/[,;]/)[0]}</T></T>
        )) : samples.map((v) => (
          <T key={v.key} w="extrabold" size={17}>
            {v.base}<T size={17} color={colors.faint}>  →  </T><T w="extrabold" size={17} color={colors.forestText}>{first(v.past)}</T><T size={17} color={colors.faint}>  →  </T><T w="extrabold" size={17} color={colors.forestText}>{first(v.part)}</T>
          </T>
        ))}
      </View>
      <SectionLabel>{`${topic.plural} · ${list.length}`}</SectionLabel>
      <Group>
        {list.map((v, i) => (
          <VerbRow key={v.key} verb={v} status={verbStatus(state.verbs[v.key])} first={i === 0}
            onPress={() => router.push({ pathname: '/verbs/[base]', params: { base: v.key } })} />
        ))}
      </Group>
    </Screen>
  );
}
