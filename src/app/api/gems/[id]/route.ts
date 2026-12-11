import { NextRequest, NextResponse } from "next/server";
import { getDb, toPlain, toPlainList, GemRecord } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const db = getDb();
    const numericId = Number(id);
    const gem = Number.isInteger(numericId)
      ? toPlain<GemRecord>(db.prepare("SELECT * FROM gems WHERE id = ?").get(numericId))
      : toPlain<GemRecord>(db.prepare("SELECT * FROM gems WHERE sku = ?").get(id));

    if (!gem) {
      return NextResponse.json({ error: "Gemstone not found" }, { status: 404 });
    }

    const related = toPlainList<GemRecord>(
      db
        .prepare(
          "SELECT * FROM gems WHERE id != ? AND (gem_type = ? OR is_featured = 1) ORDER BY CASE WHEN gem_type = ? THEN 0 ELSE 1 END, id DESC LIMIT 4"
        )
        .all(gem.id, gem.gem_type, gem.gem_type)
    );

    return NextResponse.json({ gem, related });
  } catch (err) {
    console.error("GET /api/gems/[id] error:", err);
    return NextResponse.json({ error: "Failed to load gemstone" }, { status: 500 });
  }
}
