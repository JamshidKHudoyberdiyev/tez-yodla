import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { Mascot, mascotRatio, type MascotPose } from '@/components/Mascot';
import { Confetti, Pop } from '@/components/Motion';
import { T } from '@/components/ui';
import { colors } from '@/lib/theme';

/** Yakundagi quvonch: xatosiz — kubok; ko'pi xato bo'lsa — dalda; qolganda — sakrash yoki bayram (navbat bilan, zerikarli bo'lmasin) */
let turn = 0;
export function useHappyPose(perfect?: boolean, tough?: boolean): MascotPose {
  const [pose] = useState<MascotPose>(() => (perfect ? 'trophy' : tough ? 'cheer' : (['jump', 'party'] as const)[turn++ % 2]));
  return pose;
}

/** Xursand Irbis: sakrab chiqadi, atrofida konfetti */
export function HappyIrbis({ perfect, tough, height = 150, confetti = true }: { perfect?: boolean; /** Ko'pi xato: tabrik emas, dalda */ tough?: boolean; height?: number; confetti?: boolean }) {
  const pose = useHappyPose(perfect, tough);
  return (
    <View style={{ height, width: Math.max(height * mascotRatio(pose), height * 0.9), alignItems: 'center', justifyContent: 'flex-end' }}>
      {confetti && !tough ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: height / 2, height: 1 }}><Confetti trigger spread={Math.round(height * 0.75)} /></View> : null}
      <Pop from={0.35}><Mascot pose={pose} height={height} /></Pop>
    </View>
  );
}

/** Mashg'ulot yakuni kartasi (hamma bo'limda bir xil): Irbis, natija, izoh */
export function CheerCard({ title, sub, perfect, tough, children }: { title: string; sub?: string; perfect?: boolean; tough?: boolean; children?: ReactNode }) {
  return (
    <View style={{ backgroundColor: colors.forest, borderRadius: 30, padding: 20, alignItems: 'center', gap: 6 }}>
      <HappyIrbis perfect={perfect} tough={tough} />
      <T w="extrabold" size={25} color="#FFFFFF" accessibilityRole="header" style={{ textAlign: 'center', marginTop: 8 }}>{title}</T>
      {sub ? <T size={14.5} color={colors.onForestSoft} style={{ textAlign: 'center', lineHeight: 20 }}>{sub}</T> : null}
      {children}
    </View>
  );
}
