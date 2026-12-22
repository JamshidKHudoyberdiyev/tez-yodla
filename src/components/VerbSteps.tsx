import { Feather } from '@expo/vector-icons';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { buzz, Confetti } from '@/components/Motion';
import { Button, Group, Screen, T } from '@/components/ui';
import { fitFont, InlineExamples, Speaker, VerbExamples, VerbHead } from '@/components/VerbParts';
import { shuffle } from '@/lib/drill';
import { speakTts, speakTtsSequence, stopSpeech } from '@/lib/speech';
import { useStore } from '@/lib/store';
import { colors, font } from '@/lib/theme';
import { chipsOf, first, formOk, formsOf, pairOf, particleTask, phraseOk, sentenceCase, sentencesOf, topicOf, typedOk, whyOf, type Verb } from '@/lib/verbs';

/** Noto'g'ri fe'llar mashqlari: o'rganishda (verb-session) va umumiy takrorlashda (session) ishlatiladi. */

/** Keyingi savolga o'tilganda (yoki chiqilganda) o'qish to'xtaydi */
export function useStopOnLeave() {
  useEffect(() => () => stopSpeech(), []);
}

/** Natija paneli sarlavhasi */
export function Verdict({ ok, sub }: { ok: boolean; sub?: ReactNode }) {
  return (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: ok ? colors.forest : colors.wrong, alignItems: 'center', justifyContent: 'center' }}>
        <Feather name={ok ? 'check' : 'x'} size={20} color="#FFFFFF" />
      </View>
      <View style={{ flex: 1 }}>
        <T w="bold" size={20} color={ok ? colors.forestText : colors.wrongInk}>{ok ? "To'g'ri!" : "Noto'g'ri"}</T>
        {sub}
      </View>
    </View>
  );
}

function resultFooter(result: boolean | null, sub: ReactNode, onNext: () => void, check: ReactNode, verb?: Verb) {
  if (result === null) return check;
  return (
    <>
      {result ? <Confetti trigger spread={40} /> : null}
      <Verdict ok={result} sub={sub} />
      {!result && verb ? <WhyCard verb={verb} /> : null}
      <Button title="Davom etish" iconRight="arrow-right" onPress={onNext} />
    </>
  );
}

export const sheet = (r: boolean | null) => (r === null ? {} : { sheet: r ? colors.limeSoft : colors.wrongSoft, sheetBorder: r ? colors.lime : colors.wrong });

function Label({ children }: { children: string }) {
  return <T w="bold" size={13.5} color={colors.muted}>{sentenceCase(children)}</T>;
}

/** Xato bo'lganda: qaysi qoida buzilgani va shu guruhdan o'xshash misollar */
export function WhyCard({ verb }: { verb: Verb }) {
  const w = whyOf(verb);
  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 14, gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ paddingHorizontal: 8, height: 24, borderRadius: 8, backgroundColor: colors.limeSoft, justifyContent: 'center' }}>
          <T w="extrabold" size={12} color={colors.forestText}>{w.badge}</T>
        </View>
        <T w="extrabold" size={14.5} style={{ flex: 1 }} numberOfLines={1}>{w.title}</T>
      </View>
      <T size={13.5} color={colors.inkSoft} style={{ lineHeight: 19 }}>{w.rule}</T>
      {w.examples.length ? <T w="bold" size={14}>{w.examples.join('   ')}</T> : null}
    </View>
  );
}

// ——— 1. Tanishish ———
export function LearnStep({ verb, header, onKnown, onNext }: { verb: Verb; header: ReactNode; onKnown: () => void; onNext: () => void }) {
  useStopOnLeave();
  const { state } = useStore();
  // «Bilaman» bir bosishda o'tkazib yubormaydi: avval ikkala shaklni yozib ko'radi
  const [checking, setChecking] = useState(false);
  useEffect(() => { if (state.prefs.autoSpeakNew) speakTtsSequence(formsOf(verb)); }, [verb.base]); // eslint-disable-line react-hooks/exhaustive-deps
  if (checking) return verb.topic === 'pv'
    ? <RecallStep verb={verb} header={header} know onDone={(ok) => (ok ? onKnown() : onNext())} />
    : <KnowCheck verb={verb} header={header} onKnown={onKnown} onLearn={onNext} />;
  return (
    <Screen footer={
      <View style={{ gap: 4 }}>
        <Pressable accessibilityRole="button" onPress={() => { stopSpeech(); setChecking(true); }} style={({ pressed }) => ({ height: 44, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.5 : 1 })}>
          <T w="bold" size={15} color={colors.forestText}>Bu {topicOf(verb).unit}ni bilaman</T>
        </Pressable>
        <Button title="Keyingisi" iconRight="arrow-right" onPress={onNext} />
      </View>
    }>
      {header}
      <VerbHead verb={verb}><InlineExamples verb={verb} /></VerbHead>
    </Screen>
  );
}

