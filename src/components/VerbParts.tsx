import { useState, type ReactNode } from 'react';
import { Feather } from '@expo/vector-icons';
import { Dimensions, Pressable, View } from 'react-native';
import { T, type IconName } from '@/components/ui';
import { WORDS } from '@/data/words';
import { speakTts, speakTtsSequence } from '@/lib/speech';
import { first, formsOf, groupById, literalOf, particleOf, PV_REL_LABEL, pvRelated, sentenceCase, sentencesOf, topicOf, uzDegrees, type Letter, type Verb, type VerbGroup, type VerbStats, type VerbStatus } from '@/lib/verbs';
import { colors } from '@/lib/theme';

const IPA = new Map(WORDS.filter((w) => w.ipa).map((w) => [w.word.toLowerCase(), w.ipa as string]));
/** Lug'atda talaffuzi yo'q fe'llar */
const IPA_EXTRA: Record<string, string> = { bite: '/baɪt/', dig: '/dɪɡ/', tear: '/teə/' };
export const ipaOf = (base: string) => IPA.get(base) ?? IPA_EXTRA[base];
/** Uzun shakl katakka sig'sin: understood → 15 */
/** Sarlavha: understand → 36 */
const headSize = (w: string) => (w.length <= 7 ? 44 : w.length <= 10 ? 36 : 30);

/**
 * Shrift o'lchami oldindan, matn uzunligidan hisoblanadi. adjustsFontSizeToFit Android'da avval katta chizib,
 * keyin kichraytiradi — har yangi kartada «pirpirash» bo'ladi. `room` — ekran kengligidan ayriladigan joy (px).
 */
export function fitFont(text: string, max: number, room: number, lines = 1, minScale = 0.6) {
  const width = (Dimensions.get('window').width - room) * lines;
  const fit = Math.floor(width / (Math.max(1, text.length) * 0.58));
  return Math.max(Math.round(max * minScale), Math.min(max, fit));
}

/** Guruh belgisi: A · B · B */
export function Formula({ letters, size = 22 }: { letters: Letter[]; size?: number }) {
  const look = (l: Letter) => (l === 'A' ? { bg: colors.surfaceMuted, fg: colors.ink, bd: colors.line } : l === 'B' ? { bg: colors.forest, fg: '#FFFFFF', bd: colors.forest } : { bg: colors.lime, fg: colors.limeInk, bd: colors.lime });
  return (
    <View style={{ flexDirection: 'row', gap: 4 }} accessibilityLabel={`Guruh ${letters.join(' ')}`}>
      {letters.map((l, i) => {
        const c = look(l);
        return (
          <View key={i} style={{ width: size, height: size, borderRadius: 7, backgroundColor: c.bg, borderWidth: 1, borderColor: c.bd, alignItems: 'center', justifyContent: 'center' }}>
            <T w="extrabold" size={Math.round(size * 0.5)} color={c.fg}>{l}</T>
          </View>
        );
      })}
    </View>
  );
}

/** Guruh belgisi: fe'llarda A · B · C, sifatlarda qisqa yorliq («+er», «y→i») */
export function GroupMark({ group, size = 22 }: { group: VerbGroup; size?: number }) {
  if (group.formula) return <Formula letters={group.formula} size={size} />;
  if (group.icon) {
    return (
      <View style={{ width: size + 12, height: size + 12, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.limeSoft }}>
        <Feather name={group.icon} size={Math.round(size * 0.8)} color={colors.forestText} />
      </View>
    );
  }
  const strong = group.badge === '!';
  return (
    <View style={{ alignSelf: 'flex-start', minWidth: size * 1.6, height: size + 2, paddingHorizontal: 8, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
      backgroundColor: strong ? colors.forest : colors.surfaceMuted, borderWidth: 1, borderColor: strong ? colors.forest : colors.line }}>
      <T w="extrabold" size={Math.round(size * 0.55)} color={strong ? '#FFFFFF' : colors.ink}>{group.badge}</T>
    </View>
  );
}

/** Karnaycha: bitta matn yoki ketma-ket bir nechtasi */
export function Speaker({ texts, size = 44, label = 'Eshitish' }: { texts: string[]; size?: number; label?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={6}
      onPress={() => (texts.length > 1 ? speakTtsSequence(texts) : speakTts(texts[0]))}
      style={({ pressed }) => ({ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.limeSoft, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.75 : 1 })}>
      <Feather name="volume-2" size={Math.round(size * 0.44)} color={colors.forestText} />
    </Pressable>
  );
}

