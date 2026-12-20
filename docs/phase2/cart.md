# Cart rules and checks

## User behavior

- Add a menu dish. Adding it again increases its quantity.
- Use the cart page to change quantity or remove a dish.
- Zero or a negative whole number removes a line.
- Valid positive quantities are whole numbers from 1 to 99.
- Invalid values leave the current quantity unchanged. The plus button is disabled at 99.
- Total is the sum of current menu prices times valid quantities; currency is EGP.

## Saved data

The cart is stored under `olive-table-cart` in browser localStorage.
It belongs to this browser, not to a signed-in account or another device.
On load, invalid JSON, non-arrays, unknown dish IDs and invalid rows are ignored.
Duplicate dish IDs are merged with a maximum quantity of 99.
Names and prices are loaded from menu data, not trusted from saved rows.
Blocked or full storage falls back to an in-memory cart for the current tab.
Cross-tab storage events update active subscribers when storage works.

## Source files

- `web/src/lib/cart.mjs`: quantity, total and count helpers.
- `web/src/lib/cart-store.mjs`: safe storage and change subscriptions.
- `web/src/components/CartProvider.jsx`: React context and store subscription.
- `web/src/app/cart/page.js`: cart view and buttons.

`useSyncExternalStore` keeps a stable server snapshot for hydration and subscribes
to the browser store without setting React state synchronously in an effect.

## Automated checks

Run `npm.cmd test` inside `web`.
The tests cover normal cart actions, quantity limits, bad saved data,
current menu prices, duplicate rows, reload through a new store,
blocked storage and subscriber cleanup. They also keep the existing search tests.

These store tests use a storage test double. They do not prove that every browser
interaction has been tested manually.

## Browser acceptance checks

- [ ] Add two pizzas and one burger; check count and total.
- [ ] Open `/cart` and change quantities.
- [ ] Refresh; dishes and quantities remain.
- [ ] Remove each line; the empty-cart message appears.
- [ ] Add a dish in another tab; confirm the first tab updates.
- [ ] Reach 99 for one dish; the plus button is disabled.
- [ ] Check the cart and menu at a narrow viewport with the keyboard.

## Scope

This is a browser cart, not an order or payment record.
The future checkout server must validate dish IDs and quantities and calculate
prices on the server again before saving an order.