/** «Bilaman» tekshiruvi: ikkala shakl to'g'ri yozilsa — biladi, aks holda odatdagidek o'rganadi */
function KnowCheck({ verb, header, onKnown, onLearn }: { verb: Verb; header: ReactNode; onKnown: () => void; onLearn: () => void }) {
  const [past, setPast] = useState('');
  const [part, setPart] = useState('');
  const [r, setR] = useState<boolean | null>(null);
  const partRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const t = topicOf(verb);
  const check = () => {
    if (!past.trim() || !part.trim() || r !== null) return;
    const ok = typedOk(verb, 1, past) && typedOk(verb, 2, part);
    setR(ok);
    buzz(ok ? 'success' : 'light');
    speakTtsSequence(formsOf(verb));
  };
  const footer = r === null ? (
    <View style={{ gap: 10 }}>
      <Button title="Tekshirish" disabled={!past.trim() || !part.trim()} onPress={check} />
      <Button title="Yo'q, o'rganaman" variant="ghost" onPress={onLearn} />
    </View>
  ) : (
    <>
      {r ? <Confetti trigger spread={40} /> : null}
      <Verdict ok={r} sub={<T size={14} color={colors.inkSoft}>{r ? 'Bu so\'z takrorlashda kam chiqadi' : <>To'g'risi: <T w="bold" size={16} color={colors.forestText}>{verb.past} · {verb.part}</T> — birga o'rganamiz</>}</T>} />
      <Button title="Davom etish" iconRight="arrow-right" onPress={r ? onKnown : onLearn} />
    </>
  );
  const box = (val: string, set: (s: string) => void, label: string, last: boolean) => (
    <View style={{ flex: 1, gap: 6, alignItems: 'center' }}>
      <TextInput ref={last ? partRef : undefined} value={val} onChangeText={set} editable={r === null} autoFocus={!last} autoCapitalize="none" autoCorrect={false} spellCheck={false}
        returnKeyType={last ? 'done' : 'next'} onSubmitEditing={() => (last ? check() : partRef.current?.focus())} blurOnSubmit={last}
        placeholder={sentenceCase(label)} placeholderTextColor={colors.placeholder} accessibilityLabel={label}
        style={{ alignSelf: 'stretch', height: 60, borderRadius: 16, borderWidth: 2, textAlign: 'center', fontFamily: font.bold, fontSize: 20, color: colors.ink,
          borderColor: val ? colors.forest : colors.line, backgroundColor: colors.surface }} />
      <T w="semibold" size={12} color={colors.muted}>{sentenceCase(label)}</T>
    </View>
  );
  return (
    <Screen avoidKeyboard footer={footer} {...sheet(r)}>
      {header}
      <View style={{ backgroundColor: colors.surface, borderRadius: 26, padding: 20, gap: 8 }}>
        <T w="extrabold" size={22}>Tekshirib ko'ramiz</T>
        <T size={14} color={colors.muted}>To'g'ri yozsangiz, bu {t.unit} takrorlashda kam chiqadi. Xato bo'lsa — birga o'rganamiz.</T>
        <T w="extrabold" size={fitFont(verb.uz, 30, 120, 2)} color={colors.forestText} style={{ textAlign: 'center', marginTop: 10 }} numberOfLines={2}>{verb.uz}</T>
        <T size={16} color={colors.muted} style={{ textAlign: 'center' }}>{verb.base} → ? → ?</T>
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 10 }}>
          {box(past, setPast, t.labels[1], false)}
          {box(part, setPart, t.labels[2], true)}
        </View>
      </View>
    </Screen>
  );
}

