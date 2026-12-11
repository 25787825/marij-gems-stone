import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { getDb, toPlain, BookingRecord } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const bookingId = Number(id);
    const db = getDb();
    const existing = toPlain<BookingRecord>(
      db.prepare("SELECT * FROM bookings WHERE id = ?").get(bookingId)
    );
    if (!existing) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const body = (await request.json()) as {
      status?: string;
      admin_notes?: string;
    };

    const nextStatus = body.status !== undefined ? body.status : existing.status;
    const nextNotes =
      body.admin_notes !== undefined ? body.admin_notes : existing.admin_notes;

    const nowIso = new Date().toISOString();
    db.prepare(
      "UPDATE bookings SET status = ?, admin_notes = ?, updated_at = ? WHERE id = ?"
    ).run(nextStatus, nextNotes, nowIso, bookingId);

    const booking = toPlain<BookingRecord>(
      db.prepare("SELECT * FROM bookings WHERE id = ?").get(bookingId)
    );
    return NextResponse.json({ booking });
  } catch (err) {
    console.error("PATCH /api/admin/bookings/[id] error:", err);
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}
