import { NextRequest, NextResponse } from "next/server";
import {
  getDb,
  toPlain,
  toPlainList,
  OrderRecord,
  OrderItemRecord,
  BookingRecord,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const code = request.nextUrl.searchParams.get("code")?.trim().toUpperCase() || "";
    if (!code) {
      return NextResponse.json(
        { error: "Please enter an Order Number (ORD-...) or Booking Code (BKG-...)." },
        { status: 400 }
      );
    }

    const db = getDb();

    if (code.startsWith("BKG-")) {
      const booking = toPlain<BookingRecord>(
        db.prepare("SELECT * FROM bookings WHERE upper(booking_code) = ?").get(code)
      );
      if (!booking) {
        return NextResponse.json(
          { error: `No booking found with code ${code}.` },
          { status: 404 }
        );
      }
      return NextResponse.json({ kind: "booking", booking });
    }

    const order = toPlain<OrderRecord>(
      db.prepare("SELECT * FROM orders WHERE upper(order_number) = ?").get(code)
    );

    if (order) {
      const items = toPlainList<OrderItemRecord>(
        db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id)
      );
      return NextResponse.json({ kind: "order", order, items });
    }

    const bookingFallback = toPlain<BookingRecord>(
      db.prepare("SELECT * FROM bookings WHERE upper(booking_code) = ?").get(code)
    );
    if (bookingFallback) {
      return NextResponse.json({ kind: "booking", booking: bookingFallback });
    }

    return NextResponse.json(
      { error: `No order or booking found for reference ${code}.` },
      { status: 404 }
    );
  } catch (err) {
    console.error("GET /api/orders/track error:", err);
    return NextResponse.json(
      { error: "Failed to track reference." },
      { status: 500 }
    );
  }
}
