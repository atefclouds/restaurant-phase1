"use client";

import { useState, useRef } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import styles from "./checkout.module.css";
import { getCheckoutAttempt, clearCheckoutAttempt } from "@/lib/checkout-attempt.mjs";

export default function CheckoutPage() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const { cart, total, clearCart } = useCart();
  const router = useRouter();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const attempt = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting.current || !isSignedIn || !cart.length) {
      return;
    }

    submitting.current = true;
    setLoading(true);
    setError("");

    try {
      const body = {
        customerName: customerName.trim(),
        phone: phone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        items: cart.map(item => ({ id: item.id, quantity: item.quantity }))
          .sort((a, b) => a.id - b.id),
      };
      let storage;
      try { storage = window.sessionStorage; } catch { /* Use the in-memory fallback. */ }
      attempt.current = getCheckoutAttempt(storage, userId, body, attempt.current);
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": attempt.current.key,
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to place order");
      }

      clearCart();
      clearCheckoutAttempt(storage, attempt.current.key);
      attempt.current = null;
      router.push("/orders");
    } catch (error) {
      setError(error.message);
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  if (!isLoaded) {
    return <main className={styles.page}>Loading...</main>;
  }

  if (!isSignedIn) {
    return (
      <main className={styles.page}>
        <h1>Checkout</h1>
        <p>Please sign in to place your order.</p>
        <Link href="/sign-in?redirect_url=/checkout">
          Sign in
        </Link>
      </main>
    );
  }

  if (!cart.length) {
    return (
      <main className={styles.page}>
        <h1>Your cart is empty</h1>
        <Link href="/#menu">Explore our menu</Link>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <h1>Checkout</h1>

      <div className={styles.grid}>
        <form
          className={styles.panel}
          onSubmit={handleSubmit}
        >
          <h2>Delivery Details</h2>

          <label>
            Full Name
            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              minLength={2}
              maxLength={100}
              autoComplete="name"
              required
            />
          </label>

          <label>
            Phone Number
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              required
            />
          </label>

          <label>
            Delivery Address
            <textarea
              value={deliveryAddress}
              onChange={(e) =>
                setDeliveryAddress(e.target.value)
              }
              minLength={5}
              maxLength={500}
              autoComplete="street-address"
              required
            />
          </label>

          <h3>Payment Method</h3>
          <p>Cash on Delivery</p>

          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}

          <button
            className={styles.button}
            disabled={loading}
            type="submit"
          >
            {loading ? "Placing Order..." : "Place Order"}
          </button>
        </form>

        <section className={styles.panel}>
          <h2>Order Summary</h2>

          {cart.map((item) => (
            <div key={item.id} className={styles.item}>
              <span>
                {item.name} × {item.quantity}
              </span>
              <strong>
                {item.price * item.quantity} EGP
              </strong>
            </div>
          ))}

          <h2>Total: {total} EGP</h2>
          <Link href="/cart">Back to Cart</Link>
        </section>
      </div>
    </main>
  );
}
