import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { validateBooking } from "@/lib/bookings.mjs";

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

    let booking;

    try {
      booking = validateBooking(await request.json());
    } catch (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    const db = await getDB();
    const bookingId = crypto.randomUUID();

    await db.prepare(`
      INSERT INTO bookings (
        id,
        user_id,
        customer_name,
        phone,
        booking_date,
        booking_time,
        guests,
        notes
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      bookingId,
      userId,
      booking.customerName,
      booking.phone,
      booking.bookingDate,
      booking.bookingTime,
      booking.guests,
      booking.notes
    ).run();

    return NextResponse.json(
      {
        message: "Booking created successfully",
        bookingId,
        status: "pending",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Booking creation failed:", error);

    return NextResponse.json(
      { error: "Unable to create booking" },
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

    const { results } = await db.prepare(`
      SELECT *
      FROM bookings
      WHERE user_id = ?
      ORDER BY booking_date ASC, booking_time ASC
    `).bind(userId).all();

    return NextResponse.json(
      { bookings: results },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("Booking retrieval failed:", error);

    return NextResponse.json(
      { error: "Unable to retrieve bookings" },
      { status: 500 }
    );
  }
}