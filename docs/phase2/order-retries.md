# Checkout Retry Protection

Owner: Atef | 21 December 2026

## Behavior

Checkout generates a UUID v4 `Idempotency-Key` for one user and one normalized order form. It keeps that attempt in sessionStorage and an in-memory fallback. It reuses the key for an unchanged retry, including after a page reload if session storage is available. Changing user, delivery data, or cart creates a new attempt. A successful response clears the cart and the matching attempt.

The order API validates the session, form, and key. A unique SQL index on `(user_id, request_key)` prevents two concurrent requests from saving two orders. The order and all items are saved in one D1 batch.

- First valid request: 201 and a saved receipt.
- Same owner/key and same normalized data: 200 and the original saved receipt; no new items.
- Same owner/key with different data: 409; no extra write.
- Missing or invalid UUID v4 key: 400.
- Another owner may use the same key for their own new order.
- Failed batch rolls back both order and items; the same attempt may be retried.

The key is retry protection, not authentication. Every request still checks Clerk. Keys and normalized request data are not returned in order-history API responses. `request_payload` contains the same contact/address data already stored in the order and is used for exact comparison; it is not a password or a token.

## Files

- [Migration 0002](../../web/migrations/0002_order_retry_keys.sql)
- [Order API](../../web/src/app/api/orders/route.js)
- [Server retry rules](../../web/src/lib/order-retry.mjs)
- [Client attempt storage](../../web/src/lib/checkout-attempt.mjs)
- [Checkout page](../../web/src/app/checkout/page.js)
- [Route integration tests](../../web/tests/api-integration.test.mjs)
- [Attempt storage tests](../../web/tests/checkout-attempt.test.mjs)
- [Browser tests](../../web/e2e/guest.spec.mjs)

## Setup and limits

Apply migrations before serving the new order API: `npm run db:local` for local data, and `npm run db:remote` for production. Migration 0002 adds nullable fields to old orders and an owner/key unique index. Do not remove old migrations or reset a production database.

The same key is required for a retry. A new browser/tab with no stored attempt, cleared storage, or intentionally changed data may create a new order. This is not a business rule that forbids two separate identical purchases. The stored attempt retains the form data in this tab's session storage until success or tab closure. Blocked storage falls back to memory and cannot promise reload recovery.

API tests execute the real route source, real migrations, and real SQL in isolated SQLite, with mocked Clerk sessions and a D1-shaped adapter. They do not prove live Clerk/D1 transport behavior. Browser tests exercise the actual local guest UI without bypassing authentication. Live signed-in checks remain a separate requirement.
