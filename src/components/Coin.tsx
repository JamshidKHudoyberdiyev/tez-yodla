import { View } from 'react-native';
import { T } from '@/components/ui';

/** Oltin tanga (chizilgan — emoji emas, eski Androidlarda ham bir xil ko'rinadi). Bezak: ekran o'quvchidan yashirin. */
export function Coin({ size = 20, dim = false }: { size?: number; dim?: boolean }) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: '#F5B82E', borderWidth: Math.max(1.5, size * 0.08), borderColor: '#E3A21A', alignItems: 'center', justifyContent: 'center', opacity: dim ? 0.45 : 1 }}>
      <T w="extrabold" size={size * 0.48} color="#9A5B00" style={{ lineHeight: size * 0.6 }}>★</T>
    </View>
  );
}
