import { LightHeader } from '@/components/LightHeader';
import { Mascot } from '@/components/Mascot';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Plant } from '@/components/Art';
import { CheerCard } from '@/components/Cheer';
import { Confetti } from '@/components/Motion';
import { Flame } from '@/components/Streak';
import { StreakResult } from '@/components/StreakResult';
import { MILESTONES, type StreakInfo } from '@/lib/streak';
import { Button, Group, RoundIconButton, Screen, SectionLabel, T } from '@/components/ui';
import { FormsLine } from '@/components/VerbParts';
import { PrepFillStep, PrepLearnStep, PrepPickStep, PrepSceneStep } from '@/components/PrepSteps';
import { FillStep, FormStep, LearnStep, PairStep, ParticleStep, PastStep, RecallStep, WriteStep } from '@/components/VerbSteps';
import { GROUP_SIZE, isDue } from '@/lib/srs';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';
import { formTask, ownPair, pairOf, sceneOf, TOPICS, verbByBase, verbsOf, verbStatus, type TopicId, type Verb } from '@/lib/verbs';

type Mode = 'learn' | 'review' | 'hard' | 'practice';
type Step = 'learn' | 'past' | 'fill' | 'form' | 'pair' | 'write' | 'particle' | 'recall' | 'scene' | 'pick' | 'pfill';

/**
 * Noto'g'ri fe'llar / sifat darajalari mashg'uloti (fe'l yoki sifat — elementning o'zidan aniqlanadi).
 * O'rganish: Tanishish → O'tgan shakl (yozish) → Gaplar → To'g'ri shakl (didn't go) → Juftlik (chalkash juftligi bo'lsa) → Yozish.
 * Takrorlash / Qiyinlar / Mashq: Gaplar → To'g'ri shakl → Juftlik → Yozish.
 * Oxirida xato qilinganlar bo'lsa — «Yana bir urinish» raundi (faqat ular, yozish orqali; jadvalga ta'sir qilmaydi).
 */
