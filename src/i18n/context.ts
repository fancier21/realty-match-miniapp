import { createContext, useContext } from "react";
import en from "./catalog/en";
import type { Language } from "./languages";
import { createTranslator, translateMessage } from "./translate";
import type { Translate, TranslateMessage } from "./types";

export interface I18n {
  /** The language on the screen. */
  language: Language;
  /** A text of the app in that language. */
  t: Translate;
  /** The same for a `Message` kept in state (an error on the screen). */
  tm: TranslateMessage;
  /** Changes the language: the catalog is fetched first, so the screen never shows half of each. */
  setLanguage: (language: Language) => Promise<void>;
}

const english = createTranslator(en, en);

// Without a provider (a test, the crash screen of a broken tree) everything is still readable.
const DEFAULT_I18N: I18n = {
  language: "en",
  t: english,
  tm: (message) => translateMessage(english, message),
  setLanguage: async () => {},
};

export const I18nContext = createContext<I18n>(DEFAULT_I18N);

export function useI18n(): I18n {
  return useContext(I18nContext);
}
