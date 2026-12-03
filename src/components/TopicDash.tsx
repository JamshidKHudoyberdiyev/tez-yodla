import { Feather } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { FlameArt, Ring } from '@/components/Art';
import { Button, T, type IconName } from '@/components/ui';
import { colors } from '@/lib/theme';
import type { TopicTask, VerbStats } from '@/lib/verbs';

/**
 * Fe'llar / sifatlar bo'limi dashbordi:
 *   TopicHero — yashil karta: halqa (o'rganildi / jami), qolgani, bu hafta, holatlar;
 *   TodayCard — «Bugungi vazifa»: 1–3 ta band, bajarilgani chiziladi, tugma navbatdagisini boshlaydi.
 */
export function TopicHero({ total, unit, st }: { total: number; unit: string; st: VerbStats }) {
  const left = total - st.started;
  return (
    <View accessible accessibilityLabel={`${st.started} ta ${unit} o'rganildi, jami ${total}, ${left} tasi qoldi. Mustahkam ${st.strong}, takrorlashda ${st.growing}, qiyin ${st.hard}`}
      style={{ backgroundColor: colors.forest, borderRadius: 28, padding: 18, gap: 16, overflow: 'hidden' }}>
      <View style={{ position: 'absolute', right: -40, top: -50, width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(198,245,66,0.08)' }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
        <View style={{ width: 112, height: 112 }}>
          <Ring size={112} stroke={12} value={st.started / total} track="rgba(255,255,255,0.16)" />
          <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
            <T w="extrabold" size={32} color="#FFFFFF" style={{ letterSpacing: -1, lineHeight: 36 }}>{st.started}</T>
            <T size={12.5} color="#C9DCC5">/ {total}</T>
          </View>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <T size={13.5} color="#C9DCC5">O'rganildi</T>
          <T w="extrabold" size={23} color="#FFFFFF" numberOfLines={1} adjustsFontSizeToFit>{st.started} ta {unit}</T>
          <T w="bold" size={14} color={colors.lime}>{left ? `${left} tasi qoldi` : 'Hammasi o\'rganildi!'}</T>
          {st.week ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', marginTop: 8, height: 30, paddingHorizontal: 11, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.12)' }}>
              <FlameArt size={17} />
              <T w="bold" size={13} color="#FFFFFF">Bu hafta +{st.week}</T>
            </View>
          ) : null}
        </View>
      </View>
      <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.12)' }} />
      <View style={{ flexDirection: 'row' }}>
        {([[st.strong, 'mustahkam', colors.lime], [st.growing, 'takrorlashda', '#8FD3A0'], [st.hard, 'qiyin', '#E7A36A']] as const).map(([n, l, c]) => (
          <View key={l} style={{ flex: 1, gap: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c }} />
              <T w="extrabold" size={20} color="#FFFFFF">{n}</T>
            </View>
            <T size={12} color="#C9DCC5">{l}</T>
          </View>
        ))}
      </View>
    </View>
  );
}

const META: Record<TopicTask['id'], { icon: IconName; tone: 'blue' | 'green' | 'peach' }> = {
  review: { icon: 'rotate-ccw', tone: 'blue' },
  learn: { icon: 'plus', tone: 'green' },
  hard: { icon: 'zap', tone: 'peach' },
};

function texts(task: TopicTask, unit: string) {
  if (task.id === 'review') {
    return { title: 'Takrorlash', sub: task.count ? `${task.count} ta ${unit} · ~${Math.max(1, Math.round(task.count * 0.5))} daqiqa` : 'Bugungisi bajarildi', button: 'Takrorlashdan boshlash' };
  }
  if (task.id === 'learn') {
    const n = task.count || 5;
    const sub = task.group ? `${task.group.title}: ${(task.sample ?? []).join(', ')}${task.count > (task.sample?.length ?? 0) ? '…' : ''}` : `Hammasi o'rganildi`;
    return { title: `${n} ta yangi ${unit}`, sub, button: `${n} ta yangi ${unit}` };
  }
  return { title: 'Qiyinlar bilan mashq', sub: task.count ? `${task.count} ta ${unit} · xato qilganlaringiz` : "Qiyinlar qolmadi", button: 'Qiyinlarni mashq qilish' };
}

export function TodayCard({ unit, tasks, onRun, onExtra }: {
  unit: string; tasks: TopicTask[]; onRun: (t: TopicTask) => void; onExtra: () => void;
}) {
  const done = tasks.filter((t) => t.done).length;
  const next = tasks.find((t) => !t.done);
  const allDone = !next;
  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: 24, overflow: 'hidden' }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 16, gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <T w="extrabold" size={18} accessibilityRole="header">Bugungi vazifa</T>
          <T w="bold" size={13} color={colors.forestText}>{done} / {tasks.length} bajarildi</T>
        </View>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.divider, overflow: 'hidden' }}>
          <View style={{ width: `${tasks.length ? (done / tasks.length) * 100 : 0}%`, height: 8, borderRadius: 4, backgroundColor: colors.lime }} />
        </View>
      </View>
      <View style={{ marginTop: 4 }}>
        {tasks.map((t, i) => {
          const m = META[t.id];
          const x = texts(t, unit);
          const bg = m.tone === 'blue' ? colors.blueSoft : m.tone === 'peach' ? colors.peach : colors.limeSoft;
          const fg = m.tone === 'blue' ? colors.blue : m.tone === 'peach' ? colors.error : colors.forestText;
          return (
            <Pressable key={t.id} accessibilityRole="button" accessibilityState={{ checked: t.done }} accessibilityLabel={`${x.title}. ${x.sub}${t.done ? '. Bajarildi' : ''}`}
              disabled={t.done && t.id !== 'learn'} onPress={() => (t.done ? onExtra() : onRun(t))}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16, borderTopWidth: i ? 1 : 0, borderTopColor: colors.divider, opacity: pressed ? 0.7 : 1 })}>
              <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
                <Feather name={m.icon} size={20} color={fg} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <T w="bold" size={15.5} color={t.done ? colors.faint : colors.ink} numberOfLines={1} style={t.done ? { textDecorationLine: 'line-through' } : undefined}>{x.title}</T>
                <T size={12.5} color={colors.muted} numberOfLines={1}>{x.sub}</T>
              </View>
              {t.done ? (
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: colors.forest, alignItems: 'center', justifyContent: 'center' }}>
                  <Feather name="check" size={15} color="#FFFFFF" />
                </View>
              ) : t.id === 'review' && t.count ? (
                <View style={{ minWidth: 26, height: 24, paddingHorizontal: 8, borderRadius: 12, backgroundColor: colors.blueSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <T w="extrabold" size={12.5} color={colors.blue}>{t.count}</T>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
      <View style={{ padding: 16, paddingTop: 6 }}>
        {allDone ? <T w="bold" size={14} color={colors.forestText} style={{ textAlign: 'center', marginBottom: 10 }}>Bugungi vazifa bajarildi — zo'r!</T> : null}
        <Button title={next ? texts(next, unit).button : tasks.some((t) => t.id === 'learn' && t.group) ? `Yana ${unit}lar o'rganish` : 'Aralash mashq'}
          iconRight="arrow-right" variant={allDone ? 'outline' : 'lime'} onPress={() => (next ? onRun(next) : onExtra())} />
      </View>
    </View>
  );
}
