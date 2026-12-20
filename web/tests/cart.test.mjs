import test from "node:test";
import assert from "node:assert/strict";

import {
  addToCart,
  removeFromCart,
  updateQuantity,
  getCartTotal,
  getCartCount,
} from "../src/lib/cart.mjs";

const pizza = { id: 1, name: "Pizza", price: 150 };
const burger = { id: 2, name: "Burger", price: 100 };

test("Add a dish to the cart", () => {
  const cart = addToCart([], pizza);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 1);
});

test("Add the same dish twice", () => {
  const cart = addToCart(addToCart([], pizza), pizza);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);
});

test("Add different dishes", () => {
  const cart = addToCart(addToCart([], pizza), burger);
  assert.equal(cart.length, 2);
});

test("Increase item quantity", () => {
  const cart = updateQuantity(addToCart([], pizza), 1, 5);
  assert.equal(cart[0].quantity, 5);
});

test("Decrease item quantity", () => {
  let cart = addToCart(addToCart([], pizza), pizza);
  cart = updateQuantity(cart, 1, 1);
  assert.equal(cart[0].quantity, 1);
});

test("Remove a dish", () => {
  const cart = removeFromCart(addToCart([], pizza), 1);
  assert.equal(cart.length, 0);
});

test("Remove item when quantity reaches zero", () => {
  const cart = updateQuantity(addToCart([], pizza), 1, 0);
  assert.equal(cart.length, 0);
});

test("Calculate total price", () => {
  let cart = addToCart(addToCart([], pizza), pizza);
  cart = addToCart(cart, burger);
  assert.equal(getCartTotal(cart), 400);
});

test("Calculate total item count", () => {
  let cart = addToCart(addToCart([], pizza), pizza);
  cart = addToCart(cart, burger);
  assert.equal(getCartCount(cart), 3);
});

test("Calculate empty cart total and count", () => {
  assert.equal(getCartTotal([]), 0);
  assert.equal(getCartCount([]), 0);
});
