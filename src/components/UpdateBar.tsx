import { View } from 'react-native';
import { Mascot } from '@/components/Mascot';
import { Button, T } from '@/components/ui';
import { colors } from '@/lib/theme';

/** Bosh sahifa pastida, menyu ustida suzadi: «Yangilanish tayyor — Yangilash» */
export function UpdateBar({ busy, onPress }: { busy: boolean; onPress: () => void }) {
  return (
    <View accessibilityLiveRegion="polite" style={{ position: 'absolute', left: 12, right: 12, bottom: 28, minHeight: 68, borderRadius: 22, backgroundColor: colors.forest, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingLeft: 78, paddingRight: 12,
      shadowColor: '#14321A', shadowOpacity: 0.28, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 8 }}>
      <Mascot pose="party" height={76} style={{ position: 'absolute', left: 8, bottom: 0 }} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <T w="extrabold" size={15.5} color="#FFFFFF" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>Yangilanish tayyor</T>
        <T size={12.5} color={colors.onForestSoft}>Bir soniya ketadi</T>
      </View>
      <Button title={busy ? 'Ochilmoqda…' : 'Yangilash'} small disabled={busy} onPress={onPress} />
    </View>
  );
}
