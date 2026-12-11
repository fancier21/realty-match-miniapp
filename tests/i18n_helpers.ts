import en from "../src/i18n/catalog/en.ts";
import ru from "../src/i18n/catalog/ru.ts";
import { createTranslator, translateMessage } from "../src/i18n/translate.ts";
import type { Message } from "../src/i18n/types.ts";

/**
 * The texts of the app in Russian, as the tests of the logic have always spelled them out: what
 * the person reads must not change when the texts move into the catalogs.
 */
export const t = createTranslator(ru, en);

/** A `Message` kept in the state of the app, as the person reads it in Russian. */
export const tm = (message: Message): string => translateMessage(t, message);
