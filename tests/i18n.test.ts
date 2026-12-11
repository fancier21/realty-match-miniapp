import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import en from "../src/i18n/catalog/en.ts";
import ka from "../src/i18n/catalog/ka.ts";
import ru from "../src/i18n/catalog/ru.ts";
import uk from "../src/i18n/catalog/uk.ts";
import {
  FALLBACK_LANGUAGE,
  LANGUAGES,
  LANGUAGE_BADGES,
  LANGUAGE_NAMES,
  isLanguage,
  languageToStore,
  matchLanguage,
  pickLanguage,
} from "../src/i18n/languages.ts";
import {
  createTranslator,
  interpolate,
  parseRich,
  splitLines,
  translateMessage,
} from "../src/i18n/translate.ts";

const CATALOGS = { en, ru, uk, ka } as const;

// --- Which language ---------------------------------------------------------------------

test("a language tag is matched by its primary subtag, in any case and with - or _", () => {
  assert.equal(matchLanguage("ru"), "ru");
  assert.equal(matchLanguage("ru-RU"), "ru");
  assert.equal(matchLanguage("en_US"), "en");
  assert.equal(matchLanguage("uk-UA"), "uk");
  assert.equal(matchLanguage("KA-ge"), "ka");
  assert.equal(matchLanguage("  ka  "), "ka");
});

test("a tag of a language the app lacks, or no tag, matches nothing", () => {
  for (const tag of ["de", "de-AT", "be", "ru2", "", "-", "xx-ru", null, undefined]) {
    assert.equal(matchLanguage(tag), null, String(tag));
  }
});

test("only the four languages of the app are languages", () => {
  assert.deepEqual([...LANGUAGES], ["ru", "en", "uk", "ka"]);
  for (const language of LANGUAGES) {
    assert.equal(isLanguage(language), true);
  }
  for (const value of ["de", "RU", "", null, undefined, 1, {}, ["ru"]]) {
    assert.equal(isLanguage(value), false, String(value));
  }
});

test("the person's own choice wins over Telegram and the device", () => {
  assert.equal(pickLanguage({ stored: "ka", telegram: "ru", device: ["en"] }), "ka");
});

test("without a choice, Telegram's language wins over the device's", () => {
  assert.equal(pickLanguage({ telegram: "uk", device: ["en", "ru"] }), "uk");
  assert.equal(pickLanguage({ telegram: "ru-RU", device: ["en"] }), "ru");
});

test("a stored value that is not a language is ignored", () => {
  assert.equal(pickLanguage({ stored: "klingon", telegram: "uk" }), "uk");
  assert.equal(pickLanguage({ stored: null, telegram: "uk" }), "uk");
  assert.equal(pickLanguage({ stored: 42, telegram: "uk" }), "uk");
});

test("without Telegram, the first language of the device the app has is taken", () => {
  assert.equal(pickLanguage({ device: ["de-DE", "uk-UA", "en"] }), "uk");
  assert.equal(pickLanguage({ telegram: "de", device: ["fr", "ka-GE"] }), "ka");
});

test("when nothing is known or supported, English is shown", () => {
  assert.equal(FALLBACK_LANGUAGE, "en");
  assert.equal(pickLanguage({}), "en");
  assert.equal(pickLanguage({ telegram: "de", device: ["fr", "pl"] }), "en");
  assert.equal(pickLanguage({ telegram: null, device: [] }), "en");
});

test("only a language that differs from the automatic one is stored", () => {
  assert.equal(languageToStore("ru", "ru"), null);
  assert.equal(languageToStore("en", "ru"), "en");
  assert.equal(languageToStore("ka", "en"), "ka");
});

test("every language has a name and a short mark for the switcher", () => {
  for (const language of LANGUAGES) {
    assert.ok(LANGUAGE_NAMES[language].length > 0);
    assert.match(LANGUAGE_BADGES[language], /^[A-Z]{2}$/);
  }
  assert.equal(new Set(LANGUAGES.map((language) => LANGUAGE_BADGES[language])).size, LANGUAGES.length);
});

// --- The catalogs -----------------------------------------------------------------------

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test("every catalog has exactly the keys of English", () => {
  const keys = Object.keys(en).sort();
  assert.ok(keys.length > 100);
  for (const [language, messages] of Object.entries(CATALOGS)) {
    assert.deepEqual(Object.keys(messages).sort(), keys, language);
  }
});

test("a text is the same text in every language: the same {placeholders}, the same lines", () => {
  for (const [language, messages] of Object.entries(CATALOGS)) {
    for (const [key, text] of Object.entries(messages)) {
      const original = en[key as keyof typeof en];
      assert.deepEqual(placeholders(text), placeholders(original), `${language}: ${key}`);
      assert.equal(splitLines(text).length, splitLines(original).length, `${language}: ${key} lines`);
    }
  }
});

test("no text is empty, and every bold mark has its pair", () => {
  for (const [language, messages] of Object.entries(CATALOGS)) {
    for (const [key, text] of Object.entries(messages)) {
      assert.ok(text.trim().length > 0, `${language}: ${key} is empty`);
      assert.equal(text.split("**").length % 2, 1, `${language}: ${key} has an unpaired **`);
    }
  }
});

