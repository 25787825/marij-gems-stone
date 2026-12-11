import { NextRequest, NextResponse } from "next/server";
import { getDb, toPlain, getLocalDateString, GemRecord, BookingRecord } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      customer_name?: string;
      customer_email?: string;
      customer_phone?: string;
      customer_country?: string;
      booking_type?: string;
      gem_id?: number | null;
      preferred_date?: string;
      preferred_time?: string;
      budget_currency?: string;
      budget_amount?: number | null;
      notes?: string;
    };

    const customerName = body.customer_name?.trim() || "";
    const customerEmail = body.customer_email?.trim() || "";
    const customerPhone = body.customer_phone?.trim() || "";
    const customerCountry = body.customer_country?.trim() || "Pakistan";
    const bookingType = body.booking_type?.trim() || "private_viewing";
    const preferredDate = body.preferred_date?.trim() || "";
    const preferredTime = body.preferred_time?.trim() || "";
    const budgetCurrency = (body.budget_currency?.trim() || "USD").toUpperCase();
    const budgetAmount =
      body.budget_amount !== null &&
      body.budget_amount !== undefined &&
      Number.isFinite(Number(body.budget_amount))
        ? Number(body.budget_amount)
        : null;
    const notes = body.notes?.trim() || "";

    if (!customerName || !customerPhone || !preferredDate || !preferredTime) {
      return NextResponse.json(
        { error: "Name, phone number, preferred date, and time slot are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    let gemId: number | null = null;
    let gemName = "General Consultation / Custom Sourcing";

    if (body.gem_id) {
      const gem = toPlain<GemRecord>(
        db.prepare("SELECT * FROM gems WHERE id = ?").get(Number(body.gem_id))
      );
      if (gem) {
        gemId = gem.id;
        gemName = `${gem.name} (${gem.sku})`;
      }
    }

    const dateCompact = getLocalDateString(0).replace(/-/g, "");
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const bookingCode = `BKG-${dateCompact}-${randomSuffix}`;
    const nowIso = new Date().toISOString();

    const res = db
      .prepare(
        `INSERT INTO bookings (
          booking_code, customer_name, customer_email, customer_phone,
          customer_country, booking_type, gem_id, gem_name,
          preferred_date, preferred_time, budget_currency, budget_amount,
          notes, status, admin_notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        bookingCode,
        customerName,
        customerEmail,
        customerPhone,
        customerCountry,
        bookingType,
        gemId,
        gemName,
        preferredDate,
        preferredTime,
        budgetCurrency,
        budgetAmount,
        notes,
        "pending",
        "",
        nowIso,
        nowIso
      );

    const booking = toPlain<BookingRecord>(
      db.prepare("SELECT * FROM bookings WHERE id = ?").get(Number(res.lastInsertRowid))
    );

    return NextResponse.json({ booking }, { status: 201 });
  } catch (err) {
    console.error("POST /api/bookings error:", err);
    return NextResponse.json(
      { error: "Unable to create booking right now." },
      { status: 500 }
    );
  }
}
