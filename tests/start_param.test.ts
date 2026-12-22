import test from "node:test";
import assert from "node:assert/strict";
import {
  PUBLISH_START_PARAM,
  effectiveStartParam,
  isAllowedStartParam,
} from "../src/startParam.ts";

// The same lists as in the backend test (tests/test_miniapp_analytics.py): the two sides must
// agree on what a link may carry, or a link one of them accepts breaks in the other.
test("publish and source tags are allowed", () => {
  for (const value of [
    "publish",
    "src_a",
    "src_realtors_chat",
    "src_batumi2026",
    `src_${"a".repeat(32)}`,
    `src_${"_".repeat(32)}`,
  ]) {
    assert.equal(isAllowedStartParam(value), true, value);
  }
});

test("anything else is refused", () => {
  for (const value of [
    "",
    "src_",
    `src_${"a".repeat(33)}`,
    "SRC_realtors",
    "src_Realtors",
    "src_real-tors",
    "src_real tors",
    "src_реал",
    "src_a\n",
    "publish\n",
    "xpublish",
    "publishx",
    "Publish",
    "other_param",
    "hacked_param",
    "ref_abc",
    "organic",
  ]) {
    assert.equal(isAllowedStartParam(value), false, JSON.stringify(value));
  }
  assert.equal(isAllowedStartParam(null), false);
  assert.equal(isAllowedStartParam(undefined), false);
  assert.equal(isAllowedStartParam(42), false);
});

test("a launch without a parameter counts as the bot's button", () => {
  assert.equal(effectiveStartParam(null), PUBLISH_START_PARAM);
  assert.equal(effectiveStartParam(undefined), PUBLISH_START_PARAM);
  assert.equal(effectiveStartParam("src_realtors"), "src_realtors");
  assert.equal(isAllowedStartParam(effectiveStartParam(null)), true);
});
