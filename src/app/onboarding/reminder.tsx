import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Mascot } from '@/components/Mascot';
import { Pop } from '@/components/Motion';
import { TimeSheet } from '@/components/TimeWheel';
import { Button, Screen, T } from '@/components/ui';
import { requestPermission } from '@/lib/notify';
import { timeLabel, type ReminderTime } from '@/lib/reminders';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

const PRESETS = [8, 13, 20];

/**
 * Daraja natijasidan keyin: «Har kuni eslatib turaymi?» (Irbis bilan, vaqt tanlanadi).
 * «Eslatmani yoqish» — ruxsat so'raladi. «Keyinroq» — hech narsa yozilmaydi,
 * shuning uchun birinchi mashg'ulot oxirida yana bir marta so'raladi (session.tsx → ReminderAsk).
 * Eski foydalanuvchilarga bosh sahifadan bir marta ochiladi (`?from=home`) — keyin orqaga qaytadi.
 */
export default function OnboardingReminder() {
  const { state, setPrefs } = useStore();
  const [time, setTime] = useState<ReminderTime>({ h: 20, m: 0 });
  const [other, setOther] = useState(false);
  const [busy, setBusy] = useState(false);
  const custom = !PRESETS.includes(time.h) || time.m !== 0;
  const { from } = useLocalSearchParams<{ from?: string }>();
  const home = () => (from === 'home' && router.canGoBack() ? router.back() : router.replace('/home'));
  // Ekran bir marta ko'rsatiladi: qaysi tugma bosilishidan qat'i nazar, qayta ochilmaydi
  useEffect(() => { if (!state.prefs.reminderPrompted) setPrefs({ reminderPrompted: true }); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const enable = async () => {
    setBusy(true);
    const ok = await requestPermission();
    setPrefs({ reminderAsked: true, reminder: { ...state.prefs.reminder, enabled: ok, times: [time] } });
    home();
  };

  const chip = (label: string, on: boolean, onPress: () => void, a11y: string) => (
    <Pressable key={label} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={a11y} onPress={onPress}
      style={{ flex: 1, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.forest : colors.surface }}>
      <T w="extrabold" size={15} color={on ? '#FFFFFF' : colors.ink}>{label}</T>
    </Pressable>
  );

  return (
    <Screen footer={<View style={{ gap: 4 }}>
      <Button title="Eslatmani yoqish" disabled={busy} onPress={enable} />
      <Button title="Keyinroq" variant="ghost" onPress={home} />
    </View>}>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 4 }}>
        <Pressable accessibilityRole="button" onPress={home} hitSlop={12} style={{ minHeight: 44, justifyContent: 'center' }}>
          <T w="bold" size={14} color={colors.muted}>O'tkazish</T>
        </Pressable>
      </View>
      <View style={{ alignItems: 'center', gap: 10, marginTop: 6 }}>
        <Pop from={0.6}><Mascot pose="cheer" height={170} /></Pop>
        <T w="extrabold" size={27} style={{ textAlign: 'center', lineHeight: 33, marginTop: 6 }} accessibilityRole="header">Har kuni eslatib turaymi?</T>
        <T size={15} color={colors.muted} style={{ textAlign: 'center', lineHeight: 21, paddingHorizontal: 8 }}>Kuniga 10 daqiqa — bir oyda 300 ta so'z. Unutib qo'ysangiz, Irbis eslatadi.</T>
      </View>

      <View style={{ gap: 8, marginTop: 10 }}>
        <T w="extrabold" size={13} color={colors.muted}>Qaysi vaqtda?</T>
        <View style={{ flexDirection: 'row', gap: 6 }} accessibilityRole="radiogroup">
          {PRESETS.map((h) => chip(timeLabel(h, 0), !custom && time.h === h, () => setTime({ h, m: 0 }), `Har kuni ${timeLabel(h, 0)}`))}
          {chip(custom ? timeLabel(time.h, time.m) : 'Boshqa', custom, () => setOther(true), 'Boshqa vaqtni tanlash')}
        </View>
        <T size={12.5} color={colors.muted}>Mashq qilgan kuningiz eslatma kelmaydi. Sozlamalarda istalgan payt o'zgartirasiz.</T>
      </View>

      <TimeSheet visible={other} initial={time} title="Eslatma vaqti" taken={[]} onCancel={() => setOther(false)} onSave={(t) => { setTime(t); setOther(false); }} />
    </Screen>
  );
}
