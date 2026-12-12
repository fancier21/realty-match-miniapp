import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_TEXT_LENGTH,
  MIN_TEXT_LENGTH,
  countTags,
  countUnicodeCharacters,
  getValidationError,
  limitUnicodeCharacters,
} from "../src/features/publish/validation.ts";
import { tm } from "./i18n_helpers.ts";

// The error as the person reads it (in Russian); null when the text is fine.
const validationError = (text: string) => {
  const error = getValidationError(text);
  return error === null ? null : tm(error);
};

test("characters are counted as code points, not UTF-16 units", () => {
  assert.equal(countUnicodeCharacters("abc"), 3);
  assert.equal(countUnicodeCharacters("😀"), 1);
  assert.equal(countUnicodeCharacters("😀😀a"), 3);
  assert.equal(countUnicodeCharacters(""), 0);
});

test("limitUnicodeCharacters never cuts a character in half", () => {
  assert.equal(limitUnicodeCharacters("abcdef", 3), "abc");
  assert.equal(limitUnicodeCharacters("😀😀😀", 2), "😀😀");
  assert.equal(limitUnicodeCharacters("abc", 10), "abc");
  assert.equal(limitUnicodeCharacters("abc", 0), "");
});

test("countTags counts hashtags and known keywords, case-insensitively", () => {
  assert.equal(countTags(""), 0);
  assert.equal(countTags("#Батуми #аренда_2024"), 2 + 2); // two hashtags + "батуми" + "аренда"
  assert.equal(countTags("СНИМУ Студия у МОРЕ"), 2); // "сним", "студи" (the sea is not a keyword)
  assert.equal(countTags("сниму сниму сниму"), 1); // a keyword counts once, however often it is repeated
  assert.equal(countTags("Сниму студию у моря"), 2); // keywords are word stems: "студию" counts through "студи"
  assert.equal(countTags("Куплю 4+1 и 6+1"), 3); // "купл", "4+1", "6+1"
});

test("countTags is capped at 10", () => {
  const manyHashtags = Array.from({ length: 15 }, (_, i) => `#tag${i}`).join(" ");
  assert.equal(countTags(manyHashtags), 10);
  assert.equal(countTags("#tag0 #tag1 #tag2"), 3); // under the cap the number is exact
});

test("countTags knows Ukrainian words", () => {
  assert.equal(countTags("Зніму студію в Батумі, оренда до 500$"), 4); // "знім", "студі", "батумі", "оренд"
  assert.equal(countTags("Здаю квартиру 2+1, здам надовго"), 3); // "здаю", "2+1", "здам"
});

test("countTags knows English words, and only at the start of a word", () => {
  assert.equal(countTags("Looking to rent a studio in Batumi, or buy"), 4); // "rent", "studio", "batumi", "buy"
  assert.equal(countTags("RENTAL rent rented"), 1); // one stem, counted once
  assert.equal(countTags("For sale: a seller's flat"), 2); // "sale", "sell"
  assert.equal(countTags("something different, a current parent"), 0); // "rent" inside a word is not "rent"
  assert.equal(countTags("#rent"), 2); // the hashtag and the word, as "#аренда" is both in Russian
});

test("countTags knows Georgian words, whatever prefix they carry", () => {
  assert.equal(countTags("ვქირაობ სტუდიოს ბათუმში"), 3); // "ქირა", "სტუდი", "ბათუმ"
  assert.equal(countTags("ბინა ქირით"), 1); // "ქირით"
  assert.equal(countTags("გასაყიდი და ვყიდი, ვიყიდი"), 1); // the root of buying and selling, counted once
  assert.equal(countTags("გაქირავება"), 1); // a prefix before the root
});

test("countTags looks for the words of every language, not of the one the app is shown in", () => {
  assert.equal(countTags("Сдам rent студия"), 3); // Russian and English in one text
  assert.equal(countTags("Сниму студию в Батуми и ბათუმი"), 4); // Russian ("сним", "студи", "батуми") and Georgian
  // The Ukrainian and Russian spellings do not match each other's words.
  assert.equal(countTags("Батумі"), 1);
  assert.equal(countTags("Батуми"), 1);
});

test("an empty or blank text asks to describe the application", () => {
  assert.equal(validationError(""), "Пожалуйста, опишите вашу заявку.");
  assert.equal(validationError("   \n\t "), "Пожалуйста, опишите вашу заявку.");
});

test("a text shorter than the minimum (after trimming) asks for more detail", () => {
  const tooShort = "a".repeat(MIN_TEXT_LENGTH - 1);
  assert.equal(validationError(tooShort), "Опишите заявку подробнее (минимум 10 символов).");
  assert.equal(validationError(`   ${tooShort}   `), "Опишите заявку подробнее (минимум 10 символов).");
  assert.equal(validationError("😀".repeat(MIN_TEXT_LENGTH - 1)), "Опишите заявку подробнее (минимум 10 символов).");
});

test("the minimum is inclusive and counts characters, not UTF-16 units", () => {
  assert.equal(validationError("a".repeat(MIN_TEXT_LENGTH)), null);
  assert.equal(validationError("😀".repeat(MIN_TEXT_LENGTH)), null);
});

test("the maximum is inclusive and is measured on the text as typed (not trimmed)", () => {
  assert.equal(validationError("a".repeat(MAX_TEXT_LENGTH)), null);
  assert.equal(
    validationError("a".repeat(MAX_TEXT_LENGTH + 1)),
    `Заявка не должна быть длиннее ${MAX_TEXT_LENGTH} символов.`,
  );
  assert.equal(
    validationError(`${"a".repeat(MAX_TEXT_LENGTH)} `),
    `Заявка не должна быть длиннее ${MAX_TEXT_LENGTH} символов.`,
  );
});

test("the limits are the ones the form advertises", () => {
  assert.equal(MIN_TEXT_LENGTH, 10);
  assert.equal(MAX_TEXT_LENGTH, 4000);
});
