import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Image, Pressable, View } from 'react-native';
import { Mascot } from '@/components/Mascot';
import { buzz, Confetti } from '@/components/Motion';
import { Button, Screen, T } from '@/components/ui';
import { Speaker } from '@/components/VerbParts';
import { sheet, useStopOnLeave, Verdict } from '@/components/VerbSteps';
import type { PrScene } from '@/data/prepositions';
import { shuffle } from '@/lib/drill';
import { speakTts } from '@/lib/speech';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';
import { isTimeTriad, prepTask, prInfo, sceneChoices, sceneOf, scenePicks, sentencesOf, type Verb } from '@/lib/verbs';

/**
 * Predloglar mashqlari. Joy predloglarini Irbis rasmda ko'rsatadi (ChatGPT chizgan, 3:2).
 * Tanishish → Rasm → so'z → So'z → rasm → Bo'sh joyni to'ldirish. Xato bo'lsa — Irbis qoidani aytadi.
 */

const SCENES: Record<PrScene, number> = {
  in: require('../../assets/preps/in.webp'),
  on: require('../../assets/preps/on.webp'),
  under: require('../../assets/preps/under.webp'),
  next: require('../../assets/preps/next.webp'),
  behind: require('../../assets/preps/behind.webp'),
  front: require('../../assets/preps/front.webp'),
  between: require('../../assets/preps/between.webp'),
  above: require('../../assets/preps/above.webp'),
  below: require('../../assets/preps/below.webp'),
  near: require('../../assets/preps/near.webp'),
  opposite: require('../../assets/preps/opposite.webp'),
  into: require('../../assets/preps/into.webp'),
  outof: require('../../assets/preps/outof.webp'),
  onto: require('../../assets/preps/onto.webp'),
  through: require('../../assets/preps/through.webp'),
  across: require('../../assets/preps/across.webp'),
  along: require('../../assets/preps/along.webp'),
  past: require('../../assets/preps/past.webp'),
  towards: require('../../assets/preps/towards.webp'),
  over: require('../../assets/preps/over.webp'),
  around: require('../../assets/preps/around.webp'),
  up: require('../../assets/preps/up.webp'),
  down: require('../../assets/preps/down.webp'),
};

/** Irbis sahnasi (3:2). Bezak emas — lekin ma'nosi gapda bor, shuning uchun ekran o'quvchiga gap o'qiladi. */
export function PrepScene({ scene, radius = 18, label }: { scene: PrScene; radius?: number; label?: string }) {
  return (
    <View accessible={!!label} accessibilityLabel={label} style={{ width: '100%', aspectRatio: 3 / 2, borderRadius: radius, overflow: 'hidden', backgroundColor: colors.surfaceMuted }}>
      <Image source={SCENES[scene]} resizeMode="cover" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} />
    </View>
  );
}

function Label({ children }: { children: string }) {
  return <T w="bold" size={13.5} color={colors.muted}>{children}</T>;
}

/** Gapdagi bo'sh joy: tanlanmaguncha chiziq, keyin tanlangan so'z (to'g'ri — yashil, xato — qizil, ustidan chizilgan) */
function Blank({ picked, ok, size }: { picked: string | null; ok: boolean | null; size: number }) {
  return (
    <T w="extrabold" size={size} color={ok === null ? colors.faint : ok ? colors.forestText : colors.wrongInk}
      style={ok === false ? { textDecorationLine: 'line-through' } : undefined}>{picked ?? '_____'}</T>
  );
}

