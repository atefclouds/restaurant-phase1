import test from "node:test";
import assert from "node:assert/strict";
import { createCartStore, CART_STORAGE_KEY } from "../src/lib/cart-store.mjs";
import { menuItems } from "../src/data/menu.mjs";
import { addToCart, getCartTotal, updateQuantity } from "../src/lib/cart.mjs";

function fixture(initial = null, blocked = false) {
  let saved = initial;
  const events = new EventTarget();
  const storage = {
    getItem() { if (blocked) throw new Error("Storage blocked"); return saved; },
    setItem(key, value) { assert.equal(key, CART_STORAGE_KEY); if (blocked) throw new Error("Storage full"); saved = value; },
  };
  return { storage, events, read: () => saved, replace(value) { saved = value; events.dispatchEvent(new Event("storage")); } };
}

test("Bad saved rows cannot crash the cart; valid rows keep current menu prices", () => {
  const env = fixture(JSON.stringify([null, {}, { id: 999, quantity: 2 },
    { id: 1, quantity: 2, name: "Old name", price: 1 },
    { id: 2, quantity: -1 }, { id: 3, quantity: 1.5 }]));
  const store = createCartStore(env);
  assert.deepEqual(store.getSnapshot(), [{ ...menuItems[0], quantity: 2 }]);
  assert.equal(getCartTotal(store.getSnapshot()), menuItems[0].price * 2);
});

for (const raw of ["{bad JSON", "null", "{}", "42", "[]"]) {
  test(`Saved data ${raw} safely starts empty`, () => {
    assert.deepEqual(createCartStore(fixture(raw)).getSnapshot(), []);
  });
}

test("Repeated snapshots keep the same reference and do not overwrite saved data", () => {
  const env = fixture(JSON.stringify([{ id: 1, quantity: 2 }]));
  const store = createCartStore(env);
  const first = store.getSnapshot();
  assert.strictEqual(first, store.getSnapshot());
  assert.equal(env.read(), JSON.stringify([{ id: 1, quantity: 2 }]));
  assert.deepEqual(store.getServerSnapshot(), []);
});

test("Cart survives a new store instance after adding, changing and removing", () => {
  const env = fixture();
  const store = createCartStore(env);
  store.update(cart => addToCart(cart, menuItems[0]));
  store.update(cart => updateQuantity(cart, 1, 3));
  const reload = createCartStore(env);
  assert.equal(reload.getSnapshot()[0].quantity, 3);
  reload.update(cart => updateQuantity(cart, 1, 0));
  assert.deepEqual(createCartStore(env).getSnapshot(), []);
});

test("Blocked storage keeps a working cart in memory", () => {
  const store = createCartStore(fixture(null, true));
  store.update(cart => addToCart(cart, menuItems[0]));
  assert.equal(store.getSnapshot()[0].quantity, 1);
  store.update(() => []);
  assert.deepEqual(store.getSnapshot(), []);
});

test("Subscribers see local changes and another tab clearing storage", () => {
  const env = fixture();
  const store = createCartStore(env);
  let notices = 0;
  const stop = store.subscribe(() => notices++);
  store.update(cart => addToCart(cart, menuItems[0]));
  assert.equal(notices, 1);
  env.replace(null);
  assert.equal(notices, 2);
  assert.deepEqual(store.getSnapshot(), []);
  stop();
  env.replace("[]");
  assert.equal(notices, 2);
});

test("Duplicate saved dishes merge without exceeding the quantity limit", () => {
  const store = createCartStore(fixture(JSON.stringify([{ id: 1, quantity: 60 }, { id: 1, quantity: 60 }])));
  assert.equal(store.getSnapshot().length, 1);
  assert.equal(store.getSnapshot()[0].quantity, 99);
});

for (const quantity of [1.5, NaN, Infinity, "2", null, undefined, 100]) {
  test(`Reject invalid quantity ${String(quantity)}`, () => {
    const cart = addToCart([], menuItems[0]);
    assert.deepEqual(updateQuantity(cart, 1, quantity), cart);
  });
}

test("Adding at the limit does not exceed 99 and does not change the input", () => {
  const cart = [{ ...menuItems[0], quantity: 99 }];
  assert.equal(addToCart(cart, menuItems[0])[0].quantity, 99);
  assert.equal(cart[0].quantity, 99);
});
