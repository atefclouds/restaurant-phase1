import test from "node:test";
import assert from "node:assert/strict";
import { apiHarness, request, orderData, bookingData } from "../testing/api-harness.mjs";

test("all private API operations reject anonymous users without writes", async t => {
  const { state, orders, bookings, cancel, sql } = await apiHarness(t);
  state.userId = null;
  for (const response of [await orders.POST(request(orderData())), await orders.GET(),
    await bookings.POST(request(bookingData())), await bookings.GET(),
    await cancel.PATCH(null, { params: Promise.resolve({ id: "missing" }) })]) {
    assert.equal(response.status, 401);
  }
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM orders").get().n, 0);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM bookings").get().n, 0);
});

test("malformed JSON, invalid orders, and invalid retry keys return 400", async t => {
  const { orders, sql } = await apiHarness(t);
  const malformed = new Request("https://test.invalid", { method: "POST", body: "{" });
  for (const req of [malformed, request({ ...orderData(), items: [] }), request(orderData(), null), request(orderData(), "bad")]) {
    assert.equal((await orders.POST(req)).status, 400);
  }
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM orders").get().n, 0);
});

test("order API saves trusted prices, session owner, and all line items", async t => {
  const { orders, sql } = await apiHarness(t);
  const data = orderData(); data.userId = "other-user"; data.totalAmount = 1; data.items[0].price = 1;
  const response = await orders.POST(request(data));
  assert.equal(response.status, 201);
  const receipt = await response.json();
  assert.equal(receipt.totalAmount, 420);
  const order = sql.prepare("SELECT * FROM orders WHERE id=?").get(receipt.orderId);
  assert.equal(order.user_id, "user-a");
  assert.equal(order.payment_method, "cash_on_delivery");
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM order_items").get().n, 2);
});

test("repeated checkout and lost-response retry return the original saved order", async t => {
  const { orders, sql } = await apiHarness(t);
  const key = crypto.randomUUID();
  const first = await orders.POST(request(orderData(), key));
  const original = await first.json();
  const retry = await orders.POST(request(orderData(), key.toUpperCase()));
  assert.equal(retry.status, 200);
  assert.equal((await retry.json()).orderId, original.orderId);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM orders").get().n, 1);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM order_items").get().n, 2);
});

test("concurrent equal requests create only one order", async t => {
  const { orders, sql } = await apiHarness(t);
  const key = crypto.randomUUID();
  const responses = await Promise.all([orders.POST(request(orderData(), key)), orders.POST(request(orderData(), key))]);
  assert.deepEqual(responses.map(r => r.status).sort(), [200, 201]);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM orders").get().n, 1);
  assert.equal(new Set(await Promise.all(responses.map(async r => (await r.json()).orderId))).size, 1);
});

test("a reused key with changed content returns 409 without another write", async t => {
  const { orders, sql } = await apiHarness(t);
  const key = crypto.randomUUID();
  await orders.POST(request(orderData(), key));
  const changed = orderData(); changed.items[0].quantity = 3;
  assert.equal((await orders.POST(request(changed, key))).status, 409);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM orders").get().n, 1);
});

test("retry keys are scoped by owner; history excludes private retry data and other users", async t => {
  const { orders, state } = await apiHarness(t);
  const key = crypto.randomUUID();
  const own = await (await orders.POST(request(orderData(), key))).json();
  state.userId = "user-b";
  const empty = await orders.GET();
  assert.equal(empty.headers.get("Cache-Control"), "private, no-store");
  assert.equal((await empty.json()).orders.length, 0);
  assert.equal((await orders.POST(request(orderData(), key))).status, 201);
  state.userId = "user-a";
  const list = (await (await orders.GET()).json()).orders;
  assert.equal(list.length, 1); assert.equal(list[0].id, own.orderId);
  assert.equal(list[0].items.length, 2);
  assert.equal("request_payload" in list[0], false); assert.equal("request_key" in list[0], false);
});

test("line-item failure rolls back order and retry key; retry can then succeed", async t => {
  const { orders, state, sql } = await apiHarness(t);
  const key = crypto.randomUUID(); state.failItems = true;
  const failed = await orders.POST(request(orderData(), key));
  assert.equal(failed.status, 500);
  assert.doesNotMatch(await failed.text(), /private detail/);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM orders").get().n, 0);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM order_items").get().n, 0);
  state.failItems = false;
  assert.equal((await orders.POST(request(orderData(), key))).status, 201);
});

test("booking create and list use session owner and preserve data", async t => {
  const { bookings, state, sql } = await apiHarness(t);
  const response = await bookings.POST(request({ ...bookingData(), userId: "user-b" }));
  assert.equal(response.status, 201);
  const id = (await response.json()).bookingId;
  assert.equal(sql.prepare("SELECT user_id FROM bookings WHERE id=?").get(id).user_id, "user-a");
  const own = await bookings.GET();
  assert.equal(own.headers.get("Cache-Control"), "private, no-store");
  assert.equal((await own.json()).bookings.length, 1);
  state.userId = "user-b";
  assert.equal((await (await bookings.GET()).json()).bookings.length, 0);
});

test("booking API rejects bad JSON, impossible/past dates, and out-of-range guests", async t => {
  const { bookings, sql } = await apiHarness(t);
  for (const data of [{ ...bookingData(), bookingDate: "2099-02-30" }, { ...bookingData(), bookingDate: "2000-01-01" },
    { ...bookingData(), guests: 21 }, { ...bookingData(), notes: "x".repeat(501) }]) {
    assert.equal((await bookings.POST(request(data))).status, 400);
  }
  assert.equal((await bookings.POST(new Request("https://test.invalid", { method: "POST", body: "{" }))).status, 400);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM bookings").get().n, 0);
});

test("only owner can cancel future pending/confirmed bookings; cancelled row stays", async t => {
  const { bookings, cancel, state, sql } = await apiHarness(t);
  const id = (await (await bookings.POST(request(bookingData()))).json()).bookingId;
  const context = { params: Promise.resolve({ id }) };
  state.userId = "user-b";
  assert.equal((await cancel.PATCH(null, context)).status, 404);
  assert.equal(sql.prepare("SELECT status FROM bookings WHERE id=?").get(id).status, "pending");
  state.userId = "user-a";
  assert.equal((await cancel.PATCH(null, context)).status, 200);
  assert.equal((await cancel.PATCH(null, context)).status, 404);
  assert.equal(sql.prepare("SELECT status FROM bookings WHERE id=?").get(id).status, "cancelled");
  for (const [status, date] of [["pending", "2000-01-01"], ["completed", "2099-01-15"], ["cancelled", "2099-01-15"]]) {
    sql.prepare("UPDATE bookings SET status=?,booking_date=? WHERE id=?").run(status, date, id);
    assert.equal((await cancel.PATCH(null, context)).status, 404);
  }
  sql.prepare("UPDATE bookings SET status='confirmed',booking_date='2099-01-15' WHERE id=?").run(id);
  assert.equal((await cancel.PATCH(null, context)).status, 200);
  assert.equal((await cancel.PATCH(null, { params: Promise.resolve({ id: "missing" }) })).status, 404);
});

test("database failures return generic 500 errors for all API operations", async t => {
  const { orders, bookings, cancel, state } = await apiHarness(t);
  state.failDB = true;
  for (const response of [await orders.POST(request(orderData())), await orders.GET(),
    await bookings.POST(request(bookingData())), await bookings.GET(),
    await cancel.PATCH(null, { params: Promise.resolve({ id: "missing" }) })]) {
    assert.equal(response.status, 500);
    assert.doesNotMatch(await response.text(), /private detail/);
  }
});
