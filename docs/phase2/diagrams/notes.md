# Olive Table - Diagram Notes

Updated: 21 December 2026. Short English notes for the discussion.

## 01. Use Case

User is the shared actor role. Guest and Customer specialize User, so both inherit browsing, search, category filter, contact, and cart actions. Guest can sign up or sign in. Customer is the signed-in role and can view their account, sign out, place orders, and read their own orders. Clerk supports the four account actions. Booking APIs exist, but their screens are planned. Creating, viewing, and cancelling bookings are separate use cases. Amber use cases show planned menu features. Actor associations stay solid, including associations with planned use cases.

Say: "This diagram shows who can use each feature. Protected actions need a signed-in customer."

## 02. Class

Customer, Dish, Cart, CartItem, Order, OrderItem, and Booking are the main data concepts. One order has one or more items by API validation. An order item stores the dish name and price at purchase time. Favorites and comparison are planned browser features.

This is a conceptual UML model. The app uses JavaScript functions, React state, objects, and SQL. Method names describe behavior; they need not match source-code function names.

Say: "The cart uses current menu data. An order keeps its own name and price snapshot."

## 03. Checkout Sequence

The customer submits delivery details and item IDs with quantities. The server checks the Clerk session, validates input, and reads trusted menu prices. D1 saves the order and its items in one batch. After success, the browser clears the cart and shows the customer's orders.

The sequence includes 401, 400, and storage failure paths. Each protected request checks the session. The server uses an owner-scoped retry key and unique SQL index. A matching replay returns 200 with the saved receipt; changed content with the same key returns 409. A concurrent batch failure checks for the saved winner before returning an error. The browser retains the attempt in session storage until success.

Say: "The server calculates the total and saves the whole order together."

## 04. Booking Sequence

The planned screen calls the current API. The API checks identity, contact data, a future Cairo date and time, and 1 to 20 guests. A new request starts as pending. Customers can list their own bookings and cancel only their own future pending or confirmed booking.

The cancel update checks the owner, date, and status in SQL. No matching change returns 404. Each protected request requires authentication. This is a booking request system; there is no table capacity or automatic confirmation engine.

Say: "A booking starts as pending. A customer can cancel only an eligible booking they own."

## 05. Database ERD

D1 has three tables: orders, order_items, and bookings. order_items.order_id is a real foreign key to orders.id with cascade delete. Clerk user IDs are logical links, not local database foreign keys. Menu dishes come from a static file, not a D1 table.

The ERD lists migration fields and summarizes constraints. The migration is the full source for nullability and defaults. All columns are NOT NULL except bookings.notes and the migration 0002 retry fields orders.request_key and orders.request_payload. A unique owner/key index prevents duplicate saves for the same attempt. Status values are pending, confirmed, completed, and cancelled. No admin status-update API exists yet.

SQL allows an order with zero item rows; the API requires at least one. SQL checks positive quantity and guest counts; the API adds limits of 99 per item and 20 guests. Prices and totals use integer EGP.

Say: "D1 stores orders and bookings. Clerk stores accounts. The menu is a file."

## 06. System Architecture

The browser runs the interface and keeps the cart in localStorage. Cloudflare Workers runs the Next.js server through OpenNext. Protected server code uses Clerk and accesses D1 through its DB binding. The server reads menu prices from bundled menu data.

Main Actions checks and deployment succeeded in run 50734824775. The enhancement branch adds browser gating, automatic D1 migrations, and post-deploy checks. Confirm the independent Cloudflare Git integration does not publish outside the intended gate. A live URL does not prove that every signed-in flow has been tested online.

Say: "Workers runs server code, Clerk checks accounts, and D1 stores records."

## Sources

- [SRS draft](../srs.md): scope and FR numbers.
- [Initial database migration](../../../web/migrations/0001_initial_schema.sql) and [retry migration](../../../web/migrations/0002_order_retry_keys.sql): columns, constraints, and indexes.
- [App source](../../../web/src): pages, cart, menu, routes, and server helpers.
- [GitHub Actions](../../../.github/workflows/ci.yml): current checks.

Update the drawings when planned features change. No online payment, local password table, capacity engine, or admin panel is claimed.
