import { Feather } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { AppState, Pressable, View } from 'react-native';
import { Button, T } from '@/components/ui';
import { getPermission, notificationsSupported, openSystemSettings, requestPermission, type Permission } from '@/lib/notify';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

/** Yopilsa 3 kundan keyin yana; jami 3 marta yopilsa — boshqa chiqmaydi */
const HIDE_DAYS = 3;
const MAX_DISMISS = 3;

/**
 * Bosh sahifadagi kichik karta: eslatma o'chiq (yoki telefon ruxsati olib qo'yilgan) bo'lsa — «Yoqish».
 * Telefon ruxsat oynasini boshqa ko'rsatmasa (2 marta rad etilgan) — telefon sozlamalari ochiladi.
 * Faqat kamida bir marta so'ralgandan keyin chiqadi; yopilsa — 3 kunga, jami 3 marta yopilsa — butunlay.
 */
export function ReminderOffCard() {
  const { state, today, setPrefs } = useStore();
  const p = state.prefs;
  const [perm, setPerm] = useState<Permission | null>(null);
  useEffect(() => {
    if (!notificationsSupported) return;
    const check = () => getPermission().then(setPerm);
    check();
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') check(); });
    return () => sub.remove();
  }, []);

  const asked = p.reminderAsked || p.reminderPrompted;
  const off = !p.reminder.enabled || (perm !== null && perm !== 'granted');
  if (!notificationsSupported || !state.onboarded || !asked || perm === null || !off || today < p.reminderCardHidden || (p.reminderCardDismissed ?? 0) >= MAX_DISMISS) return null;

  const times = p.reminder.times.length ? p.reminder.times : [{ h: 20, m: 0 }];
  const enable = async () => {
    if (perm === 'denied') {
      setPrefs({ reminder: { ...p.reminder, enabled: true, times } });
      openSystemSettings();
      return;
    }
    const ok = await requestPermission();
    setPrefs({ reminderAsked: true, reminder: { ...p.reminder, enabled: ok, times } });
    setPerm(ok ? 'granted' : await getPermission());
  };

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 22, backgroundColor: colors.surface }}>
      <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: colors.amberSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Feather name="bell-off" size={21} color={colors.amber} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T w="bold" size={15}>Eslatma o'chiq</T>
        <T size={12.5} color={colors.muted}>Streak uzilmasin — har kuni eslataman</T>
      </View>
      <Button title="Yoqish" small onPress={enable} />
      <Pressable accessibilityRole="button" accessibilityLabel="Hozircha yashirish" hitSlop={10} onPress={() => setPrefs({ reminderCardHidden: today + HIDE_DAYS, reminderCardDismissed: (p.reminderCardDismissed ?? 0) + 1 })}
        style={{ width: 32, height: 44, alignItems: 'center', justifyContent: 'center' }}>
        <Feather name="x" size={18} color={colors.faint} />
      </Pressable>
    </View>
  );
}
