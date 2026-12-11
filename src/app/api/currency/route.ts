import { NextRequest, NextResponse } from "next/server";
import { getLiveExchangeRates, SUPPORTED_CURRENCIES } from "@/lib/currency";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const refresh = request.nextUrl.searchParams.get("refresh") === "1";
    const data = await getLiveExchangeRates(refresh);
    return NextResponse.json({
      ...data,
      currencies: SUPPORTED_CURRENCIES,
    });
  } catch (err) {
    console.error("GET /api/currency error:", err);
    return NextResponse.json(
      { error: "Failed to load currency rates" },
      { status: 500 }
    );
  }
}
