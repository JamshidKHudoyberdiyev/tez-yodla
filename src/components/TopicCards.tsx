import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Ring } from '@/components/Art';
import { T } from '@/components/ui';
import { colors } from '@/lib/theme';
import { topicHref, type TopicInfo } from '@/lib/topics';

/**
 * Mavzu kartalari:
 *   TopicTile — bosh sahifadagi yonga suriladigan qator kartasi (halqa, holat, nom, son, misol);
 *   TopicRow — «Mavzular» sahifasidagi qator; SoonRow — tez orada keladigan mavzu (bosilmaydi).
 */
function RingNum({ size, stroke, done, total }: { size: number; stroke: number; done: number; total: number }) {
  return (
    <View style={{ width: size, height: size }}>
      <Ring size={size} stroke={stroke} value={total ? done / total : 0} track={colors.divider} color={colors.lime} />
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        <T w="extrabold" size={16} color={done ? colors.ink : colors.faint} style={{ fontVariant: ['tabular-nums'] }}>{done}</T>
      </View>
    </View>
  );
}

/** Holat: takrorlash soni (ko'k) yoki «Yangi» (laym) */
export function TopicStatus({ t }: { t: TopicInfo }) {
  if (t.due) {
    return (
      <View accessibilityLabel={`${t.due} ta takrorlash`} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, height: 24, paddingHorizontal: 9, borderRadius: 12, backgroundColor: colors.blueSoft }}>
        <Feather name="rotate-ccw" size={12} color={colors.blue} />
        <T w="extrabold" size={12} color={colors.blue}>{t.due}</T>
      </View>
    );
  }
  if (!t.started) {
    return (
      <View style={{ height: 24, paddingHorizontal: 10, borderRadius: 12, backgroundColor: colors.lime, justifyContent: 'center' }}>
        <T w="extrabold" size={12} color={colors.limeInk}>Yangi</T>
      </View>
    );
  }
  return null;
}

export function TopicTile({ t }: { t: TopicInfo }) {
  return (
    <Pressable accessibilityRole="button"
      accessibilityLabel={`${t.title}: ${t.started} / ${t.total} o'rganildi${t.due ? `, ${t.due} ta takrorlash` : t.started ? '' : ', yangi'}`}
      onPress={() => router.push(topicHref(t.id))}
      style={({ pressed }) => ({ width: 152, minHeight: 176, borderRadius: 24, backgroundColor: colors.surface, padding: 14, justifyContent: 'space-between', opacity: pressed ? 0.88 : 1 })}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <RingNum size={54} stroke={7} done={t.started} total={t.total} />
        <TopicStatus t={t} />
      </View>
      <View style={{ gap: 2, marginTop: 12 }}>
        <T w="extrabold" size={15.5} numberOfLines={2} style={{ lineHeight: 19 }}>{t.title}</T>
        <T size={12.5} color={colors.muted}>{t.started ? `${t.started} / ${t.total} o'rganildi` : `${t.total} ta`}</T>
      </View>
      <T w="semibold" size={12.5} color={colors.forestText} numberOfLines={1} style={{ marginTop: 10 }}>{t.short}</T>
    </Pressable>
  );
}

export function TopicRow({ t, first }: { t: TopicInfo; first?: boolean }) {
  return (
    <Pressable accessibilityRole="button"
      accessibilityLabel={`${t.title}: ${t.started} / ${t.total} o'rganildi${t.due ? `, ${t.due} ta takrorlash` : ''}`}
      onPress={() => router.push(topicHref(t.id))}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 76, paddingHorizontal: 16, borderTopWidth: first ? 0 : 1, borderTopColor: colors.divider, opacity: pressed ? 0.7 : 1 })}>
      <RingNum size={50} stroke={6} done={t.started} total={t.total} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <T w="extrabold" size={16} numberOfLines={1}>{t.title}</T>
        <T size={13} color={colors.muted} numberOfLines={1}>{t.started ? `${t.started} / ${t.total} · ${t.example}` : `${t.total} ta · ${t.example}`}</T>
      </View>
      {t.due || !t.started ? <TopicStatus t={t} /> : <Feather name="chevron-right" size={18} color={colors.faint} />}
    </Pressable>
  );
}

export function SoonRow({ title, example, first }: { title: string; example: string; first?: boolean }) {
  return (
    <View accessible accessibilityLabel={`${title}: tez orada`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72, paddingHorizontal: 16, borderTopWidth: first ? 0 : 1, borderTopColor: colors.divider }}>
      <View style={{ width: 50, height: 50, borderRadius: 25, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.line }} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <T w="extrabold" size={16} color={colors.muted} numberOfLines={1}>{title}</T>
        <T size={13} color={colors.muted} numberOfLines={1}>{example}</T>
      </View>
    </View>
  );
}

/** Bosh sahifadagi qator oxiri: barcha mavzular sahifasiga */
export function TopicMoreTile({ soon }: { soon: number }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Barcha mavzular, ${soon} tasi tez orada`} onPress={() => router.push('/topics')}
      style={({ pressed }) => ({ width: 120, minHeight: 176, borderRadius: 24, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.line, padding: 14, justifyContent: 'center', alignItems: 'center', gap: 8, opacity: pressed ? 0.7 : 1 })}>
      <Feather name="grid" size={22} color={colors.muted} />
      <T w="bold" size={14} color={colors.ink} style={{ textAlign: 'center' }}>Barcha mavzular</T>
      <T size={12.5} color={colors.muted} style={{ textAlign: 'center' }}>{soon} tasi tez orada</T>
    </Pressable>
  );
}
