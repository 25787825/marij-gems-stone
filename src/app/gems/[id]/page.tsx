import React from "react";
import { notFound } from "next/navigation";
import { getDb, toPlain, toPlainList, getLocalDateString, GemRecord } from "@/lib/db";
import GemDetailClient from "@/components/GemDetailClient";

export const dynamic = "force-dynamic";

export default async function GemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = getDb();
  const numericId = Number(id);
  const gem = Number.isInteger(numericId)
    ? toPlain<GemRecord>(db.prepare("SELECT * FROM gems WHERE id = ?").get(numericId))
    : toPlain<GemRecord>(db.prepare("SELECT * FROM gems WHERE sku = ?").get(id));

  if (!gem) {
    notFound();
  }

  const related = toPlainList<GemRecord>(
    db
      .prepare(
        "SELECT * FROM gems WHERE id != ? AND (gem_type = ? OR is_featured = 1) ORDER BY CASE WHEN gem_type = ? THEN 0 ELSE 1 END, id DESC LIMIT 4"
      )
      .all(gem.id, gem.gem_type, gem.gem_type)
  );

  return (
    <GemDetailClient
      gem={gem}
      related={related}
      todayDate={getLocalDateString(0)}
    />
  );
}
