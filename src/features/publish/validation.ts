// `import type` is erased when the tests run under Node's type stripping.
import type { Message } from "../../i18n/types";

export const MIN_TEXT_LENGTH = 10;
export const MAX_TEXT_LENGTH = 4000;
// The scale of the key-parameters counter: an application has a handful of them, and the cap also
// stops a wall of hashtags from running the number up.
export const MAX_TAGS = 10;

export function countUnicodeCharacters(value: string): number {
  return Array.from(value).length;
}

export function limitUnicodeCharacters(value: string, maxLength: number): string {
  return Array.from(value).slice(0, maxLength).join("");
}

// What makes a text look like an application: the room formats, the place, the operation, the kind
// of property. Stems, so that every ending of a word counts; each one is counted once. They are
// looked for in the text whatever language the app is shown in (a Georgian screen with a Russian
// ad is usual here). The Georgian ones are a draft that wants a native speaker's eye.
const KEYWORDS = [
  "0+1",
  "1+1",
  "2+1",
  "3+1",
  "4+1",
  "5+1",
  "6+1",
  // Russian
  "студи",
  "батуми",
  "аренд",
  "сдам",
  "сним",
  "купл",
  "прода",
  // Ukrainian
  "студі",
  "батумі",
  "оренд",
  "здам",
  "здаю",
  "знім",
  // Georgian: prefixes go before the root, so these are looked for anywhere in a word
  "ბათუმ",
  "სტუდი",
  "ქირა",
  "ქირით",
  "ყიდ",
];

// English stems must begin a word: "rent" is also inside "different" and "current".
const WORD_START_KEYWORDS = ["studio", "batumi", "rent", "sale", "sell", "buy"];

function beginsAWord(text: string, stem: string): boolean {
  for (let at = text.indexOf(stem); at !== -1; at = text.indexOf(stem, at + 1)) {
    if (at === 0 || !/[\p{L}\p{N}]/u.test(text[at - 1])) {
      return true;
    }
  }
  return false;
}

export function countTags(value: string): number {
  const hashtags = value.match(/#[\p{L}\p{N}_]+/gu);
  let count = hashtags ? hashtags.length : 0;
  const lower = value.toLowerCase();
  for (const kw of KEYWORDS) {
    if (lower.includes(kw)) {
      count++;
    }
  }
  for (const kw of WORD_START_KEYWORDS) {
    if (beginsAWord(lower, kw)) {
      count++;
    }
  }
  return Math.min(count, MAX_TAGS);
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
