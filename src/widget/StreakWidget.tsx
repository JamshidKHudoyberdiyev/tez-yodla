import { FlexWidget, ImageWidget, TextWidget } from 'react-native-android-widget';
import type { DotState, WidgetModel } from '@/lib/widget';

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

function Dot({ label, state, done }: { label: string; state: DotState; done: boolean }) {
  // Yashil fonda: bajarilgan — laym doira; iliq fonda — yashil doira
  const filled = state === 'done';
  const bg = filled ? (done ? LIME : FOREST) : state === 'today' ? '#FFFFFF' : done ? '#FFFFFF24' : '#8F4A121F';
  return (
    <FlexWidget style={{ flexDirection: 'column', alignItems: 'center', width: 30 }}>
      <TextWidget text={label} style={{ fontSize: 11, fontFamily: BOLD, color: done ? '#FFFFFFBF' : AMBER }} />
      <FlexWidget style={{ marginTop: 4, width: 26, height: 26, borderRadius: 13, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', ...(state === 'today' ? { borderWidth: 2, borderColor: ORANGE } : {}) }}>
        {filled ? <TextWidget text="✓" style={{ fontSize: 14, fontFamily: BLACK, color: done ? FOREST : LIME }} /> : <TextWidget text=" " style={{ fontSize: 4 }} />}
      </FlexWidget>
    </FlexWidget>
  );
}

export function StreakWidget({ model }: { model: WidgetModel }) {
  const done = model.todayDone;
  const ink = done ? '#FFFFFF' : AMBER;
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
    <FlexWidget clickAction="OPEN_APP" style={{ height: 'match_parent', width: 'match_parent', backgroundColor: done ? FOREST : WARM, borderRadius: 24, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' }}>
      <FlexWidget style={{ flex: 1, flexDirection: 'column', justifyContent: 'space-between', height: 'match_parent' }}>
        <FlexWidget style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TextWidget text="🔥" style={{ fontSize: 22 }} />
          <TextWidget text={` ${model.streak}`} style={{ fontSize: 26, fontFamily: BLACK, color: ink }} />
          <TextWidget text=" kun" style={{ fontSize: 15, fontFamily: BOLD, color: ink, marginTop: 4 }} />
        </FlexWidget>
        <FlexWidget style={{ flexDirection: 'row', flexGap: 6 }}>
          {model.days.map((d, i) => <Dot key={i} label={d.label} state={d.state} done={done} />)}
        </FlexWidget>
        {done ? (
          <TextWidget text="Bugun bajarildi ✓" style={{ fontSize: 13, fontFamily: BOLD, color: LIME }} />
        ) : (
          <FlexWidget style={{ backgroundColor: ORANGE, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }}>
            <TextWidget text={model.words ? `${model.words} ta so'z · ${model.minutes} daqiqa` : "Bugun 5 ta so'z yetadi"} style={{ fontSize: 13, fontFamily: BOLD, color: '#FFFFFF' }} />
          </FlexWidget>
        )}
      </FlexWidget>
      {done ? <ImageWidget image={PARTY} imageWidth={105} imageHeight={120} /> : <ImageWidget image={SLEEP} imageWidth={124} imageHeight={100} />}
    </FlexWidget>
  );
}
