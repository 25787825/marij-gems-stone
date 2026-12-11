import { NextRequest, NextResponse } from "next/server";
import { getDb, toPlainList, toPlain, getLocalDateString, GemRecord } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const db = getDb();
    const sp = request.nextUrl.searchParams;
    const type = sp.get("type")?.trim() || "";
    const origin = sp.get("origin")?.trim() || "";
    const cut = sp.get("cut")?.trim() || "";
    const cert = sp.get("cert")?.trim() || "";
    const status = sp.get("status")?.trim() || "";
    const search = sp.get("search")?.trim() || "";
    const date = sp.get("date")?.trim() || "";
    const daily = sp.get("daily")?.trim() || "";
    const featured = sp.get("featured")?.trim() || "";
    const sort = sp.get("sort")?.trim() || "newest";
    const minUsd = sp.get("minUsd") ? Number(sp.get("minUsd")) : null;
    const maxUsd = sp.get("maxUsd") ? Number(sp.get("maxUsd")) : null;

    const todayDate = getLocalDateString(0);
    const clauses: string[] = [];
    const params: (string | number)[] = [];

    if (type && type !== "All") {
      clauses.push("gem_type = ?");
      params.push(type);
    }
    if (origin && origin !== "All") {
      clauses.push("origin = ?");
      params.push(origin);
    }
    if (cut && cut !== "All") {
      clauses.push("cut = ?");
      params.push(cut);
    }
    if (cert && cert !== "All") {
      clauses.push("certification = ?");
      params.push(cert);
    }
    if (status && status !== "All") {
      clauses.push("status = ?");
      params.push(status);
    }
    if (daily === "today") {
      clauses.push("(listed_date = ? OR is_daily_arrival = 1)");
      params.push(todayDate);
    } else if (date) {
      clauses.push("listed_date = ?");
      params.push(date);
    }
    if (featured === "1" || featured === "true") {
      clauses.push("is_featured = 1");
    }
    if (minUsd !== null && Number.isFinite(minUsd)) {
      clauses.push("price_usd >= ?");
      params.push(minUsd);
    }
    if (maxUsd !== null && Number.isFinite(maxUsd)) {
      clauses.push("price_usd <= ?");
      params.push(maxUsd);
    }
    if (search) {
      clauses.push(
        "(name LIKE ? OR sku LIKE ? OR gem_type LIKE ? OR origin LIKE ? OR color LIKE ? OR certification LIKE ?)"
      );
      const q = `%${search}%`;
      params.push(q, q, q, q, q, q);
    }

    let orderBy = "listed_date DESC, is_featured DESC, id DESC";
    if (sort === "price_asc") orderBy = "price_usd ASC, id DESC";
    else if (sort === "price_desc") orderBy = "price_usd DESC, id DESC";
    else if (sort === "carat_desc") orderBy = "carat DESC, id DESC";

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const gems = toPlainList<GemRecord>(
      db.prepare(`SELECT * FROM gems ${whereSql} ORDER BY ${orderBy}`).all(...params)
    );

    const typeRows = toPlainList<{ gem_type: string; cnt: number }>(
      db
        .prepare("SELECT gem_type, COUNT(*) as cnt FROM gems GROUP BY gem_type ORDER BY cnt DESC")
        .all()
    );
    const countsByType: Record<string, number> = {};
    for (const r of typeRows) {
      countsByType[r.gem_type] = r.cnt;
    }

    const todayRow = toPlain<{ cnt: number }>(
      db
        .prepare("SELECT COUNT(*) as cnt FROM gems WHERE listed_date = ?")
        .get(todayDate)
    );

    return NextResponse.json({
      gems,
      countsByType,
      todayDate,
      todayCount: todayRow?.cnt ?? 0,
    });
  } catch (err) {
    console.error("GET /api/gems error:", err);
    return NextResponse.json({ error: "Failed to load gemstones" }, { status: 500 });
  }
}