// ——— 2. O'tgan shaklni yozish ———
export function PastStep({ verb, header, onDone }: { verb: Verb; header: ReactNode; onDone: (ok: boolean) => void }) {
  useStopOnLeave();
  const [text, setText] = useState('');
  const [result, setResult] = useState<boolean | null>(null);
  const target = first(verb.past);
  const check = () => {
    if (!text.trim() || result !== null) return;
    const ok = typedOk(verb, 1, text);
    setResult(ok);
    buzz(ok ? 'success' : 'light');
    speakTtsSequence(formsOf(verb));
  };
  const footer = resultFooter(result,
    result ? <T size={14} color={colors.inkSoft}><T w="bold" size={14} color={colors.ink}>{verb.base} → {verb.past} → {verb.part}</T></T>
      : <T size={14} color={colors.inkSoft}>To'g'risi: <T w="bold" size={16} color={colors.forestText}>{verb.past}</T></T>,
    () => onDone(!!result),
    <Button title="Tekshirish" disabled={!text.trim()} onPress={check} />, verb);
  return (
    <Screen avoidKeyboard footer={footer} {...sheet(result)}>
      {header}
      <View style={{ backgroundColor: colors.surface, borderRadius: 26, padding: 20, gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}><Label>{topicOf(verb).pastPrompt}</Label></View>
          <Speaker texts={[verb.base]} size={40} label="Fe'lni eshitish" />
        </View>
        <T w="extrabold" size={fitFont(verb.uz, 30, 120, 2)} color={colors.forestText} style={{ textAlign: 'center' }} numberOfLines={2}>{verb.uz}</T>
        <T size={16} color={colors.muted} style={{ textAlign: 'center' }}>{verb.base} → <T w="extrabold" size={16}>?</T></T>
        <TextInput value={text} onChangeText={setText} editable={result === null} autoFocus autoCapitalize="none" autoCorrect={false} spellCheck={false}
          returnKeyType="done" onSubmitEditing={check} placeholder={verb.past.includes('/') ? topicOf(verb).pastStep.toLowerCase() : target.includes(' ') ? `${target.split(' ').length} ta so'z` : `${target.length} ta harf`} placeholderTextColor={colors.placeholder} accessibilityLabel={topicOf(verb).pastStep}
          style={{ marginTop: 10, height: 64, borderRadius: 18, borderWidth: 2, textAlign: 'center', fontFamily: font.bold, fontSize: 24,
            color: result === null ? colors.ink : result ? colors.forestText : colors.wrongInk,
            borderColor: result === null ? (text ? colors.forest : colors.line) : result ? colors.lime : colors.wrong,
            backgroundColor: result === null ? colors.surface : result ? colors.limeSoft : colors.wrongSoft }} />
      </View>
    </Screen>
  );
}

// ——— 3. Gaplarni to'ldirish ———
export function FillStep({ verb, header, onDone, prefix = '' }: { verb: Verb; header: ReactNode; onDone: (ok: boolean) => void; /** Takrorlashda: «FE'L · » */ prefix?: string }) {
  useStopOnLeave();
  // Gaplar har safar boshqa tartibda (joyidan taxmin qilinmasin)
  const sents = useMemo(() => shuffle(sentencesOf(verb)), [verb]);
  // Tarjima javobni aytib qo'ymasin: bosilganda yoki tekshirilgandan keyin ochiladi
  const [shown, setShown] = useState<number[]>([]);
  const chips = useMemo(() => shuffle(chipsOf(verb)).map((t, id) => ({ id, t })), [verb]);
  const [blanks, setBlanks] = useState<(number | null)[]>(() => sents.map(() => null));
  const [result, setResult] = useState<boolean[] | null>(null);
  const activeIdx = blanks.indexOf(null);
  const full = activeIdx === -1;
  const put = (id: number) => { if (activeIdx >= 0) setBlanks(blanks.map((b, i) => (i === activeIdx ? id : b))); };
  const check = () => {
    const r = sents.map((s, i) => formOk(verb, s.form, chips[blanks[i] as number].t, s.word));
    setResult(r);
    const ok = r.every(Boolean);
    buzz(ok ? 'success' : 'light');
    speakTtsSequence(formsOf(verb));
  };
  const ok = !!result && result.every(Boolean);
  const footer = resultFooter(result ? ok : null,
    <T size={14} color={colors.inkSoft}>{result ? `${result.filter(Boolean).length} / ${result.length} to'g'ri · ` : ''}<T w="bold" size={14} color={colors.ink}>{verb.base} → {verb.past} → {verb.part}</T></T>,
    () => onDone(ok),
    <Button title="Tekshirish" disabled={!full} onPress={check} />, verb);

  return (
    <Screen footer={footer} {...sheet(result ? ok : null)}>
      {header}
      <Label>{`${prefix}GAPLARNI TO'LDIRING`}</Label>
      <Group>
        {sents.map((s, i) => {
          const id = blanks[i];
          const r = result?.[i];
          const words = (txt: string) => txt.split(/(\s+)/).filter((w) => w.trim()).map((w, k) => <T key={k} size={17} style={{ lineHeight: 36 }}>{w}</T>);
          return (
            <View key={i} style={{ paddingVertical: 12, paddingHorizontal: 16, gap: 2, borderTopWidth: i ? 1 : 0, borderTopColor: colors.divider }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 5 }}>
                {words(s.before)}
                <Pressable disabled={id === null || !!result} accessibilityRole="button" accessibilityLabel={id === null ? "Bo'sh joy" : `${chips[id].t}, qaytarish`}
                  onPress={() => setBlanks(blanks.map((b, k) => (k === i ? null : b)))}
                  style={{ minWidth: 84, height: 34, paddingHorizontal: 12, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
                    borderWidth: id === null && i !== activeIdx ? 1.5 : 2, borderStyle: id === null && i !== activeIdx ? 'dashed' : 'solid',
                    borderColor: r === true ? colors.lime : r === false ? colors.wrong : id !== null ? colors.line : i === activeIdx ? colors.forest : colors.track,
                    backgroundColor: r === true ? colors.limeSoft : r === false ? colors.wrongSoft : i === activeIdx ? colors.limeSoft : colors.surface }}>
                  {id !== null ? <T w="extrabold" size={16} color={r === true ? colors.forestText : r === false ? colors.wrongInk : colors.ink}>{chips[id].t}</T> : null}
                </Pressable>
                {words(s.after)}
              </View>
              {result || shown.includes(i) ? <T size={13} color={colors.muted}>{s.uz}</T> : (
                <Pressable accessibilityRole="button" accessibilityLabel="Tarjimani ko'rish" hitSlop={8} onPress={() => setShown([...shown, i])}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', paddingVertical: 2 }}>
                  <Feather name="eye" size={13} color={colors.faint} />
                  <T w="semibold" size={12.5} color={colors.muted}>tarjima</T>
                </Pressable>
              )}
              {r === false ? <T size={13} color={colors.wrongInk}>To'g'risi: <T w="extrabold" size={13} color={colors.wrongInk}>{s.word}</T></T> : null}
            </View>
          );
        })}
      </Group>
      {result ? null : (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 8 }}>
            {chips.map(({ id, t }) => {
              const used = blanks.includes(id);
              return (
                <Pressable key={id} disabled={used || full} accessibilityRole="button" accessibilityLabel={t} onPress={() => put(id)}
                  style={({ pressed }) => ({ height: 48, paddingHorizontal: 18, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.line,
                    backgroundColor: used ? colors.divider : colors.surface, borderBottomWidth: used ? 1.5 : 4, opacity: pressed ? 0.8 : 1 })}>
                  <T w="bold" size={17} color={used ? colors.divider : colors.ink}>{t}</T>
                </Pressable>
              );
            })}
          </View>
          <T size={13} color={colors.muted} style={{ textAlign: 'center' }}>So'zni bosing — bo'sh joyga tushadi. Qaytarish uchun gapdagisini bosing.</T>
        </>
      )}
    </Screen>
  );
}

