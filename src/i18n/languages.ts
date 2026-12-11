/**
 * The languages of the app and the choice between them. No imports at runtime, so the tests can
 * run this module on its own.
 */

export const LANGUAGES = ["ru", "en", "uk", "ka"] as const;
export type Language = (typeof LANGUAGES)[number];

/** Used when nothing says which language the person reads, and for a text a catalog lacks. */
export const FALLBACK_LANGUAGE: Language = "en";

/** Each language in its own words, as the list of the switcher shows them. */
export const LANGUAGE_NAMES: Readonly<Record<Language, string>> = {
  ru: "Русский",
  en: "English",
  uk: "Українська",
  ka: "ქართული",
};

/** The short mark on the switcher's button; what people are used to seeing, not the language tag. */
export const LANGUAGE_BADGES: Readonly<Record<Language, string>> = {
  ru: "RU",
  en: "EN",
  uk: "UA",
  ka: "GE",
};

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && (LANGUAGES as readonly string[]).includes(value);
}

/** "ru-RU", "uk", "en_US" -> the supported language of that tag; null for any other. */
export function matchLanguage(tag: string | null | undefined): Language | null {
  if (typeof tag !== "string") {
    return null;
  }
  const primary = tag.trim().toLowerCase().split(/[-_]/)[0];
  return isLanguage(primary) ? primary : null;
}

export interface LanguageSources {
  /** What the person chose in the switcher earlier. */
  stored?: unknown;
  /** `language_code` of Telegram: the language of the Telegram app itself. */
  telegram?: string | null;
  /** The languages of the device, most wanted first (`navigator.languages`). */
  device?: readonly string[];
}

/**
 * The language to show: the person's own choice; else that of Telegram; else that of the device
 * (the first it asks for that the app has); else the fallback.
 */
export function pickLanguage({ stored, telegram, device = [] }: LanguageSources): Language {
  if (isLanguage(stored)) {
    return stored;
  }
  const fromTelegram = matchLanguage(telegram);
  if (fromTelegram) {
    return fromTelegram;
  }
  for (const tag of device) {
    const fromDevice = matchLanguage(tag);
    if (fromDevice) {
      return fromDevice;
    }
  }
  return FALLBACK_LANGUAGE;
}

/**
 * What to remember of a choice. Only a language that differs from the one the app would take
 * without being asked is a choice; the same one is forgotten, so the app keeps following
 * Telegram if the person changes the language of Telegram later.
 */
export function languageToStore(chosen: Language, automatic: Language): Language | null {
  return chosen === automatic ? null : chosen;
}
