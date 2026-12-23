/** One confirmation that has to outlive a full page load. `components/flash-toaster.tsx` shows it. */
export const FLASH_KEY = "morrow:flash";

export type Flash = { title: string; description?: string };

export function setFlash(flash: Flash): void {
  try {
    window.sessionStorage.setItem(FLASH_KEY, JSON.stringify(flash));
  } catch {
    // Storage can be blocked. The page we go to still loads, only without the toast.
  }
}

export function takeFlash(): Flash | null {
  try {
    const stored = window.sessionStorage.getItem(FLASH_KEY);
    window.sessionStorage.removeItem(FLASH_KEY);
    return stored ? (JSON.parse(stored) as Flash) : null;
  } catch {
    return null;
  }
}
