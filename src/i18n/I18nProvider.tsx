import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { TelegramWebApp } from "../telegram";
import { getAutomaticLanguage, type InitialLanguage } from "./browser";
import en from "./catalog/en";
import { I18nContext, type I18n } from "./context";
import { languageToStore, type Language } from "./languages";
import { loadMessages } from "./loadMessages";
import { writeStoredLanguage } from "./storage";
import { createTranslator, translateMessage } from "./translate";

interface I18nProviderProps {
  webApp: TelegramWebApp | null;
  /** The language the app opens in, with its catalog (see `loadInitialLanguage`). */
  initial: InitialLanguage;
  children: ReactNode;
}

/** Holds the language on the screen and changes it. Everything below reads it with `useI18n`. */
export function I18nProvider({ webApp, initial, children }: I18nProviderProps) {
  const [current, setCurrent] = useState(initial);
  // What the app would show for someone who never chose: only a different choice is remembered.
  const [automatic] = useState(() => getAutomaticLanguage(webApp));
  const latestRequest = useRef(0);

  const setLanguage = useCallback(
    async (language: Language) => {
      const request = ++latestRequest.current;
      let messages;
      try {
        messages = await loadMessages(language);
      } catch {
        // The catalog could not be fetched: the screen stays in the language it is in.
        return;
      }
      if (request !== latestRequest.current) {
        return; // Another choice was made while this one loaded; that one wins.
      }
      writeStoredLanguage(languageToStore(language, automatic));
      setCurrent({ language, messages });
    },
    [automatic],
  );

  // Assistive technology reads the page by this; it was "ru" in the HTML for everyone.
  useEffect(() => {
    document.documentElement.lang = current.language;
  }, [current.language]);

  const value = useMemo<I18n>(() => {
    const t = createTranslator(current.messages, en);
    return {
      language: current.language,
      t,
      tm: (message) => translateMessage(t, message),
      setLanguage,
    };
  }, [current, setLanguage]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
