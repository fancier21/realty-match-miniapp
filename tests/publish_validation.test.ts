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

test("countTags is capped at 100", () => {
  const manyHashtags = Array.from({ length: 150 }, (_, i) => `#tag${i}`).join(" ");
  assert.equal(countTags(manyHashtags), 100);
});

test("an empty or blank text asks to describe the application", () => {
  assert.equal(getValidationError(""), "Пожалуйста, опишите вашу заявку.");
  assert.equal(getValidationError("   \n\t "), "Пожалуйста, опишите вашу заявку.");
});

test("a text shorter than the minimum (after trimming) asks for more detail", () => {
  const tooShort = "a".repeat(MIN_TEXT_LENGTH - 1);
  assert.equal(getValidationError(tooShort), "Опишите заявку подробнее (минимум 10 символов).");
  assert.equal(getValidationError(`   ${tooShort}   `), "Опишите заявку подробнее (минимум 10 символов).");
  assert.equal(getValidationError("😀".repeat(MIN_TEXT_LENGTH - 1)), "Опишите заявку подробнее (минимум 10 символов).");
});

test("the minimum is inclusive and counts characters, not UTF-16 units", () => {
  assert.equal(getValidationError("a".repeat(MIN_TEXT_LENGTH)), null);
  assert.equal(getValidationError("😀".repeat(MIN_TEXT_LENGTH)), null);
});

test("the maximum is inclusive and is measured on the text as typed (not trimmed)", () => {
  assert.equal(getValidationError("a".repeat(MAX_TEXT_LENGTH)), null);
  assert.equal(
    getValidationError("a".repeat(MAX_TEXT_LENGTH + 1)),
    `Заявка не должна быть длиннее ${MAX_TEXT_LENGTH} символов.`,
  );
  assert.equal(
    getValidationError(`${"a".repeat(MAX_TEXT_LENGTH)} `),
    `Заявка не должна быть длиннее ${MAX_TEXT_LENGTH} символов.`,
  );
});

test("the limits are the ones the form advertises", () => {
  assert.equal(MIN_TEXT_LENGTH, 10);
  assert.equal(MAX_TEXT_LENGTH, 4000);
});