test("the languages are really translated, not copies of English", () => {
  for (const language of ["ru", "uk", "ka"] as const) {
    const copies = Object.keys(en).filter(
      (key) => CATALOGS[language][key as keyof typeof en] === en[key as keyof typeof en],
    );
    // A few texts are the same word everywhere ("REALTY MATCH" would be, a dash too).
    assert.ok(copies.length <= 3, `${language} keeps English for ${copies.join(", ")}`);
  }
});

test("the scripts are the right ones", () => {
  const cyrillic = /[Ѐ-ӿ]/;
  const georgian = /[Ⴀ-ჿ]/;
  assert.match(ru["common.close"], cyrillic);
  assert.match(uk["common.close"], cyrillic);
  assert.match(ka["common.close"], georgian);
  assert.doesNotMatch(en["common.close"], /[^\u0000-\u007F]/);
  // A language of one script must not hold the words of another by mistake.
  for (const [key, text] of Object.entries(ka)) {
    assert.doesNotMatch(text, cyrillic, `ka: ${key}`);
  }
  for (const [key, text] of Object.entries(en)) {
    assert.doesNotMatch(text, cyrillic, `en: ${key}`);
    assert.doesNotMatch(text, georgian, `en: ${key}`);
  }
});

// --- Using the texts --------------------------------------------------------------------

test("{name} is replaced by the parameter; one that is not given is left as it is", () => {
  assert.equal(interpolate("Hello, {name}!", { name: "Ann" }), "Hello, Ann!");
  assert.equal(interpolate("{n} of {total}", { n: 2, total: 5 }), "2 of 5");
  assert.equal(interpolate("{n} of {total}", { n: 2 }), "2 of {total}");
  assert.equal(interpolate("No params {x}"), "No params {x}");
  assert.equal(interpolate("{a}{a}", { a: 0 }), "00");
});

test("a parameter is inserted as text: $ and {} in it mean nothing", () => {
  assert.equal(interpolate("Request: {request}", { request: "$& {name} $1" }), "Request: $& {name} $1");
  assert.equal(interpolate("{x}", { x: "{y}", y: "no" }), "{y}");
});

test("a parameter named like something of Object.prototype is not found there", () => {
  assert.equal(interpolate("{toString} {constructor}", {}), "{toString} {constructor}");
});

test("a translator takes a text from its language, else from English, else shows the key", () => {
  const messages = { "common.close": "Закрыть" } as unknown as typeof en;
  const t = createTranslator(messages, en);

  assert.equal(t("common.close"), "Закрыть");
  assert.equal(t("common.retry"), en["common.retry"]);

  const empty = createTranslator({} as typeof en, {} as typeof en);
  assert.equal(empty("common.close"), "common.close");
});

test("a message kept in the state is translated when it is drawn, in the language of the moment", () => {
  const message = { key: "error.rateLimitedSeconds", params: { n: 12 } } as const;

  assert.equal(translateMessage(createTranslator(ru, en), message), "Слишком много попыток. Повторите через 12 с.");
  assert.match(translateMessage(createTranslator(en, en), message), /12/);
  assert.match(translateMessage(createTranslator(uk, en), message), /12/);
  assert.match(translateMessage(createTranslator(ka, en), message), /12/);
});

test("lines are cut at the line breaks of a text", () => {
  assert.deepEqual(splitLines("one\ntwo"), ["one", "two"]);
  assert.deepEqual(splitLines("one"), ["one"]);
  assert.deepEqual(splitLines(ru["direction.title"]), ["Найдите свою", "недвижимость"]);
});

test("**bold** parts are cut out of a text", () => {
  assert.deepEqual(parseRich("plain"), [{ text: "plain", bold: false }]);
  assert.deepEqual(parseRich("a **b** c"), [
    { text: "a ", bold: false },
    { text: "b", bold: true },
    { text: " c", bold: false },
  ]);
  assert.deepEqual(parseRich("**all**"), [{ text: "all", bold: true }]);
  assert.deepEqual(parseRich("**a** and **b**"), [
    { text: "a", bold: true },
    { text: " and ", bold: false },
    { text: "b", bold: true },
  ]);
});

test("a stray ** is left as it was written", () => {
  assert.deepEqual(parseRich("a ** b"), [{ text: "a ** b", bold: false }]);
  assert.deepEqual(parseRich("**a** b **c"), [{ text: "**a** b **c", bold: false }]);
});

// --- The code and the catalogs agree ----------------------------------------------------

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === "catalog" ? [] : sourceFiles(path);
    }
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

const KEY_SHAPE = /["`]((?:common|a11y|header|nav|crash|direction|form|subscription|success|errorScreen|account|status|card|matches|match|confirm|error|validation|flow)\.[A-Za-z][\w.]*)["`]/g;

function keysUsedBySource(): Set<string> {
  const used = new Set<string>();
  for (const file of sourceFiles(new URL("../src", import.meta.url).pathname)) {
    const code = readFileSync(file, "utf8");
    for (const match of code.matchAll(KEY_SHAPE)) {
      used.add(match[1]);
    }
  }
  return used;
}

test("every key the code asks for is in the catalogs", () => {
  const known = new Set(Object.keys(en));
  const missing = [...keysUsedBySource()].filter((key) => !known.has(key));
  assert.deepEqual(missing, []);
});

test("every text of the catalogs is used by the code", () => {
  const used = keysUsedBySource();
  const dead = Object.keys(en).filter((key) => !used.has(key));
  assert.deepEqual(dead, []);
});
