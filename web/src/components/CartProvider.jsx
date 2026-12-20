"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import {
  addToCart,
  removeFromCart,
  updateQuantity,
  getCartTotal,
  getCartCount,
} from "@/lib/cart.mjs";

const CartContext = createContext(null);
const STORAGE_KEY = "olive-table-cart";

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const items = JSON.parse(saved);

        if (Array.isArray(items)) {
          setCart(items);
        }
      }
    } catch {
      console.error("Could not load cart.");
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(cart)
        );
      } catch {
        console.error("Could not save cart.");
      }
    }
  }, [cart, loaded]);

  const addItem = (dish) => {
    setCart((current) => addToCart(current, dish));
  };

  const removeItem = (id) => {
    setCart((current) => removeFromCart(current, id));
  };

  const changeQuantity = (id, quantity) => {
    setCart((current) =>
      updateQuantity(current, id, quantity)
    );
  };

  const clearCart = () => setCart([]);

  return (
    <CartContext.Provider
      value={{
        cart,
        addItem,
        removeItem,
        changeQuantity,
        clearCart,
        total: getCartTotal(cart),
        count: getCartCount(cart),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used within CartProvider"
    );
  }

  return context;
}