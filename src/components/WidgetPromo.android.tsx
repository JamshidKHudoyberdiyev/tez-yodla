import { Feather } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, Image, Pressable, View } from 'react-native';
import { requestWidgetUpdate } from 'react-native-android-widget';
import { Button, T } from '@/components/ui';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';
import { widgetModel } from '@/lib/widget';
import { StreakWidget } from '@/widget/StreakWidget';
import { pinWidget } from '@/widget/pin';

const PREVIEW = require('../../assets/widget/preview.png');

/**
 * Bosh sahifada bir marta: bugungi mashq bajarilgach, vidjet hali bosh ekranda bo'lmasa —
 * «Bosh ekranga vidjet qo'shing» (tugma telefonning «vidjet qo'shish» oynasini ochadi).
 */
export function WidgetPromo() {
  const { state, today, streak, setPrefs } = useStore();
  const [missing, setMissing] = useState(false);
  const want = state.onboarded && streak.todayDone && !state.prefs.widgetPromoDone;

  useEffect(() => {
    if (!want) return;
    // Vidjet bosh ekranda bormi? Yo'q bo'lsa widgetNotFound chaqiriladi.
    requestWidgetUpdate({
      widgetName: 'Streak',
      renderWidget: () => <StreakWidget model={widgetModel(state, today)} />,
      widgetNotFound: () => setMissing(true),
    }).catch(() => {});
  }, [want]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!want || !missing) return null;
  const done = () => setPrefs({ widgetPromoDone: true });
  const add = async () => {
    if (!(await pinWidget())) Alert.alert("Vidjet qo'shish", "Bosh ekranda bo'sh joyni bosib turing → «Vidjetlar» → Tez Yodla.");
    done();
  };

  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: 22, padding: 14, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Image source={PREVIEW} accessibilityElementsHidden importantForAccessibility="no" style={{ width: 112, height: 53, borderRadius: 10 }} />
        <View style={{ flex: 1, gap: 2 }}>
          <T w="bold" size={15}>Bosh ekranga vidjet</T>
          <T size={12.5} color={colors.muted}>Streak va bugungi so'zlar doim ko'z oldida</T>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Kerak emas" hitSlop={10} onPress={done} style={{ width: 32, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="x" size={18} color={colors.faint} />
        </Pressable>
      </View>
      <Button title="Vidjetni qo'shish" icon="plus" small onPress={add} />
    </View>
  );
}