export default function VerbSession() {
  const p = useLocalSearchParams<{ mode?: string; verb?: string; group?: string; list?: string; t?: string }>();
  const mode: Mode = p.mode === 'review' || p.mode === 'hard' || p.mode === 'practice' ? p.mode : 'learn';
  const { state, today, learnVerbs, reviewVerb, noteVerb, logVerbs, track, streak } = useStore();
  // Mashg'ulot boshidagi streak: yakunda «kun sanaldimi» shu bilan solishtiriladi
  const streakBefore = useRef(streak);

  const [verbs] = useState<Verb[]>(() => {
    const isNew = (v: Verb) => verbStatus(state.verbs[v.key]) === 'new';
    const byBase = (b: string) => verbByBase(b);
    if (mode === 'learn') {
      const v = p.verb ? byBase(String(p.verb)) : undefined;
      if (v) return [v, ...verbsOf(v.group).filter((x) => x !== v && isNew(x)).slice(0, GROUP_SIZE - 1)];
      return p.group ? verbsOf(p.group as Verb['group']).filter(isNew).slice(0, GROUP_SIZE) : [];
    }
    const tp: TopicId = p.t === 'adj' || p.t === 'pv' || p.t === 'pr' ? p.t : 'verbs';
    if (mode === 'review') {
      return Object.values(state.verbs).filter((c) => isDue(c, today) && (!p.t || verbByBase(c.wordId)?.topic === tp)).sort((a, b) => a.due - b.due).map((c) => byBase(c.wordId)).filter((v): v is Verb => !!v).slice(0, 10);
    }
    const bases = mode === 'hard' ? Object.keys(state.verbMistakes).filter((k) => verbByBase(k)?.topic === tp) : String(p.list ?? '').split(',');
    return bases.map(byBase).filter((v): v is Verb => !!v).slice(0, 10);
  });

  const steps = useMemo<Step[]>(() => {
    // Predloglar: tanishish → rasm → so'z (joy) → so'z → rasm (joy) → gapda tanlash
    if (verbs[0]?.topic === 'pr') {
      // Rasmli predlog bo'lmasa — rasm qadamlari tushib qoladi (aks holda birinchi qadam bo'sh ekran bo'lardi)
      const pics: Step[] = verbs.some((v) => sceneOf(v)) ? (mode === 'learn' ? ['scene', 'pick'] : ['scene']) : [];
      return [...(mode === 'learn' ? (['learn'] as Step[]) : []), ...pics, 'pfill'];
    }
    // Phrasal verbs: tanishish → kichik so'zni tanlash → gaplar → tarjimadan yozish
    if (verbs[0]?.topic === 'pv') return [...(mode === 'learn' ? (['learn'] as Step[]) : []), 'particle', 'fill', 'recall'];
    const pair = verbs.some((v) => pairOf(v) && !ownPair(v));
    const form = verbs.some((v) => formTask(v));
    return [...(mode === 'learn' ? (['learn', 'past'] as Step[]) : []), 'fill', ...(form ? (['form'] as Step[]) : []), ...(pair ? (['pair'] as Step[]) : []), 'write'];
  }, [verbs, mode]);

  const [stepIdx, setStepIdx] = useState(0);
  const [item, setItem] = useState(0);
  const [known, setKnown] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const saved = useRef(false);
  // Xatolar raundi: offer → run → done
  const [retry, setRetry] = useState<'offer' | 'run' | null>(null);
  const [retryIdx, setRetryIdx] = useState(0);
  const [retryOk, setRetryOk] = useState<string[]>([]);
  // Ketma-ket to'g'ri javoblar (3 tadan boshlab ko'rsatiladi)
  const [run, setRun] = useState(0);

  const step = steps[stepIdx];
  const itemsFor = (s: Step, kn = known) => verbs.filter((v) => (s === 'learn' || !kn.includes(v.key)) && (s !== 'pair' || (pairOf(v) && !ownPair(v))) && (s !== 'form' || formTask(v)) && ((s !== 'scene' && s !== 'pick') || !!sceneOf(v)));
  const items = step ? itemsFor(step) : [];
  const verb = items[item];

  const finish = (kn: string[], wr: string[]) => {
    if (saved.current) return;
    saved.current = true;
    if (mode === 'learn') learnVerbs(verbs.filter((v) => !kn.includes(v.key)).map((v) => v.key), kn, wr);
    for (const v of verbs) {
      if (kn.includes(v.key)) continue;
      const ok = !wr.includes(v.key);
      if (mode === 'review') reviewVerb(v.key, ok);
      if (!ok) noteVerb(v.key, false);
      else if (state.verbMistakes[v.key]) noteVerb(v.key, true);
    }
    if (mode === 'hard' || mode === 'practice') logVerbs(verbs.length);
    track('verbs_session', { mode, count: verbs.length, wrong: wr.length });
    if (wr.length) setRetry('offer');
    else setDone(true);
  };

  const next = (kn = known, wr = wrong) => {
    if (item + 1 < itemsFor(step, kn).length) { setItem(item + 1); return; }
    for (let s = stepIdx + 1; s < steps.length; s++) {
      if (itemsFor(steps[s], kn).length) { setStepIdx(s); setItem(0); return; }
    }
    finish(kn, wr);
  };
  const answered = (ok: boolean) => {
    setRun(ok ? run + 1 : 0);
    const wr = ok || wrong.includes(verb.key) ? wrong : [...wrong, verb.key];
    setWrong(wr);
    next(known, wr);
  };

  if (!verbs.length) {
    return (
      <Screen footer={<Button title="Orqaga" variant="outline" onPress={() => router.back()} />}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <Mascot pose="sleep" height={110} />
          <T w="extrabold" size={20}>{mode === 'review' ? "Bugun takrorlash yo'q" : mode === 'hard' ? 'Qiyinlar ro\'yxati bo\'sh' : 'Bu guruhda yangi narsa qolmadi'}</T>
        </View>
      </Screen>
    );
  }

  const comboChip = run >= 3 ? (
    <View accessibilityLabel={`${run} ta ketma-ket to'g'ri`} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-end', height: 28, paddingHorizontal: 11, borderRadius: 14, backgroundColor: colors.amberSoft, marginTop: -6 }}>
      <Flame size={17} />
      <T w="extrabold" size={13} color={colors.amber}>{run} ta ketma-ket</T>
    </View>
  ) : null;

  if (done) return <Done mode={mode} verbs={verbs} known={known} wrong={wrong} retryOk={retryOk} group={p.group === 'top' ? 'top' : verbs[0].group} before={streakBefore.current} />;

  if (retry === 'offer') {
    const list = verbs.filter((v) => wrong.includes(v.key));
    return <RetryOffer list={list} onSkip={() => setDone(true)} onStart={() => { setRetry('run'); setRetryIdx(0); }} />;
  }
  if (retry === 'run') {
    const list = verbs.filter((v) => wrong.includes(v.key));
    const rv = list[retryIdx];
    const rHeader = (
      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <RoundIconButton icon="x" label="Raundni yopish" onPress={() => setDone(true)} />
          <View style={{ flex: 1, flexDirection: 'row', gap: 4 }}>
            {list.map((_, i) => <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < retryIdx ? colors.amber : colors.line }} />)}
          </View>
          <T size={13.5} color={colors.inkSoft}>Yana bir urinish · {retryIdx + 1}/{list.length}</T>
        </View>
        {comboChip}
      </View>
    );
    const retryDone = (ok: boolean) => {
      setRun(ok ? run + 1 : 0);
      if (ok) setRetryOk([...retryOk, rv.key]);
      if (retryIdx + 1 < list.length) setRetryIdx(retryIdx + 1); else setDone(true);
    };
    if (rv.topic === 'pr') return <PrepFillStep key={`retry-${rv.key}`} verb={rv} header={rHeader} onDone={retryDone} pick={mode === 'learn' ? 1 : 0} />;
    return rv.topic === 'pv'
      ? <RecallStep key={`retry-${rv.key}`} verb={rv} header={rHeader} onDone={retryDone} />
      : <WriteStep key={`retry-${rv.key}`} verb={rv} header={rHeader} onDone={retryDone} />;
  }
  if (!verb) return null;

  const close = () => router.back();
  const hdr = <LightHeader onClose={close} progress={(stepIdx + (item + 1) / Math.max(1, items.length)) / steps.length} count={`${item + 1} / ${items.length}`} />;
  const headerC = comboChip ? <View style={{ gap: 10 }}>{hdr}{comboChip}</View> : hdr;

  const key = `${step}-${verb.key}`;
  if (verb.topic === 'pr') {
    if (step === 'learn') return <PrepLearnStep key={key} verb={verb} header={headerC}
      onKnown={() => { const kn = [...known, verb.key]; setKnown(kn); next(kn); }} onNext={() => next()} />;
    if (step === 'scene') return <PrepSceneStep key={key} verb={verb} header={headerC} onDone={answered} />;
    if (step === 'pick') return <PrepPickStep key={key} verb={verb} header={headerC} onDone={answered} />;
    return <PrepFillStep key={key} verb={verb} header={headerC} onDone={answered} pick={mode === 'learn' ? 0 : 1} />;
  }
  if (step === 'learn') {
    return <LearnStep key={key} verb={verb} header={headerC}
      onKnown={() => { const kn = [...known, verb.key]; setKnown(kn); next(kn); }} onNext={() => next()} />;
  }
  if (step === 'past') return <PastStep key={key} verb={verb} header={headerC} onDone={answered} />;
  if (step === 'fill') return <FillStep key={key} verb={verb} header={headerC} onDone={answered} />;
  // Navbat bilan: didn't → yesterday → have, javob taxmin qilinmasin
  if (step === 'form') return <FormStep key={key} verb={verb} header={headerC} onDone={answered} pick={item} hint={item === 0} />;
  if (step === 'pair') return <PairStep key={key} verb={verb} header={headerC} onDone={answered} />;
  if (step === 'particle') return <ParticleStep key={key} verb={verb} header={headerC} onDone={answered} form={mode === 'learn' ? 0 : 1} />;
  if (step === 'recall') return <RecallStep key={key} verb={verb} header={headerC} onDone={answered} />;
  return <WriteStep key={key} verb={verb} header={headerC} onDone={answered} />;
}

