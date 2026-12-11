import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { getDb, toPlainList, OrderRecord, OrderItemRecord } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = getDb();
    const status = request.nextUrl.searchParams.get("status")?.trim() || "";
    const orders =
      status && status !== "All"
        ? toPlainList<OrderRecord>(
            db
              .prepare("SELECT * FROM orders WHERE status = ? ORDER BY id DESC")
              .all(status)
          )
        : toPlainList<OrderRecord>(
            db.prepare("SELECT * FROM orders ORDER BY id DESC").all()
          );

    const enriched = orders.map((order) => {
      const items = toPlainList<OrderItemRecord>(
        db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id)
      );
      return { ...order, items };
    });

    return NextResponse.json({ orders: enriched });
  } catch (err) {
    console.error("GET /api/admin/orders error:", err);
    return NextResponse.json({ error: "Failed to load orders" }, { status: 500 });
  }
}
