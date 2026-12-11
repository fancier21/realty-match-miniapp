// `import type` is erased when the tests run under Node's type stripping.
import type { Message } from "../../i18n/types";

export const MIN_TEXT_LENGTH = 10;
export const MAX_TEXT_LENGTH = 4000;

export function countUnicodeCharacters(value: string): number {
  return Array.from(value).length;
}

export function limitUnicodeCharacters(value: string, maxLength: number): string {
  return Array.from(value).slice(0, maxLength).join("");
}

export function countTags(value: string): number {
  const hashtags = value.match(/#[\p{L}\p{N}_]+/gu);
  let count = hashtags ? hashtags.length : 0;
  const keywords = [
    "0+1",
    "1+1",
    "2+1",
    "3+1",
    "4+1",
    "5+1",
    "6+1",
    "студи",
    "батуми",
    "аренд",
    "сдам",
    "сним",
    "купл",
    "прода",
  ];
  const lower = value.toLowerCase();
  for (const kw of keywords) {
    if (lower.includes(kw)) {
      count++;
    }
  }
  return Math.min(count, 100);
}

/** What is wrong with the text, as a Message the screen puts into words; null if nothing. */
export function getValidationError(text: string): Message | null {
  const contentLength = countUnicodeCharacters(text.trim());

  if (contentLength === 0) {
    return { key: "error.textRequired" };
  }

  if (contentLength < MIN_TEXT_LENGTH) {
    return { key: "error.textTooShort" };
  }

  if (countUnicodeCharacters(text) > MAX_TEXT_LENGTH) {
    return { key: "validation.tooLong", params: { max: MAX_TEXT_LENGTH } };
  }

  return null;
}
