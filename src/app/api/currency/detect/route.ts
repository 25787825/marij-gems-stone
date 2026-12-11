import { NextRequest, NextResponse } from "next/server";
import { COUNTRY_TO_CURRENCY, SUPPORTED_CURRENCIES } from "@/lib/currency";

export const dynamic = "force-dynamic";

function resolveCountry(countryCode: string | null | undefined, countryName?: string | null) {
  if (!countryCode) return null;
  const upper = countryCode.trim().toUpperCase();
  const currency = COUNTRY_TO_CURRENCY[upper] ?? "USD";
  const meta = SUPPORTED_CURRENCIES.find((c) => c.code === currency);
  return {
    countryCode: upper,
    countryName: countryName || meta?.country || upper,
    currency,
  };
}

export async function GET(request: NextRequest) {
  try {
    const cfCountry = request.headers.get("cf-ipcountry") || request.headers.get("x-vercel-ip-country");
    if (cfCountry && cfCountry !== "XX" && cfCountry !== "T1") {
      const resolved = resolveCountry(cfCountry);
      if (resolved) {
        return NextResponse.json({ detected: true, method: "header", ...resolved });
      }
    }

    const forwarded = request.headers.get("x-forwarded-for");
    const clientIp = forwarded ? forwarded.split(",")[0].trim() : "";
    const isPrivateIp =
      !clientIp ||
      clientIp === "127.0.0.1" ||
      clientIp === "::1" ||
      clientIp.startsWith("192.168.") ||
      clientIp.startsWith("10.");

    const url = isPrivateIp
      ? "https://ipwho.is/"
      : `https://ipwho.is/${encodeURIComponent(clientIp)}`;

    const res = await fetch(url, {
      signal: AbortSignal.timeout(2500),
      cache: "no-store",
    });

    if (res.ok) {
      const json = (await res.json()) as {
        success?: boolean;
        country_code?: string;
        country?: string;
      };
      if (json.success !== false && json.country_code) {
        const resolved = resolveCountry(json.country_code, json.country);
        if (resolved) {
          return NextResponse.json({ detected: true, method: "ip", ...resolved });
        }
      }
    }
  } catch {
    // Client falls back to browser timezone/locale detection
  }

  return NextResponse.json({ detected: false });
}
