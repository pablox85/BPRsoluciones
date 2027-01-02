import { test } from "node:test";
import assert from "node:assert/strict";
import { maskReplayInput } from "../src/lib/analytics/replay-privacy.ts";

const input = (type, marked = false) => ({
  matches: selector => selector === 'input[type="number"][data-ev-replay-number="true"]' && type === "number" && marked,
});

test("only marked calculator numbers stay visible", () => {
  for (const value of ["20.3", "79", "31", "0", ""]) {
    assert.equal(maskReplayInput(value, input("number", true)), value);
    assert.equal(maskReplayInput(value, input("number")), "*".repeat(value.length));
  }
});
test("every other value remains masked, including passwords and unexpected values", () => {
  for (const [value, element] of [
    ["123456", input("password", true)],
    ["pablo@example.com", input("email")],
    ["nombre", input("text")],
    ["abc", input("number", true)],
    ["123", undefined],
  ]) {
    assert.equal(maskReplayInput(value, element), "*".repeat(value.length));
  }
});
