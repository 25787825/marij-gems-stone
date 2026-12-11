import { getDb, toPlain, CurrencyRateCacheRecord } from "@/lib/db";
import {
  SUPPORTED_CURRENCIES,
  FALLBACK_RATES_USD,
  COUNTRY_TO_CURRENCY,
  TIMEZONE_TO_COUNTRY,
  getCurrencyMeta,
  convertUsd,
  formatCurrencyAmount,
} from "@/lib/currency-shared";

export type { CurrencyInfo } from "@/lib/currency-shared";
export {
  SUPPORTED_CURRENCIES,
  FALLBACK_RATES_USD,
  COUNTRY_TO_CURRENCY,
  TIMEZONE_TO_COUNTRY,
  getCurrencyMeta,
  convertUsd,
  formatCurrencyAmount,
};

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

function sanitizeRates(raw: Record<string, number>): Record<string, number> {
  const merged: Record<string, number> = { ...FALLBACK_RATES_USD };
  for (const c of SUPPORTED_CURRENCIES) {
    const val = raw[c.code];
    if (typeof val === "number" && Number.isFinite(val) && val > 0) {
      merged[c.code] = val;
    }
  }
  merged.USD = 1;
  return merged;
}

export async function getLiveExchangeRates(forceRefresh = false): Promise<{
  base: string;
  rates: Record<string, number>;
  source: string;
  updatedAt: string;
}> {
  const db = getDb();
  const cached = toPlain<CurrencyRateCacheRecord>(
    db.prepare("SELECT * FROM currency_rates WHERE base_code = 'USD'").get()
  );

  if (cached && !forceRefresh) {
    const age = Date.now() - new Date(cached.updated_at).getTime();
    if (age < CACHE_TTL_MS) {
      try {
        const parsed = JSON.parse(cached.rates_json) as Record<string, number>;
        return {
          base: "USD",
          rates: sanitizeRates(parsed),
          source: cached.source,
          updatedAt: cached.updated_at,
        };
      } catch {
        // Re-fetch if cache corrupted
      }
    }
  }

  let liveRates: Record<string, number> | null = null;
  let sourceName = "Google / Live FX Reference";

  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      signal: AbortSignal.timeout(4500),
      cache: "no-store",
    });
    if (res.ok) {
      const json = (await res.json()) as { result?: string; rates?: Record<string, number> };
      if (json.rates && typeof json.rates.PKR === "number") {
        liveRates = sanitizeRates(json.rates);
        sourceName = "Live Market FX (Open ER-API)";
      }
    }
  } catch {
    // Fallback to second provider
  }

  if (!liveRates) {
    try {
      const res2 = await fetch(
        "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json",
        {
          signal: AbortSignal.timeout(4500),
          cache: "no-store",
        }
      );
      if (res2.ok) {
        const json2 = (await res2.json()) as { usd?: Record<string, number> };
        if (json2.usd) {
          const upperMap: Record<string, number> = {};
          for (const [k, v] of Object.entries(json2.usd)) {
            upperMap[k.toUpperCase()] = v;
          }
          liveRates = sanitizeRates(upperMap);
          sourceName = "Live Market FX (Currency CDN)";
        }
      }
    } catch {
      // Fallback to offline reference rates
    }
  }

  const finalRates = liveRates ?? { ...FALLBACK_RATES_USD };
  if (!liveRates && cached) {
    try {
      const parsed = JSON.parse(cached.rates_json) as Record<string, number>;
      return {
        base: "USD",
        rates: sanitizeRates(parsed),
        source: `${cached.source} (Cached)`,
        updatedAt: cached.updated_at,
      };
    } catch {
      // Use fallback
    }
  }

  const updatedAt = new Date().toISOString();
  if (!liveRates) {
    sourceName = "Built-in Market Reference Rates";
  }

  db.prepare(
    `INSERT INTO currency_rates (base_code, rates_json, source, updated_at)
     VALUES ('USD', ?, ?, ?)
     ON CONFLICT(base_code) DO UPDATE SET
       rates_json = excluded.rates_json,
       source = excluded.source,
       updated_at = excluded.updated_at`
  ).run(JSON.stringify(finalRates), sourceName, updatedAt);

  return {
    base: "USD",
    rates: finalRates,
    source: sourceName,
    updatedAt,
  };
}
