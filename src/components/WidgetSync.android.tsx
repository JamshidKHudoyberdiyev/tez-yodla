import { useEffect } from 'react';
import { requestWidgetUpdate } from 'react-native-android-widget';
import { useStore } from '@/lib/store';
import { widgetModel } from '@/lib/widget';
import { StreakWidget } from '@/widget/StreakWidget';

/** Ko'rinmas komponent: mashq, streak yoki kun o'zgarganda bosh ekrandagi vidjetni yangilaydi. */
export function WidgetSync() {
  const { state, today, ready } = useStore();
  const m = widgetModel(state, today);
  const key = `${m.empty}|${m.streak}|${m.todayDone}|${m.mood}|${m.words}|${m.days.map((d) => d.state).join('')}`;
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      requestWidgetUpdate({ widgetName: 'Streak', renderWidget: () => <StreakWidget model={m} />, widgetNotFound: () => {} }).catch(() => {});
    }, 1200);
    return () => clearTimeout(t);
  }, [key, ready]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
