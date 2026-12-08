import test from "node:test";
import assert from "node:assert/strict";
import {
  KEYBOARD_MIN_PX,
  TIGHT_AREA_PX,
  getVisibleArea,
  isKeyboardOpen,
  isTightArea,
  type ViewportReading,
} from "../src/features/publish/keyboard.ts";

const closed: ViewportReading = {
  layoutHeight: 700,
  layoutWidth: 390,
  visual: { height: 700, offsetTop: 0, scale: 1 },
  telegramHeight: 700,
};

test("with nothing on screen the whole layout viewport is visible", () => {
  assert.deepEqual(getVisibleArea(closed), { top: 0, height: 700 });
  assert.deepEqual(getVisibleArea({ layoutHeight: 700, layoutWidth: 390 }), { top: 0, height: 700 });
});

test("Android: the keyboard shrinks the layout viewport, and the visual one with it", () => {
  const area = getVisibleArea({
    layoutHeight: 400,
    layoutWidth: 390,
    visual: { height: 400, offsetTop: 0, scale: 1 },
    telegramHeight: 400,
  });
  assert.deepEqual(area, { top: 0, height: 400 });
  assert.equal(isKeyboardOpen(700, area), true);
});

test("iOS: the keyboard covers the page, only the visual viewport gets shorter", () => {
  const area = getVisibleArea({ ...closed, visual: { height: 400, offsetTop: 0, scale: 1 } });
  assert.deepEqual(area, { top: 0, height: 400 });
  assert.equal(isKeyboardOpen(700, area), true);
});

test("iOS: the visual viewport scrolled down in the page, the area moves with it", () => {
  const area = getVisibleArea({ ...closed, visual: { height: 400, offsetTop: 80, scale: 1 }, telegramHeight: undefined });
  assert.deepEqual(area, { top: 80, height: 400 });
  // being scrolled is not being shorter
  assert.equal(isKeyboardOpen(400, area), false);
});

test("only Telegram knows: the page is not resized but Telegram reports a shorter height", () => {
  const area = getVisibleArea({ ...closed, telegramHeight: 420 });
  assert.deepEqual(area, { top: 0, height: 420 });
  assert.equal(isKeyboardOpen(700, area), true);
});

test("the signals agree or one is stale: the shortest bottom wins, a taller report is ignored", () => {
  assert.equal(getVisibleArea({ ...closed, visual: { height: 400, offsetTop: 0, scale: 1 }, telegramHeight: 700 }).height, 400);
  assert.equal(getVisibleArea({ ...closed, visual: { height: 700, offsetTop: 0, scale: 1 }, telegramHeight: 5000 }).height, 700);
  assert.equal(getVisibleArea({ ...closed, layoutHeight: 700, visual: { height: 900, offsetTop: 0, scale: 1 } }).height, 700);
});

test("a missing or useless Telegram height changes nothing", () => {
  assert.equal(getVisibleArea({ ...closed, telegramHeight: undefined }).height, 700);
  assert.equal(getVisibleArea({ ...closed, telegramHeight: 0 }).height, 700);
});

test("an area that cannot be seen at all has no height, never a negative one", () => {
  assert.equal(getVisibleArea({ ...closed, visual: { height: 50, offsetTop: 900, scale: 1 } }).height, 0);
});

test("a browser toolbar is not a keyboard, the smallest keyboard is", () => {
  const small = { top: 0, height: 700 - (KEYBOARD_MIN_PX - 1) };
  assert.equal(isKeyboardOpen(700, small), false);
  assert.equal(isKeyboardOpen(700, { top: 0, height: 700 - KEYBOARD_MIN_PX }), true);
  assert.equal(isKeyboardOpen(700, { top: 0, height: 700 }), false);
});

test("a pinch-zoom makes the visual viewport shorter, and that is not a keyboard", () => {
  assert.equal(isKeyboardOpen(700, { top: 0, height: 350 }, 2), false);
  assert.equal(isKeyboardOpen(700, { top: 0, height: 350 }, 1), true);
  assert.equal(isKeyboardOpen(700, { top: 0, height: 350 }, 1.005), true);
});

test("a tight area is one where the header cannot stay", () => {
  assert.equal(isTightArea(TIGHT_AREA_PX - 1), true);
  assert.equal(isTightArea(TIGHT_AREA_PX), false);
  assert.equal(isTightArea(400), false);
});
