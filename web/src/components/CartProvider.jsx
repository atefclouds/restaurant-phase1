"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import { createCartStore } from "@/lib/cart-store.mjs";
import { addToCart, removeFromCart, updateQuantity, getCartTotal, getCartCount } from "@/lib/cart.mjs";

const CartContext = createContext(null);
const store = createCartStore();

export function CartProvider({ children }) {
  const cart = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);

  return (
    <CartContext.Provider value={{
      cart,
      addItem: dish => store.update(current => addToCart(current, dish)),
      removeItem: id => store.update(current => removeFromCart(current, id)),
      changeQuantity: (id, quantity) => store.update(current => updateQuantity(current, id, quantity)),
      clearCart: () => store.update(() => []),
      total: getCartTotal(cart),
      count: getCartCount(cart),
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
