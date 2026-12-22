import { useMemo } from 'react';
import { Share, View } from 'react-native';
import { HappyIrbis } from '@/components/Cheer';
import { Breathe, Pop, RollNumber } from '@/components/Motion';
import { DayGoal, Flame, FreezeChip, WeekStrip } from '@/components/Streak';
import { Button, T } from '@/components/ui';
import { DAY_GOAL, milestoneLabel, type StreakInfo } from '@/lib/streak';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

/**
 * Mashg'ulot oxirida streak natijasi (so'zlar va fe'llar mashqida bir xil):
 * kun sanaldi (+1), birinchi kun, marra (alohida medal + ulashish), muzlatish yoki «yana N ta».
 */
export function StreakResult({ counted, first, milestone, freezeGained, info, before, today, summary, onMore, moreLabel, perfect }: {
  counted: boolean; first: boolean; milestone: number | null; freezeGained: boolean; info: StreakInfo; before: number; today: number; summary: string;
  onMore: () => void;
  /** Xatosiz tugadi — Irbis kubok ko'taradi */
  perfect?: boolean;
  /** «Yana N ta» tugmasi matni (bo'lmasa — avtomatik) */
  moreLabel?: string;
}) {
  if (!info.todayDone) {
    const left = Math.max(1, DAY_GOAL - info.todayCount);
    return (
      <View style={{ backgroundColor: colors.surface, borderRadius: 26, padding: 18, gap: 12, marginTop: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Flame size={34} dim />
          <View style={{ flex: 1 }}>
            <T w="extrabold" size={17}>Kun sanalishiga yana {left} ta</T>
            <T size={13} color={colors.muted}>Bugun {info.todayCount} ta mashq · streak: {info.current} kun</T>
          </View>
        </View>
        <DayGoal count={info.todayCount} />
        <Button title={moreLabel ?? `Yana ${left} ta`} iconRight="arrow-right" small onPress={onMore} />
      </View>
    );
  }
  if (!counted) return null; // bugun avvalroq sanalgan — qayta tabriklamaymiz
  if (milestone) return <Milestone m={milestone} info={info} today={today} freezeGained={freezeGained} perfect={perfect} />;
  return (
    <View style={{ alignItems: 'center', gap: 4, marginTop: 8 }}>
      {/* Irbis va olov yonma-yon: kun sanaldi */}
      <View style={{ width: 250, height: 176, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', width: 176, height: 176, borderRadius: 88, backgroundColor: colors.peach, opacity: 0.8 }} />
        <HappyIrbis perfect={perfect} height={160} confetti={false} />
        <View style={{ marginLeft: -22, marginBottom: 2 }}><Breathe delay={700}><Flame size={88} /></Breathe></View>
        <Pop from={0} delay={500} style={{ position: 'absolute', right: 14, top: 30 }}>
          <View style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, backgroundColor: colors.forest, transform: [{ rotate: '8deg' }] }}>
            <T w="extrabold" size={17} color={colors.lime}>+1</T>
          </View>
        </Pop>
      </View>
      <View accessible accessibilityLabel={`${info.current} kunlik streak`} style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
        {before > 0 && before !== info.current ? <T w="extrabold" size={36} color={colors.faint} style={{ textDecorationLine: 'line-through', lineHeight: 44 }}>{before}</T> : null}
        <RollNumber from={before} to={info.current} render={(n) => <T w="extrabold" size={76} style={{ lineHeight: 84, letterSpacing: -3 }}>{n}</T>} />
      </View>
      <T w="extrabold" size={22} accessibilityRole="header">{first ? 'Birinchi kun!' : 'kunlik streak!'}</T>
      <T size={15} color={colors.muted} style={{ textAlign: 'center', maxWidth: 300, lineHeight: 21 }}>
        {first ? "Ertaga yana kirsangiz, o'rganganlaringiz mustahkamlanadi va streak 2 kun bo'ladi." : `${summary ? summary + ' ' : ''}Ertaga ham kirsangiz — ${info.current + 1}-kun.`}
      </T>
      <View style={{ alignSelf: 'stretch', backgroundColor: colors.surface, borderRadius: 22, padding: 14, gap: 12, marginTop: 8 }}>
        <WeekStrip info={info} today={today} />
        {info.nextMilestone ? (
          <T size={13} color={colors.muted} style={{ borderTopWidth: 1, borderTopColor: colors.divider, paddingTop: 10 }}>
            Keyingi marra — <T w="extrabold" size={13}>{milestoneLabel(info.nextMilestone)}</T> ({info.nextMilestone - info.current === 1 ? 'ertaga' : `${info.nextMilestone - info.current} kundan keyin`})
          </T>
        ) : null}
        {freezeGained ? <FreezeLine n={info.freezes} /> : null}
      </View>
    </View>
  );
}

function FreezeLine({ n }: { n: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <FreezeChip n={n} />
      <T size={13} color={colors.blue} style={{ flex: 1 }}>+1 muzlatish: bir kun kira olmasangiz, streak saqlanadi</T>
    </View>
  );
}

/** Marra (3, 7, 14, 30 … kun): medal, shu davr natijasi va ulashish */
function Milestone({ m, info, today, freezeGained, perfect }: { m: number; info: StreakInfo; today: number; freezeGained: boolean; perfect?: boolean }) {
  const { state } = useStore();
  const since = today - m + 1;
  const sum = useMemo(() => {
    const words = Object.values(state.cards).filter((c) => c.learnedOn != null && c.learnedOn >= since).length;
    const verbs = Object.values(state.verbs).filter((c) => c.learnedOn != null && c.learnedOn >= since).length;
    let reviews = 0;
    for (const [d, l] of Object.entries(state.log)) if (Number(d) >= since) reviews += l.reviewed + (l.verbs ?? 0);
    return { words, verbs, reviews };
  }, [state.cards, state.verbs, state.log, since]);
  const label = milestoneLabel(m);
  const share = () => {
    Share.share({ message: `Tez Yodla'da ${m} kun ketma-ket ingliz tilini o'rganyapman! Shu davrda ${sum.words} ta so'z va ${sum.verbs} ta noto'g'ri fe'l o'rgandim.` }).catch(() => {});
  };
  return (
    <View style={{ alignItems: 'center', gap: 6, marginTop: 8 }}>
      <Pop from={0.6}>
        <View style={{ width: 200, height: 200, borderRadius: 100, backgroundColor: colors.limeSoft, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 176, height: 176, borderRadius: 88, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 160, height: 160, borderRadius: 80, backgroundColor: colors.forest, alignItems: 'center', justifyContent: 'center' }}
              accessible accessibilityLabel={`${m} kunlik marra`}>
              <T w="extrabold" size={m >= 100 ? 58 : 70} color="#FFFFFF" style={{ letterSpacing: -3, lineHeight: m >= 100 ? 66 : 78 }}>{m}</T>
              <T w="extrabold" size={13} color={colors.lime} style={{ letterSpacing: 2 }}>KUN</T>
            </View>
          </View>
          <View style={{ position: 'absolute', right: 0, bottom: 6 }}><Breathe delay={600}><Flame size={58} /></Breathe></View>
          <View style={{ position: 'absolute', left: -46, bottom: -6 }}><HappyIrbis perfect={perfect} height={112} confetti={false} /></View>
        </View>
      </Pop>
      <T w="extrabold" size={27} accessibilityRole="header" style={{ marginTop: 8 }}>{label}lik odat!</T>
      <T size={15} color={colors.muted} style={{ textAlign: 'center', maxWidth: 310, lineHeight: 21 }}>
        {m} kun ketma-ket o'qidingiz. Bu endi odat — tashlab qo'ymang.
      </T>
      <View style={{ alignSelf: 'stretch', backgroundColor: colors.surface, borderRadius: 22, padding: 14, gap: 12, marginTop: 8 }}>
        <T w="bold" size={12} color={colors.muted} style={{ letterSpacing: 1 }}>SHU {m} KUNDA</T>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[[sum.words, "so'z"], [sum.verbs, "fe'l"], [sum.reviews, 'takror']].map(([v, l]) => (
            <View key={l} style={{ flex: 1, borderRadius: 14, backgroundColor: colors.surfaceMuted, paddingVertical: 10, alignItems: 'center' }}>
              <T w="extrabold" size={20}>{v}</T>
              <T size={11.5} color={colors.muted}>{l}</T>
            </View>
          ))}
        </View>
        {freezeGained ? <View style={{ borderTopWidth: 1, borderTopColor: colors.divider, paddingTop: 12 }}><FreezeLine n={info.freezes} /></View> : null}
        <Button title="Natijani ulashish" icon="share" variant="outline" small onPress={share} />
      </View>
    </View>
  );
}
