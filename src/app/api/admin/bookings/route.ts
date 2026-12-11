import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { getDb, toPlainList, BookingRecord } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = getDb();
    const status = request.nextUrl.searchParams.get("status")?.trim() || "";
    const bookings =
      status && status !== "All"
        ? toPlainList<BookingRecord>(
            db
              .prepare("SELECT * FROM bookings WHERE status = ? ORDER BY id DESC")
              .all(status)
          )
        : toPlainList<BookingRecord>(
            db.prepare("SELECT * FROM bookings ORDER BY id DESC").all()
          );

    return NextResponse.json({ bookings });
  } catch (err) {
    console.error("GET /api/admin/bookings error:", err);
    return NextResponse.json({ error: "Failed to load bookings" }, { status: 500 });
  }
}
