import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { getCairoDateTime } from "@/lib/bookings.mjs";

export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const db = await getDB();

    const result = await db.prepare(`
      UPDATE bookings
      SET status = 'cancelled'
      WHERE id = ?
        AND user_id = ?
        AND status IN ('pending', 'confirmed')
        AND (booking_date || 'T' || booking_time) > ?
    `).bind(
      id,
      userId,
      getCairoDateTime()
    ).run();

    if (result.meta.changes === 0) {
      return NextResponse.json(
        { error: "Booking not found or cannot be cancelled" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Booking cancelled successfully",
      status: "cancelled",
    });
  } catch (error) {
    console.error("Booking cancellation failed:", error);

    return NextResponse.json(
      { error: "Unable to cancel booking" },
      { status: 500 }
    );
  }
}