// ——— 4. Chalkash juftlik ———
export function PairStep({ verb, header, onDone, prefix = '' }: { verb: Verb; header: ReactNode; onDone: (ok: boolean) => void; /** Takrorlashda: «FE'L · » */ prefix?: string }) {
  useStopOnLeave();
  const pair = useMemo(() => pairOf(verb), [verb]);
  const opts = useMemo(() => (pair ? shuffle([pair.answer, pair.other]) : []), [pair]);
  const [picked, setPicked] = useState<string | null>(null);
  if (!pair) return null;
  const s = pair.sentence;
  const result = picked === null ? null : picked === pair.answer;
  const pick = (o: string) => {
    if (picked) return;
    setPicked(o);
    buzz(o === pair.answer ? 'success' : 'light');
    speakTts(s.text);
  };
  const footer = result === null ? null : (
    <>
      {result ? <Confetti trigger spread={40} /> : null}
      <Verdict ok={result} sub={<T size={14} color={colors.inkSoft}><T w="bold" size={14} color={colors.ink}>{pair.answer}</T> — {pair.answerNote} · <T w="bold" size={14} color={colors.ink}>{pair.other}</T> — {pair.otherNote}</T>} />
      {!result && verb.topic === 'adj' ? <WhyCard verb={verb} /> : null}
      <Button title="Davom etish" iconRight="arrow-right" onPress={() => onDone(!!result)} />
    </>
  );
  const blank = picked ?? '_____';
  return (
    <Screen footer={footer} {...sheet(result)}>
      {header}
      <View style={{ backgroundColor: colors.surface, borderRadius: 26, padding: 20, gap: 10 }}>
        <Label>{`${prefix}${topicOf(verb).pairPrompt}`}</Label>
        <T size={23} style={{ lineHeight: 34 }}>{s.before}<T w="extrabold" size={23} color={result === null ? colors.faint : result ? colors.forestText : colors.wrongInk}>{blank}</T>{s.after}</T>
        <T size={14} color={colors.muted}>{s.uz}</T>
      </View>
      {opts.map((o) => {
        const isAns = o === pair.answer;
        const show = picked !== null && (isAns || o === picked);
        return (
          <Pressable key={o} disabled={picked !== null} accessibilityRole="button" accessibilityLabel={o} onPress={() => pick(o)}
            style={({ pressed }) => ({ height: 72, borderRadius: 18, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1.5,
              borderColor: show ? (isAns ? colors.lime : colors.wrong) : colors.line, backgroundColor: show ? (isAns ? colors.limeSoft : colors.wrongSoft) : colors.surface, opacity: pressed ? 0.85 : 1 })}>
            <T w="extrabold" size={22} color={show ? (isAns ? colors.forestText : colors.wrongInk) : colors.ink}>{o}</T>
            {show ? <T size={13.5} color={colors.muted}>{isAns ? pair.answerNote : pair.otherNote}</T> : null}
          </Pressable>
        );
      })}
    </Screen>
  );
}

