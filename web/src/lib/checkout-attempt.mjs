const STORAGE_KEY = "olive-table-checkout-attempt";

// Session storage preserves the same attempt across a reload after a lost reply.
// Storage can be blocked; the in-memory fallback still protects immediate retries.
export function getCheckoutAttempt(storage, userId, body, previous = null) {
  const payload = JSON.stringify(body);
  let saved = previous;
  try {
    saved = JSON.parse(storage?.getItem(STORAGE_KEY) || "null") || previous;
  } catch { /* Keep the current in-memory attempt. */ }
  const attempt = saved?.userId === userId && saved.payload === payload &&
    typeof saved.key === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(saved.key)
    ? saved
    : { userId, payload, key: crypto.randomUUID() };
  try { storage?.setItem(STORAGE_KEY, JSON.stringify(attempt)); } catch { /* Optional storage. */ }
  return attempt;
}

export function clearCheckoutAttempt(storage, key) {
  try {
    const saved = JSON.parse(storage?.getItem(STORAGE_KEY) || "null");
    if (saved?.key === key) storage.removeItem(STORAGE_KEY);
  } catch { /* A successful order must not fail because storage is blocked. */ }
}