// ——— Xatolar raundi taklifi ———
function RetryOffer({ list, onSkip, onStart }: { list: Verb[]; onSkip: () => void; onStart: () => void }) {
  const unit = TOPICS[list[0].topic].unit;
  return (
    <Screen footer={
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button title="O'tkazish" variant="white" style={{ flex: 1 }} onPress={onSkip} />
        <Button title="Qaytarish" iconRight="arrow-right" style={{ flex: 1.6 }} onPress={onStart} />
      </View>
    }>
      <View style={{ alignItems: 'center', gap: 12, marginTop: 40 }}>
        <View style={{ width: 80, height: 80, borderRadius: 28, backgroundColor: colors.amberSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="rotate-ccw" size={36} color={colors.amber} />
        </View>
        <T w="extrabold" size={26} accessibilityRole="header" style={{ marginTop: 8 }}>Yana bir urinish</T>
        <T size={15} color={colors.muted} style={{ textAlign: 'center', lineHeight: 22, paddingHorizontal: 16 }}>
          {list.length} ta {unit}da adashdingiz. Hozir qaytarsangiz, ertaga ancha yaxshi esda qoladi.
        </T>
      </View>
      <Group>
        {list.map((v, i) => (
          <View key={v.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 16, borderTopWidth: i ? 1 : 0, borderTopColor: colors.divider }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.amber }} />
            <View style={{ flex: 1, minWidth: 0 }}><FormsLine verb={v} size={15.5} /></View>
            <T size={13} color={colors.muted} numberOfLines={1} style={{ maxWidth: 120 }}>{v.uz}</T>
          </View>
        ))}
      </Group>
      <T size={13} color={colors.muted} style={{ textAlign: 'center' }}>{list.length} ta savol · 1 daqiqacha</T>
    </Screen>
  );
}

