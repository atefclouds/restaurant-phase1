export function validateRequestKey(value) {
  if (typeof value !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) {
    throw new Error("A valid Idempotency-Key UUID is required");
  }
  return value.toLowerCase();
}

export function orderPayload(order) {
  return JSON.stringify({
    customerName: order.customerName,
    phone: order.phone,
    deliveryAddress: order.deliveryAddress,
    items: order.items.map(item => ({ id: item.dishId, quantity: item.quantity }))
      .sort((a, b) => a.id.localeCompare(b.id)),
  });
}

export async function findOrderAttempt(db, userId, key) {
  return db.prepare(`
    SELECT id, total_amount, status, request_payload
    FROM orders WHERE user_id = ? AND request_key = ?
  `).bind(userId, key).first();
}

export function orderReceipt(order) {
  return {
    message: "Order placed successfully",
    orderId: order.id,
    totalAmount: order.total_amount,
    status: order.status,
  };
}
