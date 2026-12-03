import { Feather } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { T } from '@/components/ui';
import { colors } from '@/lib/theme';

/** Yengil sarlavha: oddiy «×», bitta uzun progress chizig'i va «4 / 5» */
export function LightHeader({ onClose, progress, count }: { onClose: () => void; progress: number; count: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginLeft: -8 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Yopish" onPress={onClose} hitSlop={6}
        style={({ pressed }) => ({ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.5 : 1 })}>
        <Feather name="x" size={26} color={colors.inkSoft} />
      </Pressable>
      <View accessibilityRole="progressbar" accessibilityValue={{ now: Math.round(progress * 100), min: 0, max: 100 }}
        style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: colors.line, overflow: 'hidden' }}>
        <View style={{ width: `${Math.max(4, Math.round(progress * 100))}%`, height: 10, borderRadius: 5, backgroundColor: colors.forest }} />
      </View>
      <T w="bold" size={14} color={colors.muted} style={{ minWidth: 40, textAlign: 'right', fontVariant: ['tabular-nums'] }}>{count}</T>
    </View>
  );
}