// ——— 5. Yozish ———
export function WriteStep({ verb, header, onDone, prefix = '' }: { verb: Verb; header: ReactNode; onDone: (ok: boolean) => void; /** Takrorlashda: «FE'L · » */ prefix?: string }) {
  useStopOnLeave();
  const [past, setPast] = useState('');
  const [part, setPart] = useState('');
  const [r, setR] = useState<{ past: boolean; part: boolean } | null>(null);
  const partRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const check = () => {
    if (!past.trim() || !part.trim() || r) return;
    const res = { past: typedOk(verb, 1, past), part: typedOk(verb, 2, part) };
    setR(res);
    buzz(res.past && res.part ? 'success' : 'light');
    speakTtsSequence(formsOf(verb));
  };
  const ok = !!r && r.past && r.part;
  const footer = resultFooter(r ? ok : null,
    ok ? <T size={14} color={colors.inkSoft}><T w="bold" size={14} color={colors.ink}>{verb.base} → {verb.past} → {verb.part}</T></T>
      : <T size={14} color={colors.inkSoft}>To'g'risi: <T w="bold" size={16} color={colors.forestText}>{verb.past} · {verb.part}</T></T>,
    () => onDone(ok),
    <Button title="Tekshirish" disabled={!past.trim() || !part.trim()} onPress={check} />, verb);
  const box = (val: string, set: (s: string) => void, label: string, res: boolean | undefined, last: boolean) => (
    <View style={{ flex: 1, gap: 6, alignItems: 'center' }}>
      <TextInput ref={last ? partRef : undefined} value={val} onChangeText={set} editable={!r} autoCapitalize="none" autoCorrect={false} spellCheck={false}
        returnKeyType={last ? 'done' : 'next'} onSubmitEditing={() => (last ? check() : partRef.current?.focus())} blurOnSubmit={last}
        placeholder={sentenceCase(label)} placeholderTextColor={colors.placeholder} accessibilityLabel={label}
        style={{ alignSelf: 'stretch', height: 60, borderRadius: 16, borderWidth: 2, textAlign: 'center', fontFamily: font.bold, fontSize: 20,
          color: res === undefined ? colors.ink : res ? colors.forestText : colors.wrongInk,
          borderColor: res === undefined ? (val ? colors.forest : colors.line) : res ? colors.lime : colors.wrong,
          backgroundColor: res === undefined ? colors.surface : res ? colors.limeSoft : colors.wrongSoft }} />
      <T w="semibold" size={12} color={colors.muted}>{sentenceCase(label)}</T>
    </View>
  );
  return (
    <Screen avoidKeyboard footer={footer} {...sheet(r ? ok : null)}>
      {header}
      <View style={{ backgroundColor: colors.surface, borderRadius: 26, padding: 20, gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}><Label>{`${prefix}${topicOf(verb).writePrompt}`}</Label></View>
          <Speaker texts={[verb.base]} size={40} label="Fe'lni eshitish" />
        </View>
        <T w="extrabold" size={fitFont(verb.uz, 32, 120, 2)} color={colors.forestText} style={{ textAlign: 'center' }} numberOfLines={2}>{verb.uz}</T>
        <T size={16} color={colors.muted} style={{ textAlign: 'center' }}>{verb.base} → ? → ?</T>
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 10 }}>
          {box(past, setPast, topicOf(verb).labels[1], r?.past, false)}
          {box(part, setPart, topicOf(verb).labels[2], r?.part, true)}
        </View>
      </View>
    </Screen>
  );
}

