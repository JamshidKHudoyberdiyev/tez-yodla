/** Webda OTA yangilanish yo'q. */
export function useAppUpdate(): { ready: boolean; busy: boolean; apply: () => void } {
  return { ready: false, busy: false, apply: () => undefined };
}
