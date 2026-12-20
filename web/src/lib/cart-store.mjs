import { menuItems } from "../data/menu.mjs";
import { MAX_CART_QUANTITY } from "./cart.mjs";

export const CART_STORAGE_KEY = "olive-table-cart";
const EMPTY_CART = Object.freeze([]);

function readCart(raw) {
  try {
    const rows = JSON.parse(raw);
    if (!Array.isArray(rows)) return [];
    const items = new Map();
    for (const row of rows) {
      if (!row || !Number.isSafeInteger(row.quantity) ||
          row.quantity < 1 || row.quantity > MAX_CART_QUANTITY) continue;
      const dish = menuItems.find(item => item.id === row.id);
      if (!dish) continue;
      const quantity = Math.min(MAX_CART_QUANTITY,
        (items.get(dish.id)?.quantity ?? 0) + row.quantity);
      items.set(dish.id, { ...dish, quantity });
    }
    return [...items.values()];
  } catch {
    return [];
  }
}

// Inject storage/events in tests. Browser APIs are resolved only on the client.
export function createCartStore(options = {}) {
  let cart = EMPTY_CART;
  let lastRaw;
  let memoryOnly = false;
  const listeners = new Set();
  const storage = () => options.storage ?? window.localStorage;
  const events = () => options.events ?? window;

  function getSnapshot() {
    if (typeof window === "undefined" && !options.storage) return EMPTY_CART;
    if (memoryOnly) return cart;
    try {
      const raw = storage().getItem(CART_STORAGE_KEY);
      if (raw !== lastRaw) {
        cart = readCart(raw);
        lastRaw = raw;
      }
    } catch {
      memoryOnly = true;
    }
    return cart;
  }

  function notify() {
    for (const listener of listeners) listener();
  }

  function onStorage(event) {
    if (event.key == null || event.key === CART_STORAGE_KEY) {
      if (event.storageArea && event.storageArea !== storage()) return;
      getSnapshot();
      notify();
    }
  }

  return {
    getSnapshot,
    getServerSnapshot: () => EMPTY_CART,
    subscribe(listener) {
      if (listeners.size === 0) events().addEventListener("storage", onStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) events().removeEventListener("storage", onStorage);
      };
    },
    update(change) {
      const current = getSnapshot();
      cart = readCart(JSON.stringify(change(current)));
      try {
        const raw = JSON.stringify(cart);
        storage().setItem(CART_STORAGE_KEY, raw);
        lastRaw = raw;
      } catch {
        // Private mode or full storage must not stop in-tab shopping.
        memoryOnly = true;
      }
      notify();
    },
  };
}
