import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getDB } from "@/lib/db";
import styles from "../checkout/checkout.module.css";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in?redirect_url=/orders");
  }

  const db = await getDB();

  const { results: orders } = await db.prepare(`
    SELECT *
    FROM orders
    WHERE user_id = ?
    ORDER BY created_at DESC, id DESC
  `).bind(userId).all();

  const { results: items } = await db.prepare(`
    SELECT order_items.*
    FROM order_items
    INNER JOIN orders
      ON orders.id = order_items.order_id
    WHERE orders.user_id = ?
  `).bind(userId).all();

  return (
    <main className={styles.page}>
      <h1>My Orders</h1>

      {orders.length === 0 ? (
        <section className={styles.panel}>
          <p>You have not placed any orders yet.</p>
          <Link href="/#menu">Explore our menu</Link>
        </section>
      ) : (
        orders.map((order) => (
          <article
            key={order.id}
            className={styles.panel}
            style={{ marginBottom: 20 }}
          >
            <h2>Order #{order.id.slice(0, 8)}</h2>

            <p>Date: {order.created_at} UTC</p>
            <p>Status: {order.status}</p>
            <p>Payment: Cash on Delivery</p>

            {items
              .filter((item) => item.order_id === order.id)
              .map((item) => (
                <div key={item.id} className={styles.item}>
                  <span>
                    {item.dish_name} × {item.quantity}
                  </span>
                  <strong>
                    {item.unit_price * item.quantity} EGP
                  </strong>
                </div>
              ))}

            <h3>Total: {order.total_amount} EGP</h3>
          </article>
        ))
      )}

      <Link href="/#menu">Continue Shopping</Link>
    </main>
  );
}