// ——— Natija ———
function Done({ mode, verbs, known, wrong, retryOk, group, before }: { mode: Mode; verbs: Verb[]; known: string[]; wrong: string[]; retryOk: string[]; group: Verb['group']; before: StreakInfo }) {
  const { state, streak: after, today } = useStore();
  const counted = !before.todayDone && after.todayDone;
  const milestone = counted && MILESTONES.includes(after.current) ? after.current : null;
  const learned = verbs.filter((v) => !known.includes(v.key));
  const more = mode === 'learn' ? verbsOf(group).filter((v) => !state.verbs[v.key]).length : 0;
  const allKnown = mode === 'learn' && !learned.length;
  const unit = TOPICS[verbs[0].topic].unit;
  const title = allKnown ? `${known.length} ta ${unit} bilaman` : mode === 'learn' ? `${learned.length} ta ${unit} ekildi` : mode === 'review' ? `${verbs.length} ta ${unit} takrorlandi` : 'Mashq tugadi';
  const ok = learned.length - wrong.length;
  // «0/5» o'rniga: nechtasi birinchi urinishda, nechtasi xatolar raundida
  const tries = !wrong.length ? '' : ok > 0 ? `${ok} tasi birinchi urinishda${retryOk.length ? `, ${retryOk.length} tasi ikkinchisida` : ''}`
    : retryOk.length ? `${retryOk.length} tasi ikkinchi urinishda to'g'ri` : 'Xato qilinganlari tezroq qaytadi';
  const sub = allKnown ? 'Ular takrorlashda kam chiqadi' : tries || (mode === 'learn' ? 'Hammasi birinchi urinishda! Ertaga birinchi takrorlash' : 'Hammasi to\'g\'ri!');
  const perfect = !allKnown && !wrong.length;
  const nextFive = () => router.replace({ pathname: '/verb-session', params: { mode: 'learn', group, k: String(Date.now()) } });
  const summary = allKnown ? '' : mode === 'learn' ? `Bugun ${learned.length} ta ${unit} o'rgandingiz.` : `${verbs.length} ta ${unit} mashq qilindi.`;
  return (
    <Screen footer={
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button title="Yetarli" variant="white" style={{ flex: 1 }} onPress={() => router.back()} />
        {more ? <Button title="Keyingi 5 ta" iconRight="arrow-right" style={{ flex: 1.6 }}
          onPress={nextFive} /> : null}
      </View>
    }>
      {counted ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 120, height: 1 }}><Confetti trigger spread={130} /></View> : null}
      {counted ? null : (
        <CheerCard title={title} sub={sub} perfect={perfect} tough={wrong.length > 0 && ok <= 0 && !retryOk.length}>
          {after.todayDone ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 12, paddingVertical: 8, marginTop: 8 }}
              accessibilityLabel={`${after.current} kunlik streak, bugun sanalgan`}>
              <Flame size={24} />
              <T size={14} color="#FFFFFF"><T w="extrabold" size={14} color="#FFFFFF">{after.current} kun</T>, bugun sanalgan</T>
            </View>
          ) : null}
        </CheerCard>
      )}
      <StreakResult counted={counted} first={counted && after.totalDays === 1} milestone={milestone} freezeGained={after.freezes > before.freezes} perfect={perfect}
        info={after} before={before.current} today={today} summary={summary}
        onMore={more ? nextFive : () => router.replace('/session')} />
      {counted ? (
        <View style={{ backgroundColor: colors.forest, borderRadius: 24, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Plant stage={mode === 'learn' ? 0 : 2} size={60} />
          <View style={{ flex: 1 }}>
            <T w="extrabold" size={22} color="#FFFFFF">{title}</T>
            <T size={13.5} color={colors.onForestSoft}>{sub}</T>
          </View>
        </View>
      ) : null}
      <SectionLabel>{TOPICS[verbs[0].topic].plural}</SectionLabel>
      <Group>
        {verbs.map((v, i) => {
          const isKnown = known.includes(v.key);
          const bad = wrong.includes(v.key);
          const second = bad && retryOk.includes(v.key);
          const pill = isKnown ? { t: 'bilaman', bg: colors.surfaceMuted, fg: colors.muted } : second ? { t: '2-urinishda', bg: colors.amberSoft, fg: colors.amber } : bad ? { t: 'qiyinroq', bg: colors.peach, fg: colors.error } : { t: mode === 'learn' ? 'ertaga' : "to'g'ri", bg: colors.limeSoft, fg: colors.forestText };
          return (
            <Pressable key={v.key} accessibilityRole="button" onPress={() => router.push({ pathname: '/verbs/[base]', params: { base: v.key } })}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, paddingHorizontal: 16, borderTopWidth: i ? 1 : 0, borderTopColor: colors.divider }}>
              <View style={{ flex: 1, minWidth: 0 }}><FormsLine verb={v} size={15} /></View>
              <View style={{ height: 24, paddingHorizontal: 9, borderRadius: 12, backgroundColor: pill.bg, justifyContent: 'center' }}>
                <T w="bold" size={12} color={pill.fg}>{pill.t}</T>
              </View>
            </Pressable>
          );
        })}
      </Group>
      <T size={13} color={colors.muted} style={{ textAlign: 'center' }}>Takrorlash bosh sahifadagi «Takrorlash»da chiqadi.</T>
    </Screen>
  );
}
