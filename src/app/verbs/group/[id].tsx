import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Fragment, useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { Mascot } from '@/components/Mascot';
import { BackHeader, Button, Group, Screen, SectionLabel, T } from '@/components/ui';
import { GroupMark, SoundRow, VerbRow } from '@/components/VerbParts';
import { useStore } from '@/lib/store';
import { speakTtsSequence, stopSpeech } from '@/lib/speech';
import { colors } from '@/lib/theme';
import { first, groupById, sectionsOf, TOPICS, verbsOf, verbStatus, type Section } from '@/lib/verbs';
import { GROUP_SIZE } from '@/lib/srs';
import { shuffle } from '@/lib/drill';

/** Guruh sahifasi: qoida, fe'llar ro'yxati (katta guruhlarda ohangdoshlar yonma-yon) va o'rganish tugmasi */
export default function VerbGroup() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useStore();
  useEffect(() => () => stopSpeech(), []);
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
  const isVerbs = topic.id === 'verbs';
  const fresh = list.filter((v) => verbStatus(state.verbs[v.key]) === 'new');
  const n = Math.min(GROUP_SIZE, fresh.length);
  const samples = list.slice(0, 2);
  const open = (key: string) => router.push({ pathname: '/verbs/[base]', params: { base: key } });
  // Ohangi: avval hamma o'tgan shakllar (blew, knew, grew), keyin III shakllar (blown, known, grown)
  const listen = (s: Section) => speakTtsSequence([...s.verbs.map((v) => first(v.past)), ...(s.verbs.some((v) => first(v.past) !== first(v.part)) ? s.verbs.map((v) => first(v.part)) : [])]);
  return (
    <Screen footer={
      <View style={{ gap: 6 }}>
        {n && !isVerbs ? <T size={12.5} color={colors.muted} style={{ textAlign: 'center' }}>{topic.id === 'pr' ? 'Tanishish · Rasm · Gap' : topic.id === 'pv' ? "Tanishish · Tanlash · Gaplar · Yozish" : `Tanishish · ${topic.pastStep} · Gaplar · ${topic.pairStep} · Yozish`}</T> : null}
        <Button title={n ? `${n} ta ${topic.unit} o'rganish` : 'Takrorlash'} iconRight="arrow-right"
          onPress={() => router.push({ pathname: '/verb-session', params: n ? { mode: 'learn', group: g.id } : { mode: 'practice', list: shuffle(list).slice(0, 10).map((v) => v.key).join(',') } })} />
      </View>
    }>
      <BackHeader title={g.title} />
      {isVerbs ? (
        <>
          <View style={{ backgroundColor: colors.forest, borderRadius: 28, padding: 20, paddingRight: 118, minHeight: 124, justifyContent: 'center', gap: 8, overflow: 'hidden' }}>
            <T w="extrabold" size={17.5} color="#FFFFFF" style={{ lineHeight: 24 }}>{g.rule}</T>
            <T w="bold" size={14} color={colors.lime}>{fresh.length ? `${list.length} tadan ${list.length - fresh.length} tasi o'rganildi` : "Hammasi o'rganildi!"}</T>
            <Mascot pose="wave" height={116} style={{ position: 'absolute', right: 4, bottom: -12 }} />
          </View>
          {sectionsOf(g.id).map((s, i) => (
            <Fragment key={s.title || i}>
              {s.title ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6, marginBottom: -4, marginHorizontal: 4 }}>
                  <View style={{ flex: 1 }}>
                    <T w="extrabold" size={18} accessibilityRole="header">{s.title}  <T size={13} color={colors.muted}>{s.verbs.length} ta</T></T>
                    {s.note ? <T size={13} color={colors.muted}>{s.note}</T> : null}
                  </View>
                  {s.past ? (
                    <Pressable accessibilityRole="button" accessibilityLabel={`${s.title} ohangini eshitish`} hitSlop={8} onPress={() => listen(s)}
                      style={({ pressed }) => ({ height: 36, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.6 : 1 })}>
                      <Feather name="volume-2" size={17} color={colors.forestText} />
                      <T w="bold" size={14} color={colors.forestText}>Eshitish</T>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
              <Group>
                {s.verbs.map((v, k) => <SoundRow key={v.key} verb={v} status={verbStatus(state.verbs[v.key])} first={k === 0} past={s.past} part={s.part} onPress={() => open(v.key)} />)}
              </Group>
            </Fragment>
          ))}
        </>
      ) : (
        <>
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
            {list.map((v, i) => <VerbRow key={v.key} verb={v} status={verbStatus(state.verbs[v.key])} first={i === 0} onPress={() => open(v.key)} />)}
          </Group>
        </>
      )}
    </Screen>
  );
}
