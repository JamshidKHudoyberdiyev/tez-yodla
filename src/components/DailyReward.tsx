import { useState } from 'react';
import { Modal, View } from 'react-native';
import { Coin } from '@/components/Coin';
import { Mascot } from '@/components/Mascot';
import { Pop } from '@/components/Motion';
import { Button, T } from '@/components/ui';
import { CYCLE, rewardFor, type RewardDay } from '@/lib/coins';
import { colors } from '@/lib/theme';

const GOLD = '#F5B82E';

/**
 * Kunlik sovg'a (ilova ochilganda, kuniga bir marta): 7 kunlik qator, bugungi katak oltin.
 * «+N tanga olish» — oladi, katak ✓ bo'ladi va oyna yopiladi.
 */
export function DailyReward({ visible, reward, onClaim, onClose }: { visible: boolean; reward: RewardDay; onClaim: () => void; onClose: () => void }) {
  const [taken, setTaken] = useState(false);
  const take = () => {
    if (taken) return;
    setTaken(true);
    onClaim();
    setTimeout(() => { onClose(); setTaken(false); }, 900);
  };

  const tile = (k: number, wide = false) => {
    const done = k < reward.k || (taken && k === reward.k);
    const now = k === reward.k && !taken;
    const label = now ? 'Bugun' : `${k}-kun`;
    const bg = done ? colors.limeSoft : now ? colors.amberSoft : colors.bg;
    return (
      <View key={k} accessible accessibilityLabel={`${label}: ${rewardFor(k)} tanga${done ? ', olindi' : ''}`}
        style={{ flex: wide ? 2 : 1, height: 70, borderRadius: 14, backgroundColor: bg, borderWidth: now ? 2 : 0, borderColor: GOLD, alignItems: 'center', justifyContent: 'center', gap: 3, flexDirection: wide ? 'row' : 'column' }}>
        {wide ? <T size={26}>🎁</T> : null}
        <View style={{ alignItems: wide ? 'flex-start' : 'center', gap: 2 }}>
          <T w="bold" size={11} color={now ? colors.amber : done ? colors.forestText : colors.muted}>{label}</T>
          {done ? (
            <T w="extrabold" size={13} color={colors.forestText}>✓ {rewardFor(k)}</T>
          ) : (
            <View style={{ alignItems: 'center', gap: 2, flexDirection: wide ? 'row' : 'column' }}>
              {wide ? null : <Coin size={now ? 22 : 18} dim={!now} />}
              <T w="extrabold" size={13} color={now ? colors.ink : colors.muted}>{rewardFor(k)}{wide ? ' tanga' : ''}</T>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={take}>
      <View style={{ flex: 1, backgroundColor: 'rgba(10,20,12,0.55)', justifyContent: 'center', paddingHorizontal: 16 }}>
        <View style={{ backgroundColor: colors.surface, borderRadius: 30, paddingHorizontal: 18, paddingBottom: 18, paddingTop: 58, gap: 14 }}>
          <View style={{ position: 'absolute', top: -78, left: 0, right: 0, alignItems: 'center' }} pointerEvents="none">
            <Pop from={0.6}><Mascot pose="party" height={132} /></Pop>
          </View>
          <View style={{ alignItems: 'center', gap: 4 }}>
            <T w="extrabold" size={24} accessibilityRole="header">{reward.k}-kun sovg'asi!</T>
            <T size={14} color={colors.muted} style={{ textAlign: 'center' }}>
              {reward.k === CYCLE ? 'Ertadan yana 1-kundan boshlanadi' : `Ertaga kirsangiz — ${reward.nextAmount} tanga`}
            </T>
          </View>
          <View style={{ gap: 7 }}>
            <View style={{ flexDirection: 'row', gap: 7 }}>{[1, 2, 3, 4].map((k) => tile(k))}</View>
            <View style={{ flexDirection: 'row', gap: 7 }}>{tile(5)}{tile(6)}{tile(7, true)}</View>
          </View>
          <Button title={taken ? 'Olindi!' : `+${reward.amount} tanga olish`} onPress={take} />
          <T size={12.5} color={colors.muted} style={{ textAlign: 'center' }}>Bir kun qoldirsangiz, yana 1-kundan boshlanadi</T>
        </View>
      </View>
    </Modal>
  );
}
