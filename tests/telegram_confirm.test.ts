import test from "node:test";
import assert from "node:assert/strict";
import { confirmAction, type TelegramWebApp } from "../src/telegram.ts";

function webAppWith(showConfirm?: TelegramWebApp["showConfirm"]): TelegramWebApp {
  return { initData: "", initDataUnsafe: {}, ready() {}, showConfirm };
}

/** Runs `body` with a fake `window.confirm`, then removes it again. */
function withWindowConfirm(answer: boolean, body: (asked: string[]) => void) {
  const asked: string[] = [];
  const holder = globalThis as unknown as { window?: unknown };
  holder.window = {
    confirm(message: string) {
      asked.push(message);
      return answer;
    },
  };
  try {
    body(asked);
  } finally {
    delete holder.window;
  }
}

test("Telegram's dialog is used when it exists, and the action runs only on yes", () => {
  for (const answer of [true, false]) {
    const shown: string[] = [];
    let runs = 0;
    const webApp = webAppWith((message, callback) => {
      shown.push(message);
      callback?.(answer);
    });
    confirmAction(webApp, "Снять с поиска?", () => {
      runs += 1;
    });
    assert.deepEqual(shown, ["Снять с поиска?"]);
    assert.equal(runs, answer ? 1 : 0);
  }
});

test("Telegram's dialog wins over the browser's", () => {
  withWindowConfirm(true, (asked) => {
    let runs = 0;
    const webApp = webAppWith((_message, callback) => callback?.(false));
    confirmAction(webApp, "Вопрос", () => {
      runs += 1;
    });
    assert.equal(runs, 0);
    assert.deepEqual(asked, []);
  });
});

test("the browser's dialog is the fallback outside Telegram and in a client without showConfirm", () => {
  for (const webApp of [null, webAppWith(undefined)]) {
    withWindowConfirm(true, (asked) => {
      let runs = 0;
      confirmAction(webApp, "Вопрос", () => {
        runs += 1;
      });
      assert.deepEqual(asked, ["Вопрос"]);
      assert.equal(runs, 1);
    });
    withWindowConfirm(false, (asked) => {
      let runs = 0;
      confirmAction(webApp, "Вопрос", () => {
        runs += 1;
      });
      assert.deepEqual(asked, ["Вопрос"]);
      assert.equal(runs, 0);
    });
  }
});

test("nothing happens when there is no way to ask", () => {
  let runs = 0;
  confirmAction(null, "Вопрос", () => {
    runs += 1;
  });
  assert.equal(runs, 0);
});
