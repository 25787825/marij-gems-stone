import React from "react";
import { getDb, toPlainList, getLocalDateString, GemRecord } from "@/lib/db";
import StorefrontClient from "@/components/StorefrontClient";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const db = getDb();
  const todayDate = getLocalDateString(0);
  const gems = toPlainList<GemRecord>(
    db
      .prepare("SELECT * FROM gems ORDER BY listed_date DESC, is_featured DESC, id DESC")
      .all()
  );

  return <StorefrontClient initialGems={gems} todayDate={todayDate} />;
}
