import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  getDb,
  toPlain,
  toPlainList,
  OrderRecord,
  OrderItemRecord,
  GemRecord,
} from "@/lib/db";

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
    const orderId = Number(id);
    const db = getDb();
    const existing = toPlain<OrderRecord>(
      db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId)
    );
    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const body = (await request.json()) as {
      status?: string;
      payment_status?: string;
      admin_notes?: string;
    };

    const nextStatus = body.status !== undefined ? body.status : existing.status;
    const nextPaymentStatus =
      body.payment_status !== undefined ? body.payment_status : existing.payment_status;
    const nextAdminNotes =
      body.admin_notes !== undefined ? body.admin_notes : existing.admin_notes;

    const nowIso = new Date().toISOString();

    db.exec("BEGIN IMMEDIATE");
    try {
      db.prepare(
        "UPDATE orders SET status = ?, payment_status = ?, admin_notes = ?, updated_at = ? WHERE id = ?"
      ).run(nextStatus, nextPaymentStatus, nextAdminNotes, nowIso, orderId);

      // Restore availability if order transitions to cancelled
      if (existing.status !== "cancelled" && nextStatus === "cancelled") {
        const items = toPlainList<OrderItemRecord>(
          db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(orderId)
        );
        for (const item of items) {
          if (!item.gem_id) continue;
          const gem = toPlain<GemRecord>(
            db.prepare("SELECT * FROM gems WHERE id = ?").get(item.gem_id)
          );
          if (!gem) continue;
          const restoredQty = gem.is_unique === 1 ? 1 : gem.stock_qty + item.quantity;
          db.prepare(
            "UPDATE gems SET stock_qty = ?, status = 'available', updated_at = ? WHERE id = ?"
          ).run(restoredQty, nowIso, gem.id);
        }
      }

      db.exec("COMMIT");
    } catch (txErr) {
      db.exec("ROLLBACK");
      throw txErr;
    }

    const order = toPlain<OrderRecord>(
      db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId)
    );
    const items = toPlainList<OrderItemRecord>(
      db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(orderId)
    );
    return NextResponse.json({ order: { ...order, items } });
  } catch (err) {
    console.error("PATCH /api/admin/orders/[id] error:", err);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
