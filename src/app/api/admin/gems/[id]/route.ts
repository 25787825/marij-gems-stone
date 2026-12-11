import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { getDb, toPlain, GemRecord } from "@/lib/db";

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
    const gemId = Number(id);
    const db = getDb();
    const existing = toPlain<GemRecord>(
      db.prepare("SELECT * FROM gems WHERE id = ?").get(gemId)
    );
    if (!existing) {
      return NextResponse.json({ error: "Gemstone not found" }, { status: 404 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const updated = {
      sku: body.sku !== undefined ? String(body.sku).trim().toUpperCase() : existing.sku,
      name: body.name !== undefined ? String(body.name).trim() : existing.name,
      gem_type: body.gem_type !== undefined ? String(body.gem_type) : existing.gem_type,
      carat: body.carat !== undefined ? Number(body.carat) : existing.carat,
      cut: body.cut !== undefined ? String(body.cut) : existing.cut,
      clarity: body.clarity !== undefined ? String(body.clarity) : existing.clarity,
      color: body.color !== undefined ? String(body.color) : existing.color,
      origin: body.origin !== undefined ? String(body.origin) : existing.origin,
      treatment: body.treatment !== undefined ? String(body.treatment) : existing.treatment,
      certification:
        body.certification !== undefined ? String(body.certification) : existing.certification,
      dimensions:
        body.dimensions !== undefined ? String(body.dimensions) : existing.dimensions,
      price_usd: body.price_usd !== undefined ? Number(body.price_usd) : existing.price_usd,
      compare_at_usd:
        body.compare_at_usd === null || body.compare_at_usd === ""
          ? null
          : body.compare_at_usd !== undefined
          ? Number(body.compare_at_usd)
          : existing.compare_at_usd,
      is_unique:
        body.is_unique !== undefined
          ? body.is_unique === true || body.is_unique === 1
            ? 1
            : 0
          : existing.is_unique,
      stock_qty:
        body.stock_qty !== undefined ? Math.max(0, Number(body.stock_qty)) : existing.stock_qty,
      status: body.status !== undefined ? String(body.status) : existing.status,
      is_featured:
        body.is_featured !== undefined
          ? body.is_featured === true || body.is_featured === 1
            ? 1
            : 0
          : existing.is_featured,
      is_daily_arrival:
        body.is_daily_arrival !== undefined
          ? body.is_daily_arrival === true || body.is_daily_arrival === 1
            ? 1
            : 0
          : existing.is_daily_arrival,
      listed_date:
        body.listed_date !== undefined ? String(body.listed_date) : existing.listed_date,
      description:
        body.description !== undefined ? String(body.description) : existing.description,
      image_url:
        body.image_url !== undefined ? String(body.image_url) : existing.image_url,
    };

    const nowIso = new Date().toISOString();
    db.prepare(
      `UPDATE gems SET
        sku = ?, name = ?, gem_type = ?, carat = ?, cut = ?, clarity = ?,
        color = ?, origin = ?, treatment = ?, certification = ?, dimensions = ?,
        price_usd = ?, compare_at_usd = ?, stock_qty = ?, is_unique = ?, status = ?,
        is_featured = ?, is_daily_arrival = ?, listed_date = ?, description = ?,
        image_url = ?, gallery_json = ?, updated_at = ?
      WHERE id = ?`
    ).run(
      updated.sku,
      updated.name,
      updated.gem_type,
      updated.carat,
      updated.cut,
      updated.clarity,
      updated.color,
      updated.origin,
      updated.treatment,
      updated.certification,
      updated.dimensions,
      updated.price_usd,
      updated.compare_at_usd,
      updated.stock_qty,
      updated.is_unique,
      updated.status,
      updated.is_featured,
      updated.is_daily_arrival,
      updated.listed_date,
      updated.description,
      updated.image_url,
      JSON.stringify([updated.image_url]),
      nowIso,
      gemId
    );

    const gem = toPlain<GemRecord>(
      db.prepare("SELECT * FROM gems WHERE id = ?").get(gemId)
    );
    return NextResponse.json({ gem });
  } catch (err) {
    console.error("PATCH /api/admin/gems/[id] error:", err);
    return NextResponse.json({ error: "Failed to update gemstone" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const db = getDb();
    db.prepare("DELETE FROM gems WHERE id = ?").run(Number(id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/gems/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete gemstone" }, { status: 500 });
  }
}