/** Kartadagi qo'shimcha izoh (faqat kerak bo'lsa): ikki variantli shakllar */
function noteOf(verb: Verb): string | null {
  const two = [verb.past, verb.part].find((f) => f.includes('/'))?.split('/');
  if (verb.topic === 'pv') {
    const tip = groupById(verb.group)?.rule ?? null;
    return two ? `${tip ?? ''} III shaklda ikkalasi ham to'g'ri: ${two[0]} (UK), ${two[1]} (US).`.trim() : tip;
  }
  if (!two) return null;
  if (verb.base === 'be') return 'was — I, he, she, it bilan; were — you, we, they bilan';
  if (verb.base === 'far') return "farther — masofa uchun; further — «yana, qo'shimcha» ma'nosida ham";
  return `Ikkalasi ham to'g'ri: ${two[0]} — UK, ${two[1]} — US`;
}

/** Shakllar — uch qator: yorliq | shakl (va ikkinchi varianti) | o'zbekchasi */
function FormsRows({ verb }: { verb: Verb }) {
  const forms = [verb.base, verb.past, verb.part];
  const LABELS = topicOf(verb).labels;
  const uz = verb.topic === 'adj' ? uzDegrees(verb) : null;
  // Uchala qator bir xil o'lchamda: eng uzun shaklga qarab; sig'masa 2 qatorga o'tadi (kesilmaydi)
  const longest = forms.flatMap((f) => f.split('/')).reduce((a, b) => (b.length > a.length ? b : a), '');
  const formSize = fitFont(longest, 18, uz ? 254 : 194, 1, 0.8);
  return (
    <View style={{ borderRadius: 16, backgroundColor: colors.surfaceMuted, overflow: 'hidden' }}>
      {forms.map((f, i) => {
        const [a, b] = f.split('/');
        return (
          <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${LABELS[i]}: ${f.replace('/', ' yoki ')}. Eshitish`} onPress={() => (b ? speakTtsSequence([a, b]) : speakTts(a))}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, paddingHorizontal: 14, borderTopWidth: i ? 1 : 0, borderTopColor: colors.bg, opacity: pressed ? 0.6 : 1 })}>
            <T size={13} color={colors.muted} style={{ width: 66 }}>{sentenceCase(LABELS[i])}</T>
            <View style={{ flex: 1, minWidth: 0, paddingVertical: b ? 6 : 0 }}>
              <T w="extrabold" size={formSize} color={i ? colors.forestText : colors.ink} numberOfLines={2}>{a}</T>
              {b ? <T w="semibold" size={13} color={colors.muted} numberOfLines={1}>yoki {b}</T> : null}
            </View>
            {uz ? <T size={13.5} color={colors.muted} numberOfLines={1}>{uz[i]}</T> : <Feather name="volume-2" size={15} color={colors.faint} />}
          </Pressable>
        );
      })}
    </View>
  );
}

/** Fe'l / sifat kartasi: so'z, tarjima, talaffuz va uchta shakl (qatorlarda, o'zbekchasi o'ngda) */
export function VerbHead({ verb, label, children }: { verb: Verb; label?: string; children?: ReactNode }) {
  const ipa = ipaOf(verb.base);
  const note = noteOf(verb);
  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: 26, padding: 20, gap: 4 }}>
      {label ? <T w="bold" size={13} color={colors.forestText}>{sentenceCase(label)}</T> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {verb.topic === 'pv' ? (
          <T w="extrabold" size={fitFont(verb.base, headSize(verb.base), 140)} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={{ flex: 1, letterSpacing: -1 }}>
            {verb.base.split(' ')[0]} <T w="extrabold" size={fitFont(verb.base, headSize(verb.base), 140)} color={colors.forestText} style={{ letterSpacing: -1 }}>{particleOf(verb)}</T>
          </T>
        ) : (
          <T w="extrabold" size={fitFont(verb.base, headSize(verb.base), 140, 1, 0.7)} numberOfLines={1} style={{ flex: 1, letterSpacing: -1 }}>{verb.base}</T>
        )}
        <Speaker texts={verb.topic === 'pv' ? [verb.base] : formsOf(verb)} size={48} label={verb.topic === 'pv' ? 'Eshitish' : 'Uchala shaklni eshitish'} />
      </View>
      {verb.topic === 'pv' ? <T w="bold" size={20} color={colors.forestText}>{verb.uz}</T> : null}
      {verb.topic === 'pv' ? null : (
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
          <T w="bold" size={20} color={colors.forestText}>{verb.uz}</T>
          {ipa ? <T size={14} color={colors.muted}>{ipa}</T> : null}
        </View>
      )}
      {verb.topic === 'pv' ? null : (
        <>
          <View style={{ height: 1, backgroundColor: colors.divider, marginVertical: 14 }} />
          <FormsRows verb={verb} />
          {note ? <T size={12.5} color={colors.muted} style={{ marginTop: 10 }}>{note}</T> : null}
        </>
      )}
      {children}
      {verb.topic === 'pv' ? <PvRelated verb={verb} /> : null}
    </View>
  );
}

/** «Adashtirmang»: shu ibora, teskarisi, o'xshashi va chalkashtiriladigani — kichik so'z rangli */
export function PvRelated({ verb }: { verb: Verb }) {
  const rel = pvRelated(verb);
  if (!rel.length) return null;
  const rows = [{ label: 'bu ibora', v: verb, kind: null as null | 'opp' | 'sim' | 'diff' }, ...rel.map((r) => ({ label: PV_REL_LABEL[r.kind], v: r.verb, kind: r.kind }))];
  return (
    <View style={{ marginTop: 14, gap: 8 }}>
      <T w="bold" size={13} color={colors.muted}>Adashtirmang</T>
      <View style={{ borderRadius: 18, borderWidth: 1.5, borderColor: colors.line, overflow: 'hidden' }}>
        {rows.map((r, i) => {
          const [head, ...tail] = r.v.base.split(' ');
          return (
            <Pressable key={r.v.key} accessibilityRole="button" accessibilityLabel={`${r.label}: ${r.v.base} — ${r.v.uz}. Eshitish`} onPress={() => speakTts(r.v.base)}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingVertical: 8, paddingHorizontal: 14,
                borderTopWidth: i ? 1 : 0, borderTopColor: colors.divider, backgroundColor: i ? 'transparent' : colors.limeSoft, opacity: pressed ? 0.7 : 1 })}>
              <T w="bold" size={12} color={colors.muted} style={{ minWidth: 62 }}>{r.label}</T>
              <View style={{ flex: 1, minWidth: 0 }}>
                <T w="extrabold" size={16.5}>{head} <T w="extrabold" size={16.5} color={r.kind === 'opp' ? colors.wrongInk : colors.forestText}>{tail.join(' ')}</T></T>
                <T size={13.5} color={colors.muted}>{r.v.uz.split(/[;]/)[0]}</T>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Phrasal verb: so'zma-so'z tarjima ishlamaydi — «bermoq + yuqoriga» ✗ → «voz kechmoq» ✓ */
function Literal({ verb }: { verb: Verb }) {
  const lit = literalOf(verb);
  if (!lit) return null;
  return (
    <View accessibilityLabel={`So'zma-so'z: ${lit}. Bu noto'g'ri. Aslida: ${verb.uz}`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 16, backgroundColor: colors.surfaceMuted }}>
      <View style={{ flex: 1.15, minWidth: 0, gap: 1 }}>
        <T size={12} color={colors.muted}>so'zma-so'z</T>
        <T size={14.5} color={colors.muted} numberOfLines={2} style={{ textDecorationLine: 'line-through' }}>{lit}</T>
      </View>
      <Feather name="arrow-right" size={16} color={colors.muted} />
      <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
        <T size={12} color={colors.muted}>aslida</T>
        <T w="extrabold" size={15.5} color={colors.forestText} numberOfLines={3}>{verb.uz}</T>
      </View>
    </View>
  );
}

/** Kartaning ichida: bitta misol, qolganlari «Yana N ta misol» bosilganda */
export function InlineExamples({ verb }: { verb: Verb }) {
  const list = sentencesOf(verb);
  const LABELS = topicOf(verb).labels;
  const [all, setAll] = useState(false);
  if (!list.length) return null;
  const shown = all ? list : list.slice(0, 1);
  return (
    <View style={{ gap: 10, marginTop: 14 }}>
      {shown.map((s, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, backgroundColor: colors.surfaceMuted, borderRadius: 18, padding: 14 }}>
          <View style={{ flex: 1, gap: 3 }}>
            {verb.topic === 'pv' ? null : <T w="semibold" size={12.5} color={colors.muted}>{sentenceCase(LABELS[i])}</T>}
            <T size={16} style={{ lineHeight: 22 }}>{cueText(s.before, verb, i)}<T w="bold" size={16} color={colors.forestText}>{s.text.slice(s.before.length, s.text.length - s.after.length)}</T>{cueText(s.after, verb, i)}</T>
            <T size={13.5} color={colors.muted}>{s.uz}</T>
          </View>
          <Speaker texts={[s.text]} size={36} label="Gapni eshitish" />
        </View>
      ))}
      {list.length > 1 ? (
        <Pressable accessibilityRole="button" onPress={() => setAll(!all)} hitSlop={8} style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6 }}>
          <T w="bold" size={14} color={colors.forestText}>{all ? 'Kamroq' : `Yana ${list.length - 1} ta misol`}</T>
          <Feather name={all ? 'chevron-up' : 'chevron-down'} size={16} color={colors.forestText} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** Sifat gaplarida ishora so'z (than / the) ostiga chiziladi — qaysi daraja kerakligini bildiradi */
function cueText(part: string, verb: Verb, i: number) {
  if (verb.topic !== 'adj' || !i) return part;
  const re = i === 1 ? /\b(than)\b/i : /\b(the)\b/i;
  const m = part.match(re);
  if (!m || m.index === undefined) return part;
  return <>{part.slice(0, m.index)}<T w="semibold" size={15.5} style={{ textDecorationLine: 'underline' }}>{m[1]}</T>{part.slice(m.index + m[1].length)}</>;
}

/** 3 ta misol: har shaklga bitta gap */
export function VerbExamples({ verb }: { verb: Verb }) {
  const list = sentencesOf(verb);
  const LABELS = topicOf(verb).labels;
  if (!list.length) return null;
  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: 22, overflow: 'hidden' }}>
      {list.map((s, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingLeft: 18, paddingRight: 14, borderTopWidth: i ? 1 : 0, borderTopColor: colors.divider }}>
          <View style={{ flex: 1, gap: 3 }}>
            {verb.topic === 'pv' ? null : <T w="semibold" size={12.5} color={colors.muted}>{sentenceCase(LABELS[i])}</T>}
            <T size={15.5} style={{ lineHeight: 21 }}>{cueText(s.before, verb, i)}<T w="bold" size={15.5} color={colors.forestText}>{s.text.slice(s.before.length, s.text.length - s.after.length)}</T>{cueText(s.after, verb, i)}</T>
            <T size={13} color={colors.muted}>{s.uz}</T>
          </View>
          <Speaker texts={[s.text]} size={36} label="Gapni eshitish" />
        </View>
      ))}
    </View>
  );
}

/** «buy · bought · bought» */
export function FormsLine({ verb, size = 15.5 }: { verb: Verb; size?: number }) {
  const dot = <T size={size} color={colors.faint}> · </T>;
  if (verb.topic === 'pv' || verb.topic === 'pr') return <T w="bold" size={size} numberOfLines={1}>{verb.base}</T>;
  return (
    <T w="bold" size={size} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
      {verb.base}{dot}{verb.past}{dot}{verb.part}
    </T>
  );
}

export function StatusDot({ status }: { status: VerbStatus }) {
  const bg = status === 'learned' ? colors.forest : status === 'learning' ? colors.lime : 'transparent';
  return <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: bg, borderWidth: status === 'new' ? 1.5 : 0, borderColor: colors.track }} />;
}

/** Ro'yxat qatori: holat nuqtasi, shakllar, tarjima */
export function VerbRow({ verb, status, onPress, first: isFirst }: { verb: Verb; status: VerbStatus; onPress: () => void; first?: boolean }) {
  const st = status === 'learned' ? "o'rganildi" : status === 'learning' ? "o'rganilmoqda" : 'yangi';
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${verb.past ? `${verb.base}, ${first(verb.past)}, ${first(verb.part)}` : verb.base} — ${verb.uz}. ${st}`} onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58, paddingVertical: 8, paddingLeft: 16, paddingRight: 12, borderTopWidth: isFirst ? 0 : 1, borderTopColor: colors.divider, opacity: pressed ? 0.7 : 1 })}>
      <StatusDot status={status} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <FormsLine verb={verb} />
        <T size={13} color={colors.muted} numberOfLines={1}>{verb.uz}</T>
      </View>
      <Feather name="chevron-right" size={17} color={colors.faint} />
    </Pressable>
  );
}

