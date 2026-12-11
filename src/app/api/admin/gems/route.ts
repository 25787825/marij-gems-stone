import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { getDb, toPlain, toPlainList, getLocalDateString, GemRecord } from "@/lib/db";
import { GEM_TYPE_PREFIX } from "@/lib/constants";

export const dynamic = "force-dynamic";

function generateSku(gemType: string): string {
  const prefix = GEM_TYPE_PREFIX[gemType] || "GEM";
  const num = Math.floor(1000 + Math.random() * 9000);
  return `MGS-${prefix}-${num}`;
}

export async function GET(request: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = getDb();
    const sp = request.nextUrl.searchParams;
    const range = sp.get("range")?.trim() || "all";
    const date = sp.get("date")?.trim() || "";
    const type = sp.get("type")?.trim() || "";
    const status = sp.get("status")?.trim() || "";
    const search = sp.get("search")?.trim() || "";

    const today = getLocalDateString(0);
    const yesterday = getLocalDateString(-1);
    const sevenDaysAgo = getLocalDateString(-6);

    const clauses: string[] = [];
    const params: (string | number)[] = [];

    if (date) {
      clauses.push("listed_date = ?");
      params.push(date);
    } else if (range === "today") {
      clauses.push("listed_date = ?");
      params.push(today);
    } else if (range === "yesterday") {
      clauses.push("listed_date = ?");
      params.push(yesterday);
    } else if (range === "7d") {
      clauses.push("listed_date >= ?");
      params.push(sevenDaysAgo);
    }

    if (type && type !== "All") {
      clauses.push("gem_type = ?");
      params.push(type);
    }
    if (status && status !== "All") {
      clauses.push("status = ?");
      params.push(status);
    }
    if (search) {
      clauses.push(
        "(name LIKE ? OR sku LIKE ? OR gem_type LIKE ? OR origin LIKE ? OR color LIKE ?)"
      );
      const q = `%${search}%`;
      params.push(q, q, q, q, q);
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const gems = toPlainList<GemRecord>(
      db
        .prepare(`SELECT * FROM gems ${whereSql} ORDER BY listed_date DESC, id DESC`)
        .all(...params)
    );

    return NextResponse.json({ gems, todayDate: today, yesterdayDate: yesterday });
  } catch (err) {
    console.error("GET /api/admin/gems error:", err);
    return NextResponse.json({ error: "Failed to load gems" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = String(body.name || "").trim();
    const gemType = String(body.gem_type || "Emerald").trim();
    const carat = Number(body.carat);
    const priceUsd = Number(body.price_usd);

    if (!name || !Number.isFinite(carat) || carat <= 0 || !Number.isFinite(priceUsd) || priceUsd <= 0) {
      return NextResponse.json(
        { error: "Name, valid carat weight, and positive USD price are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    let sku = String(body.sku || "").trim().toUpperCase();
    if (!sku) {
      sku = generateSku(gemType);
      while (toPlain(db.prepare("SELECT id FROM gems WHERE sku = ?").get(sku))) {
        sku = generateSku(gemType);
      }
    }

    const listedDate = String(body.listed_date || getLocalDateString(0)).trim();
    const imageUrl = String(body.image_url || "/images/gems/emerald.jpg").trim();
    const compareAtUsd =
      body.compare_at_usd !== null &&
      body.compare_at_usd !== undefined &&
      body.compare_at_usd !== "" &&
      Number.isFinite(Number(body.compare_at_usd))
        ? Number(body.compare_at_usd)
        : null;

    const isUnique = body.is_unique === false || body.is_unique === 0 ? 0 : 1;
    const stockQty = isUnique === 1 ? 1 : Math.max(1, Math.floor(Number(body.stock_qty || 1)));
    const status = String(body.status || "available");
    const isFeatured = body.is_featured === true || body.is_featured === 1 ? 1 : 0;
    const isDailyArrival =
      body.is_daily_arrival === false || body.is_daily_arrival === 0 ? 0 : 1;

    const nowIso = new Date().toISOString();

    const res = db
      .prepare(
        `INSERT INTO gems (
          sku, name, gem_type, carat, cut, clarity, color, origin,
          treatment, certification, dimensions, price_usd, compare_at_usd,
          stock_qty, is_unique, status, is_featured, is_daily_arrival,
          listed_date, description, image_url, gallery_json, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        sku,
        name,
        gemType,
        carat,
        String(body.cut || "Cushion"),
        String(body.clarity || "Eye Clean"),
        String(body.color || "Natural Vivid"),
        String(body.origin || "Swat Valley"),
        String(body.treatment || "Unheated / Untreated"),
        String(body.certification || "GRS"),
        String(body.dimensions || ""),
        priceUsd,
        compareAtUsd,
        stockQty,
        isUnique,
        status,
        isFeatured,
        isDailyArrival,
        listedDate,
        String(body.description || ""),
        imageUrl,
        JSON.stringify([imageUrl]),
        nowIso,
        nowIso
      );

    const gem = toPlain<GemRecord>(
      db.prepare("SELECT * FROM gems WHERE id = ?").get(Number(res.lastInsertRowid))
    );

    return NextResponse.json({ gem }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/gems error:", err);
    return NextResponse.json(
      { error: "Failed to create gemstone listing (check duplicate SKU)." },
      { status: 500 }
    );
  }
}
