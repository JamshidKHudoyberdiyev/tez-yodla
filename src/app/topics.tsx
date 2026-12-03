import { View } from 'react-native';
import { SoonRow, TopicRow } from '@/components/TopicCards';
import { BackHeader, Group, Screen, T } from '@/components/ui';
import { useStore } from '@/lib/store';
import { SOON_TOPICS, topicInfos } from '@/lib/topics';

/** «Mavzular»: davom etayotganlar, yangilari va tez orada keladiganlar */
export default function Topics() {
  const { state, today } = useStore();
  const all = topicInfos(state.verbs, today);
  const going = all.filter((t) => t.started);
  const fresh = all.filter((t) => !t.started);
  const section = (title: string) => <T w="extrabold" size={18} accessibilityRole="header" style={{ marginTop: 6, marginLeft: 4 }}>{title}</T>;
  return (
    <Screen>
      <BackHeader title="Mavzular" />
      {going.length ? (
        <>
          {section('Davom etyapti')}
          <Group>{going.map((t, i) => <TopicRow key={t.id} t={t} first={i === 0} />)}</Group>
        </>
      ) : null}
      {fresh.length ? (
        <>
          {section('Yangi')}
          <Group>{fresh.map((t, i) => <TopicRow key={t.id} t={t} first={i === 0} />)}</Group>
        </>
      ) : null}
      {section('Tez orada')}
      <View style={{ opacity: 0.8 }}>
        <Group>{SOON_TOPICS.map((s, i) => <SoonRow key={s.title} title={s.title} example={s.example} first={i === 0} />)}</Group>
      </View>
    </Screen>
  );
}
