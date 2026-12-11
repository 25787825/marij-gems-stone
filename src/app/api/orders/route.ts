import { NextRequest, NextResponse } from "next/server";
import { getDb, toPlain, toPlainList, getLocalDateString, GemRecord, OrderRecord, OrderItemRecord } from "@/lib/db";
import { getLiveExchangeRates, convertUsd } from "@/lib/currency";
import {
  FREE_SHIPPING_THRESHOLD_USD,
  STANDARD_INSURED_SHIPPING_USD,
} from "@/lib/constants";

export const dynamic = "force-dynamic";

interface CheckoutItemInput {
  gemId: number;
  quantity?: number;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      customer_name?: string;
      customer_email?: string;
      customer_phone?: string;
      shipping_address?: string;
      city?: string;
      country?: string;
      currency_code?: string;
      payment_method?: string;
      payment_reference?: string;
      notes?: string;
      items?: CheckoutItemInput[];
    };

    const customerName = body.customer_name?.trim() || "";
    const customerEmail = body.customer_email?.trim() || "";
    const customerPhone = body.customer_phone?.trim() || "";
    const shippingAddress = body.shipping_address?.trim() || "";
    const city = body.city?.trim() || "";
    const country = body.country?.trim() || "Pakistan";
    const currencyCode = (body.currency_code?.trim() || "USD").toUpperCase();
    const paymentMethod = body.payment_method === "bank_transfer" ? "bank_transfer" : "cod";
    const paymentReference = body.payment_reference?.trim() || "";
    const notes = body.notes?.trim() || "";
    const itemsInput = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !customerPhone || !shippingAddress || !city) {
      return NextResponse.json(
        { error: "Please complete all required customer & shipping fields." },
        { status: 400 }
      );
    }

    if (itemsInput.length === 0) {
      return NextResponse.json(
        { error: "Your order cart is empty." },
        { status: 400 }
      );
    }

    const db = getDb();
    const fx = await getLiveExchangeRates(false);
    const exchangeRate = fx.rates[currencyCode] ?? 1;

    const resolvedItems: Array<{
      gem: GemRecord;
      quantity: number;
      unitPriceLocal: number;
    }> = [];

    let subtotalUsd = 0;

    for (const item of itemsInput) {
      const gem = toPlain<GemRecord>(
        db.prepare("SELECT * FROM gems WHERE id = ?").get(Number(item.gemId))
      );
      if (!gem) {
        return NextResponse.json(
          { error: `Gemstone #${item.gemId} was not found.` },
          { status: 404 }
        );
      }
      if (gem.status !== "available" || gem.stock_qty < 1) {
        return NextResponse.json(
          { error: `${gem.name} (${gem.sku}) is no longer available.` },
          { status: 409 }
        );
      }
      const qty = gem.is_unique === 1 ? 1 : Math.max(1, Math.floor(Number(item.quantity || 1)));
      if (qty > gem.stock_qty) {
        return NextResponse.json(
          { error: `Only ${gem.stock_qty} unit(s) available for ${gem.name}.` },
          { status: 409 }
        );
      }

      subtotalUsd += gem.price_usd * qty;
      const unitPriceLocal = convertUsd(gem.price_usd, currencyCode, fx.rates);
      resolvedItems.push({ gem, quantity: qty, unitPriceLocal });
    }

    const shippingUsd =
      subtotalUsd >= FREE_SHIPPING_THRESHOLD_USD ? 0 : STANDARD_INSURED_SHIPPING_USD;
    const totalUsd = Number((subtotalUsd + shippingUsd).toFixed(2));
    const totalLocal = convertUsd(totalUsd, currencyCode, fx.rates);

    const dateCompact = getLocalDateString(0).replace(/-/g, "");
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `ORD-${dateCompact}-${randomSuffix}`;
    const nowIso = new Date().toISOString();

    let orderId = 0;

    db.exec("BEGIN IMMEDIATE");
    try {
      const insertOrder = db.prepare(
        `INSERT INTO orders (
          order_number, customer_name, customer_email, customer_phone,
          shipping_address, city, country, currency_code, exchange_rate,
          subtotal_usd, shipping_usd, total_usd, total_local,
          payment_method, payment_status, payment_reference, status,
          notes, admin_notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );

      const res = insertOrder.run(
        orderNumber,
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        city,
        country,
        currencyCode,
        exchangeRate,
        subtotalUsd,
        shippingUsd,
        totalUsd,
        totalLocal,
        paymentMethod,
        "pending",
        paymentReference,
        "pending",
        notes,
        "",
        nowIso,
        nowIso
      );
      orderId = Number(res.lastInsertRowid);

      const insertItem = db.prepare(
        `INSERT INTO order_items (
          order_id, gem_id, gem_sku, gem_name, gem_type, carat,
          image_url, quantity, unit_price_usd, unit_price_local
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );

      for (const entry of resolvedItems) {
        insertItem.run(
          orderId,
          entry.gem.id,
          entry.gem.sku,
          entry.gem.name,
          entry.gem.gem_type,
          entry.gem.carat,
          entry.gem.image_url,
          entry.quantity,
          entry.gem.price_usd,
          entry.unitPriceLocal
        );

        const nextQty = Math.max(0, entry.gem.stock_qty - entry.quantity);
        const nextStatus =
          entry.gem.is_unique === 1
            ? "reserved"
            : nextQty === 0
            ? "sold"
            : "available";

        db.prepare(
          "UPDATE gems SET stock_qty = ?, status = ?, updated_at = ? WHERE id = ?"
        ).run(nextQty, nextStatus, nowIso, entry.gem.id);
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

    return NextResponse.json({ order, items }, { status: 201 });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "Unable to place order right now." },
      { status: 500 }
    );
  }
}
