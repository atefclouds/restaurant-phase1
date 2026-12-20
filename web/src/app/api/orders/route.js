import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { validateOrder } from "@/lib/orders.mjs";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    let order;

    try {
      const body = await request.json();
      order = validateOrder(body);
    } catch (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    const db = await getDB();
    const orderId = crypto.randomUUID();

    const statements = [
      db.prepare(`
        INSERT INTO orders (
          id,
          user_id,
          customer_name,
          phone,
          delivery_address,
          total_amount
        )
        VALUES (?, ?, ?, ?, ?, ?)
      `).bind(
        orderId,
        userId,
        order.customerName,
        order.phone,
        order.deliveryAddress,
        order.totalAmount
      ),
    ];

    for (const item of order.items) {
      statements.push(
        db.prepare(`
          INSERT INTO order_items (
            id,
            order_id,
            dish_id,
            dish_name,
            quantity,
            unit_price
          )
          VALUES (?, ?, ?, ?, ?, ?)
        `).bind(
          crypto.randomUUID(),
          orderId,
          item.dishId,
          item.dishName,
          item.quantity,
          item.unitPrice
        )
      );
    }

    await db.batch(statements);

    return NextResponse.json(
      {
        message: "Order placed successfully",
        orderId,
        totalAmount: order.totalAmount,
        status: "pending",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Order creation failed:", error);

    return NextResponse.json(
      { error: "Unable to create order" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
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

    const result = orders.map((order) => ({
      ...order,
      items: items.filter(
        (item) => item.order_id === order.id
      ),
    }));

    return NextResponse.json(
      { orders: result },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("Order retrieval failed:", error);

    return NextResponse.json(
      { error: "Unable to retrieve orders" },
      { status: 500 }
    );
  }
}