/** Shaklning ohangdosh qismi yashil: bl·ew, sp·o·ke */
function Marked({ text, re, size }: { text: string; re?: RegExp; size: number }) {
  const m = re ? text.match(re) : null;
  if (!m || m.index === undefined) return <T w="extrabold" size={size} numberOfLines={1}>{text}</T>;
  return (
    <T w="extrabold" size={size} numberOfLines={1}>{text.slice(0, m.index)}<T w="extrabold" size={size} color={colors.forestText}>{m[0]}</T>{text.slice(m.index + m[0].length)}</T>
  );
}

/** Guruh sahifasidagi qator: uch shakl ustunlarda, ohangdosh qismi ajratilgan; ostida tarjima */
export function SoundRow({ verb, status, onPress, first: isFirst, past, part }: { verb: Verb; status: VerbStatus; onPress: () => void; first?: boolean; past?: RegExp; part?: RegExp }) {
  const st = status === 'learned' ? "o'rganildi" : status === 'learning' ? "o'rganilmoqda" : 'yangi';
  const forms = [verb.base, verb.base === 'be' ? verb.past : first(verb.past), first(verb.part)];
  // Uchala ustun bir xil o'lchamda, eng uzuniga qarab (understood ham sig'sin)
  const size = fitFont(forms.reduce((a, b) => (b.length > a.length ? b : a)), 17, 100 + (Dimensions.get('window').width - 100) * 0.68, 1, 0.75);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${forms.join(', ')} — ${verb.uz}. ${st}`} onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58, paddingVertical: 8, paddingLeft: 16, paddingRight: 12, borderTopWidth: isFirst ? 0 : 1, borderTopColor: colors.divider, opacity: pressed ? 0.7 : 1 })}>
      <StatusDot status={status} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {forms.map((f, i) => <View key={i} style={{ flex: 1, minWidth: 0 }}><Marked text={f} re={i === 1 ? past : i === 2 ? part : undefined} size={size} /></View>)}
        </View>
        <T size={13} color={colors.muted} numberOfLines={1}>{verb.uz}</T>
      </View>
      <Feather name="chevron-right" size={17} color={colors.faint} />
    </Pressable>
  );
}

/** Rangli qator (bosh sahifadagi Takrorlash / Xatolarim kabi) */
export function TintRow({ icon, tint, accent, title, sub, onPress }: { icon: IconName; tint: string; accent: string; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${title}: ${sub}`} onPress={onPress}
      style={({ pressed }) => ({ backgroundColor: colors.surface, borderRadius: 22, padding: 4, opacity: pressed ? 0.9 : 1 })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, backgroundColor: tint, paddingVertical: 8, paddingLeft: 12, paddingRight: 10 }}>
        <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name={icon} size={20} color={accent} />
        </View>
        <View style={{ flex: 1 }}>
          <T w="extrabold" size={16} numberOfLines={1}>{title}</T>
          <T size={13} color={colors.inkSoft} numberOfLines={1}>{sub}</T>
        </View>
        <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="chevron-right" size={18} color={accent} />
        </View>
      </View>
    </Pressable>
  );
}

/** Fe'llar holati chizig'i: mustahkam · takrorlanmoqda · qiyin */
export function VerbStatsBar({ st, total }: { st: VerbStats; total: number }) {
  const pct = (n: number) => `${(n / total) * 100}%` as const;
  return (
    <View style={{ height: 10, borderRadius: 5, backgroundColor: colors.divider, flexDirection: 'row', overflow: 'hidden', gap: st.started ? 2 : 0 }}>
      {st.strong ? <View style={{ width: pct(st.strong), backgroundColor: colors.forest }} /> : null}
      {st.growing ? <View style={{ width: pct(st.growing), backgroundColor: colors.lime }} /> : null}
      {st.hard ? <View style={{ width: pct(st.hard), backgroundColor: colors.error, opacity: 0.55 }} /> : null}
    </View>
  );
}

/** «bu hafta +5» */
export function WeekPill({ n }: { n: number }) {
  if (!n) return null;
  return (
    <View style={{ height: 26, paddingHorizontal: 10, borderRadius: 13, backgroundColor: colors.limeSoft, justifyContent: 'center' }}>
      <T w="bold" size={12.5} color={colors.forestText}>bu hafta +{n}</T>
    </View>
  );
}
