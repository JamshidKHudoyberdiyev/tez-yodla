import { Feather } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { Button, T } from '@/components/ui';
import { STORE_URL, STORE_WEB_URL } from '@/lib/rate';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

const openStore = () => Linking.openURL(STORE_URL).catch(() => Linking.openURL(STORE_WEB_URL));

/** Mashg'ulot oxirida: Play Market'da baho so'rash (lib/rate.ts qachon chiqishini hal qiladi). */
export function RateAsk() {
  const { noteRateAsk } = useStore();
  const [hidden, setHidden] = useState(false);
  useEffect(() => { noteRateAsk(false); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (hidden) return null;
  const rate = () => { noteRateAsk(true); setHidden(true); openStore(); };

  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: 24, padding: 16, gap: 12, borderWidth: 2, borderColor: colors.limeSoft }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: colors.limeSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="star" size={23} color={colors.forestText} />
        </View>
        <View style={{ flex: 1 }}>
          <T w="extrabold" size={16}>Tez Yodla'ni baholaysizmi?</T>
          <T size={13} color={colors.muted} style={{ lineHeight: 18 }}>Bahoyingiz boshqalarga ilovani topishga yordam beradi. Bu 10 soniya oladi.</T>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button title="Keyinroq" variant="white" small style={{ flex: 1 }} onPress={() => setHidden(true)} />
        <Button title="Baho berish" icon="star" small style={{ flex: 1.4 }} onPress={rate} />
      </View>
    </View>
  );
}
