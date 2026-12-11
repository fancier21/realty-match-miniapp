import type { TelegramWebApp } from "../telegram";
import en from "./catalog/en";
import { FALLBACK_LANGUAGE, pickLanguage, type Language } from "./languages";
import { loadMessages } from "./loadMessages";
import { readStoredLanguage } from "./storage";
import type { Messages } from "./types";

function deviceLanguages(): readonly string[] {
  if (typeof navigator === "undefined") {
    return [];
  }
  return navigator.languages?.length ? navigator.languages : navigator.language ? [navigator.language] : [];
}

/** The language the app takes when nobody has asked for another: Telegram's, then the device's. */
export function getAutomaticLanguage(webApp: TelegramWebApp | null): Language {
  return pickLanguage({
    telegram: webApp?.initDataUnsafe?.user?.language_code,
    device: deviceLanguages(),
  });
}

/** The language to open in: the person's own choice if there is one, else the automatic one. */
export function getInitialLanguage(webApp: TelegramWebApp | null): Language {
  return pickLanguage({
    stored: readStoredLanguage(),
    telegram: webApp?.initDataUnsafe?.user?.language_code,
    device: deviceLanguages(),
  });
}

export interface InitialLanguage {
  language: Language;
  messages: Messages;
}

/**
 * The language to open in, with its catalog loaded, so the first screen is already in it. If the
 * catalog cannot be fetched (the connection dropped), English opens instead: it is in the bundle.
 */
export async function loadInitialLanguage(webApp: TelegramWebApp | null): Promise<InitialLanguage> {
  const language = getInitialLanguage(webApp);
  try {
    return { language, messages: await loadMessages(language) };
  } catch {
    return { language: FALLBACK_LANGUAGE, messages: en };
  }
}
