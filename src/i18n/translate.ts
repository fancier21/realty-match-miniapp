/**
 * Turning keys into words. Plain functions with no runtime imports, so the tests can run them
 * on their own (the catalogs are passed in).
 *
 * A text may hold:
 *  - `{name}`: replaced by the parameter of that name;
 *  - `\n`: a line break the screen draws (see `splitLines`);
 *  - `**words**`: bold (see `parseRich`).
 */
import type { Message, MessageKey, Messages, Params, Translate } from "./types";

export function interpolate(template: string, params?: Params): string {
  if (!params) {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    Object.hasOwn(params, name) ? String(params[name]) : placeholder,
  );
}

/**
 * A translator for one language. A key the catalog lacks (an old cached chunk next to a newer
 * app) is taken from the fallback, and as the last resort shown as the key, never as a blank.
 */
export function createTranslator(messages: Messages, fallback: Messages): Translate {
  // The strict signature of Translate is for the callers; what it does is the same for every key.
  const translate = (key: MessageKey, params?: Params): string =>
    interpolate(messages[key] ?? fallback[key] ?? key, params);
  return translate as Translate;
}

export function translateMessage(t: Translate, message: Message): string {
  // A Message already holds exactly the parameters its text needs; the union cannot be called as is.
  return (t as (key: MessageKey, params?: Params) => string)(message.key, message.params);
}

export function splitLines(text: string): string[] {
  return text.split("\n");
}

export interface RichPart {
  text: string;
  bold: boolean;
}

/** Cuts `a **b** c` into its plain and bold parts; a stray `**` is left as written. */
export function parseRich(text: string): RichPart[] {
  const pieces = text.split("**");
  if (pieces.length % 2 === 0) {
    return [{ text, bold: false }];
  }
  return pieces.flatMap((piece, index) => (piece === "" ? [] : [{ text: piece, bold: index % 2 === 1 }]));
}