// ——— Phrasal verbs: kichik so'zni tanlash ———
export function ParticleStep({ verb, header, onDone, prefix = '', form = 1 }: { verb: Verb; header: ReactNode; onDone: (ok: boolean) => void; prefix?: string; form?: 0 | 1 | 2 }) {
  useStopOnLeave();
  const task = useMemo(() => particleTask(verb, form), [verb, form]);
  const opts = useMemo(() => (task ? shuffle(task.options) : []), [task]);
  const [picked, setPicked] = useState<string | null>(null);
  if (!task) return null;
  const s = task.sentence;
  const result = picked === null ? null : picked === task.answer;
  const pick = (o: string) => {
    if (picked) return;
    setPicked(o);
    buzz(o === task.answer ? 'success' : 'light');
    speakTts(s.text);
  };
  const footer = result === null ? null : (
    <>
      {result ? <Confetti trigger spread={40} /> : null}
      <Verdict ok={result} sub={<T size={14} color={colors.inkSoft}><T w="bold" size={14} color={colors.ink}>{verb.base}</T> — {verb.uz}</T>} />
      {!result ? <WhyCard verb={verb} /> : null}
      <Button title="Davom etish" iconRight="arrow-right" onPress={() => onDone(!!result)} />
    </>
  );
  // Bo'sh joy: tanlanmaguncha chiziqli katak, keyin — tanlangan so'z (to'g'ri — yashil, xato — qizil)
  const blank = (
    <T w="extrabold" size={23} color={result === null ? colors.faint : result ? colors.forestText : colors.wrongInk}
      style={result === null ? undefined : { textDecorationLine: result ? 'none' : 'line-through' }}>{picked ?? '_____'}</T>
  );
  return (
    <Screen footer={footer} {...sheet(result)}>
      {header}
      <Label>{`${prefix}${topicOf(verb).pairPrompt}`}</Label>
      <View style={{ backgroundColor: colors.surface, borderRadius: 26, padding: 20, gap: 12 }}>
        <T size={23} style={{ lineHeight: 34 }}>{s.before}{task.verbPart} {blank}{s.after}</T>
        {result === false ? <T size={14} color={colors.forestText}>To'g'risi: <T w="extrabold" size={15} color={colors.forestText}>{task.answer}</T></T> : null}
        <T size={14} color={colors.muted}>{s.uz}</T>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {opts.map((o) => {
          const isAns = o === task.answer;
          const show = picked !== null && (isAns || o === picked);
          return (
            <Pressable key={o} disabled={picked !== null} accessibilityRole="button" accessibilityLabel={o} onPress={() => pick(o)}
              style={({ pressed }) => ({ flexBasis: '47%', flexGrow: 1, height: 68, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5,
                borderBottomWidth: show ? 1.5 : 4,
                borderColor: show ? (isAns ? colors.lime : colors.wrong) : colors.line, backgroundColor: show ? (isAns ? colors.limeSoft : colors.wrongSoft) : colors.surface, opacity: pressed ? 0.85 : 1 })}>
              <T w="extrabold" size={22} color={show ? (isAns ? colors.forestText : colors.wrongInk) : colors.ink}>{o}</T>
            </Pressable>
          );
        })}
      </View>
      {result === null ? <T size={13} color={colors.muted} style={{ textAlign: 'center' }}>Fe'l bir xil, faqat kichik so'z o'zgaradi — ma'no butunlay boshqacha bo'ladi.</T> : null}
    </Screen>
  );
}

// ——— Phrasal verbs: tarjimadan iborani yozish (know — «Bilaman» tekshiruvi) ———
export function RecallStep({ verb, header, onDone, prefix = '', know = false }: { verb: Verb; header: ReactNode; onDone: (ok: boolean) => void; prefix?: string; know?: boolean }) {
  useStopOnLeave();
  const [text, setText] = useState('');
  const [result, setResult] = useState<boolean | null>(null);
  const words = verb.base.split(' ').length;
  const check = () => {
    if (!text.trim() || result !== null) return;
    const ok = phraseOk(verb, text);
    setResult(ok);
    buzz(ok ? 'success' : 'light');
    speakTts(verb.base);
  };
  const footer = resultFooter(result,
    result ? <T size={14} color={colors.inkSoft}>{know ? "Bu ibora takrorlashda kam chiqadi · " : ''}<T w="bold" size={14} color={colors.ink}>{verb.base} → {verb.past} → {verb.part}</T></T>
      : <T size={14} color={colors.inkSoft}>To'g'risi: <T w="bold" size={16} color={colors.forestText}>{verb.base}</T>{know ? ' — birga o\'rganamiz' : ''}</T>,
    () => onDone(!!result),
    <View style={{ gap: 10 }}>
      <Button title="Tekshirish" disabled={!text.trim()} onPress={check} />
      {know ? <Button title="Yo'q, o'rganaman" variant="ghost" onPress={() => onDone(false)} /> : null}
    </View>, know ? undefined : verb);
  return (
    <Screen avoidKeyboard footer={footer} {...sheet(result)}>
      {header}
      <View style={{ backgroundColor: colors.surface, borderRadius: 26, padding: 20, gap: 8 }}>
        <Label>{know ? "Tekshirib ko'ramiz" : `${prefix}${topicOf(verb).writePrompt}`}</Label>
        <T w="extrabold" size={fitFont(verb.uz, 30, 120, 2)} color={colors.forestText} style={{ textAlign: 'center', marginTop: 6 }} numberOfLines={2}>{verb.uz}</T>
        <T size={15} color={colors.muted} style={{ textAlign: 'center' }}>{words} ta so'zdan iborat</T>
        <TextInput value={text} onChangeText={setText} editable={result === null} autoFocus autoCapitalize="none" autoCorrect={false} spellCheck={false}
          returnKeyType="done" onSubmitEditing={check} placeholder={verb.base.split(' ').map(() => '___').join(' ')} placeholderTextColor={colors.placeholder} accessibilityLabel="Iborani yozing"
          style={{ marginTop: 10, height: 64, borderRadius: 18, borderWidth: 2, textAlign: 'center', fontFamily: font.bold, fontSize: 24,
            color: result === null ? colors.ink : result ? colors.forestText : colors.wrongInk,
            borderColor: result === null ? (text ? colors.forest : colors.line) : result ? colors.lime : colors.wrong,
            backgroundColor: result === null ? colors.surface : result ? colors.limeSoft : colors.wrongSoft }} />
      </View>
    </Screen>
  );
}
