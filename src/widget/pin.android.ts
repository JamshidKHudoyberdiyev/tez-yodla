import { requestPinWidget } from 'react-native-android-widget';

export const widgetSupported = true;
/** Telefonning «Vidjet qo'shish» oynasini ochadi. false — bu launcher qo'llamaydi. */
export async function pinWidget(): Promise<boolean> {
  try {
    return await requestPinWidget({ widgetName: 'Streak' });
  } catch {
    return false;
  }
}
