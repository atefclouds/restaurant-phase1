"use client";

import Link from "next/link";
import styles from "./cart.module.css";
import { useCart } from "@/components/CartProvider";
import { MAX_CART_QUANTITY } from "@/lib/cart.mjs";

export default function CartPage() {
  const {
    cart,
    removeItem,
    changeQuantity,
    total,
    count,
  } = useCart();

  return (
    <main className={styles.page}>
      <h1>Shopping Cart</h1>

      {cart.length === 0 ? (
        <div>
          <p>Your cart is empty.</p>
          <Link href="/#menu">Explore our menu</Link>
        </div>
      ) : (
        <>
          <p>{count} items in your cart</p>

          {cart.map((item) => (
            <article key={item.id}>
              <h2>{item.name}</h2>

              <p>{item.price} EGP per item</p>

              <button
                type="button"
                aria-label={`Decrease ${item.name} quantity`}
                onClick={() =>
                  changeQuantity(item.id, item.quantity - 1)
                }
              >
                -
              </button>

              <span>{item.quantity}</span>

              <button
                type="button"
                aria-label={`Increase ${item.name} quantity`}
                disabled={item.quantity >= MAX_CART_QUANTITY}
                onClick={() =>
                  changeQuantity(item.id, item.quantity + 1)
                }
              >
                +
              </button>

              <p>
                Subtotal: {item.price * item.quantity} EGP
              </p>

              <button
                type="button"
                onClick={() => removeItem(item.id)}
              >
                Remove
              </button>
            </article>
          ))}

          <h2>Total: {total} EGP</h2>

<Link href="/checkout">
  Proceed to Checkout
</Link>


          <Link href="/#menu">Continue Shopping</Link>
        </>
      )}
    </main>
  );
}
