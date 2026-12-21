import AsyncStorage from '@react-native-async-storage/async-storage';
import { dayNumber } from '@/lib/srs';
import { STORAGE_KEY, hydrate, initialState } from '@/lib/store';
import { widgetModel, type WidgetModel } from '@/lib/widget';

/** Ilova yopiq bo'lsa ham: saqlangan holatni o'qib, vidjet holatini hisoblaydi. */
export async function loadWidgetModel(): Promise<WidgetModel> {
  let state = initialState;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) state = hydrate(JSON.parse(raw));
  } catch {
    // O'qib bo'lmadi — bo'sh holat ko'rsatiladi
  }
  return widgetModel(state, dayNumber());
}
