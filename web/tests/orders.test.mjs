import test from "node:test";
import assert from "node:assert/strict";
import { validateOrder } from "../src/lib/orders.mjs";

function validOrder() {
  return {
    customerName: "Ahmed Ali",
    phone: "01012345678",
    deliveryAddress: "Giza, Egypt",
    items: [
      { id: 1, quantity: 2 },
      { id: 2, quantity: 1 },
    ],
  };
}

test("Accept a valid order", () => {
  const order = validateOrder(validOrder());

  assert.equal(order.customerName, "Ahmed Ali");
  assert.equal(order.items.length, 2);
  assert.equal(order.totalAmount, 420);
});

test("Calculate prices using server menu", () => {
  const data = validOrder();

  data.items[0].price = 1;
  data.totalAmount = 1;

  const order = validateOrder(data);

  assert.equal(order.items[0].unitPrice, 150);
  assert.equal(order.totalAmount, 420);
});

test("Reject empty cart", () => {
  const data = validOrder();
  data.items = [];

  assert.throws(
    () => validateOrder(data),
    /Invalid cart items/
  );
});

test("Reject unknown dish", () => {
  const data = validOrder();
  data.items = [{ id: 999, quantity: 1 }];

  assert.throws(
    () => validateOrder(data),
    /Dish not found/
  );
});

test("Reject duplicate dishes", () => {
  const data = validOrder();

  data.items = [
    { id: 1, quantity: 2 },
    { id: 1, quantity: 3 },
  ];

  assert.throws(
    () => validateOrder(data),
    /Duplicate dish/
  );
});

for (const quantity of [0, -1, 1.5, 100, "2", null]) {
  test(`Reject invalid order quantity: ${quantity}`, () => {
    const data = validOrder();
    data.items = [{ id: 1, quantity }];

    assert.throws(
      () => validateOrder(data),
      /Invalid quantity/
    );
  });
}

test("Accept maximum allowed quantity", () => {
  const data = validOrder();
  data.items = [{ id: 1, quantity: 99 }];

  const order = validateOrder(data);

  assert.equal(order.totalAmount, 14850);
});

test("Reject invalid customer name", () => {
  const data = validOrder();
  data.customerName = "";

  assert.throws(
    () => validateOrder(data),
    /Invalid customer name/
  );
});

test("Reject invalid phone number", () => {
  const data = validOrder();
  data.phone = "abc";

  assert.throws(
    () => validateOrder(data),
    /Invalid phone number/
  );
});

test("Reject invalid delivery address", () => {
  const data = validOrder();
  data.deliveryAddress = "";

  assert.throws(
    () => validateOrder(data),
    /Invalid delivery address/
  );
});

test("Reject missing order data", () => {
  assert.throws(
    () => validateOrder(null),
    /Invalid order data/
  );
});

test("Reject invalid item object", () => {
  const data = validOrder();
  data.items = [null];

  assert.throws(
    () => validateOrder(data),
    /Invalid item/
  );
});