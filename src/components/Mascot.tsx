import { Image, ImageStyle, StyleProp } from 'react-native';

/**
 * Irbis — ilova qahramoni (qor qoploni bolasi, sariq sharf). ChatGPT chizgan, shaffof fonli 640 px WebP.
 * wave — salom; party — bayram; think — o'ylaydi; cheer — dalda; point — ko'rsatadi; sleep — uxlaydi;
 * trophy — kubok (xatosiz yakun); jump — sakraydi (yakun).
 */
const POSES = {
  wave: { src: require('../../assets/mascot/irbis-wave.webp'), w: 549, h: 640 },
  party: { src: require('../../assets/mascot/irbis-party.webp'), w: 561, h: 640 },
  think: { src: require('../../assets/mascot/irbis-think.webp'), w: 407, h: 640 },
  cheer: { src: require('../../assets/mascot/irbis-cheer.webp'), w: 465, h: 640 },
  point: { src: require('../../assets/mascot/irbis-point.webp'), w: 584, h: 640 },
  trophy: { src: require('../../assets/mascot/irbis-trophy.webp'), w: 494, h: 640 },
  jump: { src: require('../../assets/mascot/irbis-jump.webp'), w: 622, h: 640 },
  sleep: { src: require('../../assets/mascot/irbis-sleep.webp'), w: 640, h: 517 },
} as const;

export type MascotPose = keyof typeof POSES;

/** `height` bo'yicha o'lcham; eni rasm nisbatidan hisoblanadi. Bezak: ekran o'quvchidan yashirin. */
export function Mascot({ pose, height, style }: { pose: MascotPose; height: number; style?: StyleProp<ImageStyle> }) {
  const p = POSES[pose];
  return (
    <Image source={p.src} resizeMode="contain" accessibilityElementsHidden importantForAccessibility="no"
      style={[{ height, width: (height * p.w) / p.h }, style]} />
  );
}

/** Eni balandlikka nisbati (joy hisoblash uchun) */
export const mascotRatio = (pose: MascotPose) => POSES[pose].w / POSES[pose].h;
