import { FlexWidget, ImageWidget, TextWidget } from 'react-native-android-widget';
import type { DotState, Mood, WidgetModel } from '@/lib/widget';

/**
 * Bosh ekran vidjeti (B — uzun, hafta bilan). Faqat Android: `react-native-android-widget` primitivlari.
 * Bugun mashq qilingan — yashil fon, Irbis bayram qiladi; qilinmagan — iliq fon, Irbis uxlaydi.
 * Bosilsa ilova ochiladi.
 */
const FOREST = '#1F5A2E';
const LIME = '#B6E44E';
const WARM = '#F3EBDD';
const AMBER = '#8F4A12';
const ORANGE = '#F28C28';
const BOLD = 'Nunito_800ExtraBold';
const BLACK = 'Nunito_900Black';

const PARTY = require('../../assets/widget/irbis-party.png');
const SLEEP = require('../../assets/widget/irbis-sleep.png');
const WAIT = require('../../assets/widget/irbis-wait.png');
const SAD = require('../../assets/widget/irbis-sad.png');
const ANGRY = require('../../assets/widget/irbis-angry.png');

/** Kayfiyat bo'yicha: fon, matn rangi, belgi (pill) rangi va Irbis rasmi (o'lcham — rasm nisbati bo'yicha) */
type Hex = `#${string}`;
const LOOK: Record<Exclude<Mood, 'done'>, { bg: Hex; ink: Hex; pill: Hex; img: number; w: number; h: number }> = {
  sleep: { bg: WARM, ink: AMBER, pill: ORANGE, img: SLEEP, w: 124, h: 100 },
  wait: { bg: WARM, ink: AMBER, pill: ORANGE, img: WAIT, w: 111, h: 112 },
  sad: { bg: '#FBDDBF', ink: '#8A3B0C', pill: '#E2661A', img: SAD, w: 92, h: 112 },
  angry: { bg: '#F8CDBF', ink: '#8E2412', pill: '#D2381F', img: ANGRY, w: 93, h: 114 },
};

function pillText(m: WidgetModel): string {
  const words = m.words ? `${m.words} ta so'z` : "5 ta so'z";
  switch (m.mood) {
    case 'wait': return `Irbis kutyapti · ${words}`;
    case 'sad': return `Irbis xafa… ${m.minutes} daqiqa yetadi`;
    case 'angry': return m.streak > 0 ? `${m.streak} kunlik streak yonib ketadi!` : `Bugun hali 0 ta so'z!`;
    default: return m.words ? `${m.words} ta so'z · ${m.minutes} daqiqa` : "Bugun 5 ta so'z yetadi";
  }
}

function Dot({ label, state, done, ink, ring }: { label: string; state: DotState; done: boolean; ink: Hex; ring: Hex }) {
  // Yashil fonda: bajarilgan — laym doira; iliq fonda — yashil doira
  const filled = state === 'done';
  const bg = filled ? (done ? LIME : FOREST) : state === 'today' ? '#FFFFFF' : done ? '#FFFFFF24' : '#8F4A121F';
  return (
    <FlexWidget style={{ flexDirection: 'column', alignItems: 'center', width: 30 }}>
      <TextWidget text={label} style={{ fontSize: 11, fontFamily: BOLD, color: done ? '#FFFFFFBF' : ink }} />
      <FlexWidget style={{ marginTop: 4, width: 26, height: 26, borderRadius: 13, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', ...(state === 'today' ? { borderWidth: 2, borderColor: ring } : {}) }}>
        {filled ? <TextWidget text="✓" style={{ fontSize: 14, fontFamily: BLACK, color: done ? FOREST : LIME }} /> : <TextWidget text=" " style={{ fontSize: 4 }} />}
      </FlexWidget>
    </FlexWidget>
  );
}

export function StreakWidget({ model }: { model: WidgetModel }) {
  const done = model.todayDone;
  const look = model.mood === 'done' ? null : LOOK[model.mood];
  const ink: Hex = look ? look.ink : '#FFFFFF';
  if (model.empty) {
    return (
      <FlexWidget clickAction="OPEN_APP" style={{ height: 'match_parent', width: 'match_parent', backgroundColor: FOREST, borderRadius: 24, padding: 16, flexDirection: 'row', alignItems: 'center' }}>
        <FlexWidget style={{ flex: 1, flexDirection: 'column' }}>
          <TextWidget text="Tez Yodla" style={{ fontSize: 22, fontFamily: BLACK, color: '#FFFFFF' }} />
          <TextWidget text="Bugundan boshlaymizmi?" style={{ fontSize: 13, fontFamily: BOLD, color: LIME, marginTop: 4 }} />
        </FlexWidget>
        <ImageWidget image={PARTY} imageWidth={92} imageHeight={105} />
      </FlexWidget>
    );
  }
  return (
    <FlexWidget clickAction="OPEN_APP" style={{ height: 'match_parent', width: 'match_parent', backgroundColor: look ? look.bg : FOREST, borderRadius: 24, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' }}>
      <FlexWidget style={{ flex: 1, flexDirection: 'column', justifyContent: 'space-between', height: 'match_parent' }}>
        <FlexWidget style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TextWidget text="🔥" style={{ fontSize: 22 }} />
          <TextWidget text={` ${model.streak}`} style={{ fontSize: 26, fontFamily: BLACK, color: ink }} />
          <TextWidget text=" kun" style={{ fontSize: 15, fontFamily: BOLD, color: ink, marginTop: 4 }} />
        </FlexWidget>
        <FlexWidget style={{ flexDirection: 'row', flexGap: 6 }}>
          {model.days.map((d, i) => <Dot key={i} label={d.label} state={d.state} done={done} ink={ink} ring={look ? look.pill : LIME} />)}
        </FlexWidget>
        {!look ? (
          <TextWidget text="Bugun bajarildi ✓" style={{ fontSize: 13, fontFamily: BOLD, color: LIME }} />
        ) : (
          <FlexWidget style={{ backgroundColor: look.pill, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }}>
            <TextWidget text={pillText(model)} style={{ fontSize: 13, fontFamily: BOLD, color: '#FFFFFF' }} />
          </FlexWidget>
        )}
      </FlexWidget>
      {!look ? <ImageWidget image={PARTY} imageWidth={105} imageHeight={120} /> : <ImageWidget image={look.img} imageWidth={look.w} imageHeight={look.h} />}
    </FlexWidget>
  );
}
