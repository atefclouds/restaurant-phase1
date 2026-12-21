import test from "node:test";
import assert from "node:assert/strict";
import { getCheckoutAttempt, clearCheckoutAttempt } from "../src/lib/checkout-attempt.mjs";

function memory() {
  const data = new Map();
  return { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key) };
}

test("checkout reuses key after a lost reply or reload with same user and form", () => {
  const storage = memory();
  const first = getCheckoutAttempt(storage, "a", { items: [1] });
  assert.equal(getCheckoutAttempt(storage, "a", { items: [1] }).key, first.key);
  assert.notEqual(getCheckoutAttempt(storage, "b", { items: [1] }).key, first.key);
});

test("changing checkout content creates a new key; success clears only its attempt", () => {
  const storage = memory();
  const first = getCheckoutAttempt(storage, "a", { quantity: 1 });
  const changed = getCheckoutAttempt(storage, "a", { quantity: 2 });
  assert.notEqual(first.key, changed.key);
  clearCheckoutAttempt(storage, first.key);
  assert.equal(getCheckoutAttempt(storage, "a", { quantity: 2 }).key, changed.key);
  clearCheckoutAttempt(storage, changed.key);
  assert.notEqual(getCheckoutAttempt(storage, "a", { quantity: 2 }).key, changed.key);
});

test("blocked or corrupt session storage does not crash checkout or lose in-memory retry key", () => {
  const storage = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  const first = getCheckoutAttempt(storage, "a", {});
  assert.equal(getCheckoutAttempt(storage, "a", {}, first).key, first.key);
  assert.doesNotThrow(() => clearCheckoutAttempt(storage, first.key));
  const corrupt = { getItem: () => "{", setItem() {} };
  assert.ok(getCheckoutAttempt(corrupt, "a", {}).key);
});
