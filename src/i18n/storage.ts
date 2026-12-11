import { isLanguage, type Language } from "./languages";

const STORAGE_KEY = "realty-match.language";

/**
 * The language the person chose, kept in this browser so the app opens in it at once (before it
 * could ask anyone). Storage can be missing or refuse (a private window, blocked site data): the
 * app then simply follows Telegram, as it does for anyone who never chose.
 */
export function readStoredLanguage(): Language | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return isLanguage(value) ? value : null;
  } catch {
    return null;
  }
}

/** `null` forgets the choice. */
export function writeStoredLanguage(language: Language | null): void {
  try {
    if (language === null) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, language);
    }
  } catch {
    // Not remembered; nothing else depends on it.
  }
}
