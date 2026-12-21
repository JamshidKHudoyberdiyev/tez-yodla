import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Coin } from '@/components/Coin';
import { Mascot } from '@/components/Mascot';
import { Screen, T } from '@/components/ui';
import { balance, FREEZE_PRICE, REPAIR_PRICE, rewardToday } from '@/lib/coins';
import { MAX_FREEZES } from '@/lib/streak';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

/** «Tangalarim»: balans va tangaga olinadigan narsalar (streak muzlatish, uzilgan streakni qaytarish). */
export default function CoinsScreen() {
  const { state, today, streak: s, buyFreeze, buyRepair } = useStore();
  const bal = balance(state.coins);
  const reward = rewardToday(state.coins, today);
  const [done, setDone] = useState<string | null>(null);

  const freezeWhy = s.freezes >= MAX_FREEZES ? `Ko'pi bilan ${MAX_FREEZES} ta saqlanadi` : !(s.current > 0 || s.todayDone) ? 'Avval bugungi mashqni qiling — streak boshlanadi' : bal < FREEZE_PRICE ? `Yana ${FREEZE_PRICE - bal} tanga kerak` : null;
  const repairWhy = !s.offer ? 'Streak uzilsa, ertasi kuni shu yerda qaytarasiz' : bal < REPAIR_PRICE ? `Yana ${REPAIR_PRICE - bal} tanga kerak` : null;

  const item = (o: { key: string; icon: string; tint: string; title: string; sub: string; price: number; why: string | null; onBuy: () => boolean; ok: string }) => {
    const can = !o.why;
    return (
      <Pressable key={o.key} accessibilityRole="button" accessibilityState={{ disabled: !can }} disabled={!can}
        accessibilityLabel={`${o.title}, ${o.price} tanga. ${o.why ?? o.sub}`}
        onPress={() => { if (o.onBuy()) setDone(o.ok); }}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 22, backgroundColor: colors.surface, opacity: pressed ? 0.85 : 1 })}>
        <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: o.tint, alignItems: 'center', justifyContent: 'center' }}><T size={24}>{o.icon}</T></View>
        <View style={{ flex: 1, gap: 2 }}>
          <T w="bold" size={15.5}>{o.title}</T>
          <T size={12.5} color={colors.muted}>{o.why ?? o.sub}</T>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, height: 36, paddingHorizontal: 10, borderRadius: 12, backgroundColor: can ? colors.lime : colors.bg }}>
          <Coin size={18} dim={!can} />
          <T w="extrabold" size={15} color={can ? '#131A15' : colors.muted}>{o.price}</T>
        </View>
      </Pressable>
    );
  };

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Yopish" onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))}
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="x" size={20} color={colors.ink} />
        </Pressable>
        <T w="extrabold" size={22} style={{ flex: 1 }} accessibilityRole="header">Tangalarim</T>
      </View>

      <View style={{ backgroundColor: colors.forest, borderRadius: 28, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Coin size={54} />
        <View style={{ flex: 1 }}>
          <T w="extrabold" size={34} color="#FFFFFF" style={{ lineHeight: 40 }} accessibilityLabel={`${bal} tanga`}>{bal}</T>
          <T size={13} color="#FFFFFFCC">{reward.claimed ? `Bugungi sovg'a olindi · ertaga +${reward.nextAmount}` : `Bugungi sovg'a: +${reward.amount} — bosh sahifada`}</T>
        </View>
      </View>

      {done ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 16, backgroundColor: colors.limeSoft }} accessibilityLiveRegion="polite">
          <Feather name="check" size={18} color={colors.forestText} />
          <T w="bold" size={14} color={colors.forestText}>{done}</T>
        </View>
      ) : null}

      <T w="extrabold" size={13} color={colors.muted} style={{ marginTop: 4 }}>Sotib olish</T>
      <View style={{ gap: 10 }}>
        {item({ key: 'freeze', icon: '🧊', tint: colors.blueSoft, title: 'Streak muzlatish', sub: `Bir kun kirolmasangiz, streak saqlanadi · sizda ${s.freezes} ta`, price: FREEZE_PRICE, why: freezeWhy, onBuy: buyFreeze, ok: "Muzlatish olindi — bir kun qoldirsangiz ham streak saqlanadi" })}
        {item({ key: 'repair', icon: '🔥', tint: colors.peach, title: 'Streakni qaytarish', sub: s.offer ? `${s.offer.length} kunlik streak kechagi holiga qaytadi` : '', price: REPAIR_PRICE, why: repairWhy, onBuy: () => (s.offer ? buyRepair(s.offer.day) : false), ok: 'Streak qaytdi!' })}
      </View>

      <T w="extrabold" size={13} color={colors.muted} style={{ marginTop: 4 }}>Tez orada</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 22, backgroundColor: colors.surface, opacity: 0.6 }}>
        <Mascot pose="wave" height={46} />
        <View style={{ flex: 1 }}>
          <T w="bold" size={15.5}>Irbis kiyimlari</T>
          <T size={12.5} color={colors.muted}>Shapka, ko'zoynak, sharflar</T>
        </View>
      </View>
    </Screen>
  );
}
