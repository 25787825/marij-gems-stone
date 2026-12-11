import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { getDb, toPlain, toPlainList, getLocalDateString } from "@/lib/db";
import { getLiveExchangeRates } from "@/lib/currency";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = getDb();
    const todayDate = getLocalDateString(0);

    const gemStats = toPlain<{
      total: number;
      available: number;
      reserved: number;
      sold: number;
      today_count: number;
      inventory_value_usd: number;
      today_value_usd: number;
    }>(
      db
        .prepare(
          `SELECT
            COUNT(*) as total,
            SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) as available,
            SUM(CASE WHEN status = 'reserved' THEN 1 ELSE 0 END) as reserved,
            SUM(CASE WHEN status = 'sold' THEN 1 ELSE 0 END) as sold,
            SUM(CASE WHEN listed_date = ? THEN 1 ELSE 0 END) as today_count,
            COALESCE(SUM(CASE WHEN status != 'sold' THEN price_usd * stock_qty ELSE 0 END), 0) as inventory_value_usd,
            COALESCE(SUM(CASE WHEN listed_date = ? THEN price_usd * stock_qty ELSE 0 END), 0) as today_value_usd
           FROM gems`
        )
        .get(todayDate, todayDate)
    );

    const orderStats = toPlain<{
      total_orders: number;
      pending_orders: number;
      revenue_usd: number;
    }>(
      db
        .prepare(
          `SELECT
            COUNT(*) as total_orders,
            SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_orders,
            COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total_usd ELSE 0 END), 0) as revenue_usd
           FROM orders`
        )
        .get()
    );

    const bookingStats = toPlain<{
      total_bookings: number;
      pending_bookings: number;
      confirmed_bookings: number;
    }>(
      db
        .prepare(
          `SELECT
            COUNT(*) as total_bookings,
            SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_bookings,
            SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed_bookings
           FROM bookings`
        )
        .get()
    );

    const typeBreakdown = toPlainList<{
      gem_type: string;
      count: number;
      value_usd: number;
    }>(
      db
        .prepare(
          `SELECT gem_type, COUNT(*) as count, COALESCE(SUM(price_usd), 0) as value_usd
           FROM gems
           GROUP BY gem_type
           ORDER BY count DESC, value_usd DESC`
        )
        .all()
    );

    const dailyHistory: Array<{ date: string; count: number; value_usd: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = getLocalDateString(-i);
      const row = toPlain<{ count: number; value_usd: number }>(
        db
          .prepare(
            "SELECT COUNT(*) as count, COALESCE(SUM(price_usd), 0) as value_usd FROM gems WHERE listed_date = ?"
          )
          .get(d)
      );
      dailyHistory.push({
        date: d,
        count: row?.count ?? 0,
        value_usd: row?.value_usd ?? 0,
      });
    }

    const fx = await getLiveExchangeRates(false);

    return NextResponse.json({
      todayDate,
      gems: gemStats,
      orders: orderStats,
      bookings: bookingStats,
      typeBreakdown,
      dailyHistory,
      currencyStatus: {
        source: fx.source,
        updatedAt: fx.updatedAt,
        sampleRates: {
          PKR: fx.rates.PKR,
          AED: fx.rates.AED,
          SAR: fx.rates.SAR,
          GBP: fx.rates.GBP,
          EUR: fx.rates.EUR,
        },
      },
    });
  } catch (err) {
    console.error("GET /api/admin/stats error:", err);
    return NextResponse.json({ error: "Failed to load admin stats" }, { status: 500 });
  }
}
