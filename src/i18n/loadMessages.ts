import en from "./catalog/en";
import ru from "./catalog/ru";
import type { Language } from "./languages";
import type { Messages } from "./types";

/**
 * The catalog of a language. English (the fallback, always needed) and Russian (what most of the
 * people here read, and the language the app has always been in) are part of the main bundle, so
 * for them nothing is fetched and nothing waits; each other one is a chunk of its own, fetched
 * only when that language is shown.
 */
export async function loadMessages(language: Language): Promise<Messages> {
  switch (language) {
    case "ru":
      return ru;
    case "en":
      return en;
    case "uk":
      return (await import("./catalog/uk")).default;
    case "ka":
      return (await import("./catalog/ka")).default;
  }
}
