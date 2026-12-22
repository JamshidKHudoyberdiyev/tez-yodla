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
/** Rad etilsa 3 kundan keyin yana; jami 3 marta rad etilsa — boshqa chiqmaydi */
const HIDE_DAYS = 3;
const MAX_DISMISS = 3;

/**
 * Bosh sahifada: bugungi mashq bajarilgach, vidjet hali bosh ekranda bo'lmasa (rad etilsa — 3 kundan keyin, ko'pi bilan 3 marta) —
 * «Bosh ekranga vidjet qo'shing» (tugma telefonning «vidjet qo'shish» oynasini ochadi).
 */
export function WidgetPromo() {
  const { state, today, streak, setPrefs } = useStore();
  const [missing, setMissing] = useState(false);
  const p = state.prefs;
  const want = state.onboarded && streak.todayDone && !p.widgetPromoDone && today >= (p.widgetPromoHidden ?? 0);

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
  const later = () => {
    const n = (p.widgetPromoDismissed ?? 0) + 1;
    setPrefs(n >= MAX_DISMISS ? { widgetPromoDone: true, widgetPromoDismissed: n } : { widgetPromoHidden: today + HIDE_DAYS, widgetPromoDismissed: n });
  };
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
        <Pressable accessibilityRole="button" accessibilityLabel="Hozir emas" hitSlop={10} onPress={later} style={{ width: 32, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="x" size={18} color={colors.faint} />
        </Pressable>
      </View>
      <Button title="Vidjetni qo'shish" icon="plus" small onPress={add} />
    </View>
  );
}
