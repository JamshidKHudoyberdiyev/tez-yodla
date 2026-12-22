import * as Updates from 'expo-updates';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

/** Ilova yopilmay qayta ochilganda ham tekshiriladi, lekin soatiga ko'pi bilan bir marta */
const CHECK_EVERY = 60 * 60 * 1000;

/**
 * OTA yangilanish holati. Ilova ochilganda yangilanish orqa fonda o'zi yuklanadi; yuklab bo'lingach ready — true.
 * apply — ilovani yangi versiyada qayta ochadi. Bosilmasa, keyingi to'liq ochilishda o'zi o'rnatiladi.
 */
export function useAppUpdate(): { ready: boolean; busy: boolean; apply: () => void } {
  const { isUpdatePending } = Updates.useUpdates();
  const [busy, setBusy] = useState(false);
  const last = useRef(Date.now());

  useEffect(() => {
    if (!Updates.isEnabled || __DEV__) return;
    const sub = AppState.addEventListener('change', async (s) => {
      if (s !== 'active' || Date.now() - last.current < CHECK_EVERY) return;
      last.current = Date.now();
      try {
        const r = await Updates.checkForUpdateAsync();
        if (r.isAvailable) await Updates.fetchUpdateAsync();
      } catch {
        // Internet yo'q — keyingi safar
      }
    });
    return () => sub.remove();
  }, []);

  const apply = () => {
    if (busy) return;
    setBusy(true);
    Updates.reloadAsync().catch(() => setBusy(false));
  };
  return { ready: isUpdatePending, busy, apply };
}