/** Variantlar: 2×2 katta tugmalar (javobdan keyin to'g'risi yashil, tanlangan xato — qizil) */
function Options({ opts, answer, picked, onPick }: { opts: string[]; answer: string; picked: string | null; onPick: (o: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {opts.map((o) => {
        const isAns = o === answer;
        const show = picked !== null && (isAns || o === picked);
        return (
          <Pressable key={o} disabled={picked !== null} accessibilityRole="button" accessibilityLabel={o} onPress={() => onPick(o)}
            style={({ pressed }) => ({ flexBasis: '47%', flexGrow: 1, height: 64, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5,
              borderBottomWidth: show ? 1.5 : 4, paddingHorizontal: 8,
              borderColor: show ? (isAns ? colors.lime : colors.wrong) : colors.line, backgroundColor: show ? (isAns ? colors.limeSoft : colors.wrongSoft) : colors.surface, opacity: pressed ? 0.85 : 1 })}>
            <T w="extrabold" size={o.length > 9 ? 18 : 22} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} color={show ? (isAns ? colors.forestText : colors.wrongInk) : colors.ink}>{o}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Xato bo'lsa: Irbis o'ylaydi va qoidani aytadi; vaqtda — at → on → in jadvali */
export function PrepWhy({ verb }: { verb: Verb }) {
  const info = prInfo(verb);
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
        <Mascot pose="think" height={84} />
        <View style={{ flex: 1, backgroundColor: colors.surface, borderRadius: 18, borderBottomLeftRadius: 6, paddingVertical: 10, paddingHorizontal: 14, gap: 3 }}>
          <T w="extrabold" size={16}>{verb.base} — <T w="extrabold" size={16} color={colors.forestText}>{verb.uz}</T></T>
          <T size={13.5} color={colors.inkSoft} style={{ lineHeight: 19 }}>{info.note}</T>
        </View>
      </View>
      {isTimeTriad(verb) ? (
        <View style={{ flexDirection: 'row', gap: 8 }} accessibilityLabel="at — soat, on — kun, in — oy va yil">
          {([['at-t', 'at', 'soat', 'at 7'], ['on-t', 'on', 'kun, sana', 'on Monday'], ['in-t', 'in', 'oy, yil', 'in May']] as const).map(([id, w, what, ex]) => {
            const hi = verb.key === 'pr:' + id;
            return (
              <View key={id} style={{ flex: 1, borderRadius: 14, paddingVertical: 8, paddingHorizontal: 8, backgroundColor: hi ? colors.limeSoft : colors.surface, borderWidth: 1.5, borderColor: hi ? colors.lime : colors.surface }}>
                <T w="extrabold" size={19}>{w}</T>
                <T size={12.5} color={colors.muted} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{what}</T>
                <T w="bold" size={13} color={colors.forestText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{ex}</T>
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

function footerOf(result: boolean | null, verb: Verb, onNext: () => void, sub?: ReactNode) {
  if (result === null) return null;
  return (
    <>
      {result ? <Confetti trigger spread={40} /> : null}
      <Verdict ok={result} sub={sub ?? (result
        ? <T size={14} color={colors.inkSoft}><T w="bold" size={14} color={colors.ink}>{verb.base}</T> — {verb.uz}</T>
        : <T size={14} color={colors.inkSoft}>To'g'risi: <T w="extrabold" size={15} color={colors.forestText}>{verb.base}</T></T>)} />
      {!result ? <PrepWhy verb={verb} /> : null}
      <Button title="Davom etish" iconRight="arrow-right" onPress={onNext} />
    </>
  );
}

// ——— Tanishish ———
export function PrepCard({ verb }: { verb: Verb }) {
  const scene = sceneOf(verb);
  const s = sentencesOf(verb)[0];
  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: 26, padding: 14, gap: 12 }}>
      {scene ? <PrepScene scene={scene} /> : null}
      <View style={{ paddingHorizontal: 6, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <T w="extrabold" size={verb.base.length > 9 ? 34 : 42} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={{ flex: 1, letterSpacing: -0.5 }}>{verb.base}</T>
          <Speaker texts={[verb.base]} size={46} label={`${verb.base} — eshitish`} />
        </View>
        <T w="bold" size={19} color={colors.forestText}>{verb.uz}</T>
      </View>
      {s ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`${s.text} ${s.uz}. Eshitish`} onPress={() => speakTts(s.text)}
          style={({ pressed }) => ({ backgroundColor: colors.surfaceMuted, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14, flexDirection: 'row', gap: 10, opacity: pressed ? 0.7 : 1 })}>
          <View style={{ flex: 1, gap: 3 }}>
            <T w="bold" size={17}>{s.before}<T w="extrabold" size={17} color={colors.forestText}>{s.text.slice(s.before.length, s.text.length - s.after.length)}</T>{s.after}</T>
            <T size={14} color={colors.muted}>{s.uz}</T>
          </View>
          <Speaker texts={[s.text]} size={34} label="Gapni eshitish" />
        </Pressable>
      ) : null}
      {prInfo(verb).note ? <T size={14} color={colors.inkSoft} style={{ lineHeight: 20, paddingHorizontal: 6, paddingBottom: 4 }}>{prInfo(verb).note}</T> : null}
    </View>
  );
}

export function PrepLearnStep({ verb, header, onKnown, onNext }: { verb: Verb; header: ReactNode; onKnown: () => void; onNext: () => void }) {
  useStopOnLeave();
  const { state } = useStore();
  const [checking, setChecking] = useState(false);
  useEffect(() => { if (state.prefs.autoSpeakNew) speakTts(verb.base); }, [verb.key]); // eslint-disable-line react-hooks/exhaustive-deps
  // «Bilaman»: bitta gapda tekshiradi — to'g'ri bo'lsa o'tkazadi, xato bo'lsa odatdagidek o'rganadi
  if (checking) return <PrepFillStep verb={verb} header={header} onDone={(ok) => (ok ? onKnown() : onNext())} />;
  return (
    <Screen footer={
      <View style={{ gap: 4 }}>
        <Pressable accessibilityRole="button" onPress={() => setChecking(true)} style={({ pressed }) => ({ height: 44, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.5 : 1 })}>
          <T w="bold" size={15} color={colors.forestText}>Bu predlogni bilaman</T>
        </Pressable>
        <Button title="Keyingisi" iconRight="arrow-right" onPress={onNext} />
      </View>
    }>
      {header}
      <PrepCard verb={verb} />
    </Screen>
  );
}

// ——— Rasm → so'z: «Irbis qayerda?» ———
export function PrepSceneStep({ verb, header, onDone }: { verb: Verb; header: ReactNode; onDone: (ok: boolean) => void }) {
  useStopOnLeave();
  const scene = sceneOf(verb);
  const s = sentencesOf(verb)[0];
  const opts = useMemo(() => shuffle([verb.base, ...sceneChoices(verb, 3)]), [verb]);
  const [picked, setPicked] = useState<string | null>(null);
  if (!scene || !s) return null;
  const result = picked === null ? null : picked === verb.base;
  const pick = (o: string) => {
    setPicked(o);
    buzz(o === verb.base ? 'success' : 'light');
    speakTts(s.text);
  };
  return (
    <Screen footer={footerOf(result, verb, () => onDone(!!result))} {...sheet(result)}>
      {header}
      <Label>{verb.group === 'pr-move' ? 'Irbis qayerga?' : 'Irbis qayerda?'}</Label>
      <View style={{ backgroundColor: colors.surface, borderRadius: 24, padding: 12, gap: 12 }}>
        <PrepScene scene={scene} />
        <T w="extrabold" size={23} style={{ lineHeight: 32, paddingHorizontal: 6 }}>{s.before}<Blank picked={picked} ok={result} size={23} />{s.after}</T>
        {result !== null ? <T size={14} color={colors.muted} style={{ paddingHorizontal: 6, marginTop: -6, paddingBottom: 4 }}>{s.uz}</T> : null}
      </View>
      <Options opts={opts} answer={verb.base} picked={picked} onPick={pick} />
    </Screen>
  );
}

// ——— So'z → rasm: «Gapga mos rasmni tanlang» ———
export function PrepPickStep({ verb, header, onDone }: { verb: Verb; header: ReactNode; onDone: (ok: boolean) => void }) {
  useStopOnLeave();
  const s = sentencesOf(verb)[0];
  const list = useMemo(() => shuffle([verb, ...scenePicks(verb, 3)]), [verb]);
  const [picked, setPicked] = useState<string | null>(null);
  useEffect(() => { if (s) speakTts(s.text); }, [verb.key]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!s || !sceneOf(verb)) return null;
  const result = picked === null ? null : picked === verb.key;
  const wrongPick = list.find((v) => v.key === picked && v.key !== verb.key);
  const pick = (k: string) => {
    setPicked(k);
    buzz(k === verb.key ? 'success' : 'light');
  };
  const sub = wrongPick
    ? <T size={14} color={colors.inkSoft}>Bu rasmda — <T w="bold" size={14} color={colors.ink}>{wrongPick.base}</T> ({wrongPick.uz})</T>
    : undefined;
  return (
    <Screen footer={footerOf(result, verb, () => onDone(!!result), sub)} {...sheet(result)}>
      {header}
      <Label>Gapga mos rasmni tanlang</Label>
      <View style={{ backgroundColor: colors.surface, borderRadius: 24, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <T w="extrabold" size={21} style={{ flex: 1, lineHeight: 28 }}>{s.before}<T w="extrabold" size={21} color={colors.forestText}>{verb.base}</T>{s.after}</T>
        <Speaker texts={[s.text]} size={40} label="Gapni eshitish" />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {list.map((v) => {
          const sc = sceneOf(v);
          if (!sc) return null;
          const isAns = v.key === verb.key;
          const show = picked !== null && (isAns || v.key === picked);
          return (
            <Pressable key={v.key} disabled={picked !== null} accessibilityRole="button" accessibilityLabel={`Rasm: Irbis ${v.base}`} onPress={() => pick(v.key)}
              style={({ pressed }) => ({ flexBasis: '47%', flexGrow: 1, borderRadius: 20, padding: 4, borderWidth: 3,
                borderColor: show ? (isAns ? colors.lime : colors.wrong) : colors.surface, backgroundColor: colors.surface, opacity: pressed ? 0.85 : 1 })}>
              <PrepScene scene={sc} radius={15} />
              {picked !== null && (isAns || show) ? (
                <T w="extrabold" size={13} color={isAns ? colors.forestText : colors.wrongInk} style={{ textAlign: 'center', marginTop: 4 }}>{v.base}</T>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

// ——— Gap: bo'sh joyni to'ldirish ———
export function PrepFillStep({ verb, header, onDone, prefix = '', pick = 0 }: { verb: Verb; header: ReactNode; onDone: (ok: boolean) => void; /** Takrorlashda: «PREDLOG · » */ prefix?: string; pick?: number }) {
  useStopOnLeave();
  const task = useMemo(() => prepTask(verb, pick), [verb, pick]);
  const opts = useMemo(() => (task ? shuffle(task.options) : []), [task]);
  const [picked, setPicked] = useState<string | null>(null);
  if (!task) return null;
  const s = task.sentence;
  const result = picked === null ? null : picked === task.answer;
  const pickIt = (o: string) => {
    setPicked(o);
    buzz(o === task.answer ? 'success' : 'light');
    speakTts(s.text);
  };
  // Gap boshida bo'sh joy bo'lsa — katta harf bilan
  const before = s.before;
  return (
    <Screen footer={footerOf(result, verb, () => onDone(!!result))} {...sheet(result)}>
      {header}
      <Label>{`${prefix}Bo'sh joyni to'ldiring`}</Label>
      <View style={{ backgroundColor: colors.surface, borderRadius: 26, padding: 20, gap: 10 }}>
        <T w="bold" size={23} style={{ lineHeight: 34 }}>{before}<Blank picked={picked} ok={result} size={23} />{s.after}</T>
        {result === false ? <T size={14} color={colors.forestText}>To'g'risi: <T w="extrabold" size={15} color={colors.forestText}>{task.answer}</T></T> : null}
        {result !== null ? <T size={14} color={colors.muted}>{s.uz}</T> : null}
      </View>
      <Options opts={opts} answer={task.answer} picked={picked} onPick={pickIt} />
    </Screen>
  );
}
