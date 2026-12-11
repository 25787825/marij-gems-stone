"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  CurrencyInfo,
  SUPPORTED_CURRENCIES,
  FALLBACK_RATES_USD,
  COUNTRY_TO_CURRENCY,
  TIMEZONE_TO_COUNTRY,
  convertUsd,
  formatCurrencyAmount,
  getCurrencyMeta,
} from "@/lib/currency-shared";

interface CurrencyContextValue {
  currency: string;
  currencyMeta: CurrencyInfo;
  countryName: string;
  isAutoDetected: boolean;
  rates: Record<string, number>;
  rateSource: string;
  updatedAt: string;
  currencies: CurrencyInfo[];
  setCurrency: (code: string, manual?: boolean) => void;
  convertFromUsd: (priceUsd: number) => number;
  formatPrice: (priceUsd: number) => string;
  formatLocalAmount: (amount: number, overrideCode?: string) => string;
  formatUsd: (priceUsd: number) => string;
  getRate: (code?: string) => number;
  refreshRates: () => Promise<void>;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

const STORAGE_CODE_KEY = "marij_currency_code";
const STORAGE_MANUAL_KEY = "marij_currency_manual";
const STORAGE_COUNTRY_KEY = "marij_detected_country";

function detectBrowserLocaleCurrency(): {
  currency: string;
  countryName: string;
} {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TIMEZONE_TO_COUNTRY[tz]) {
      return {
        currency: TIMEZONE_TO_COUNTRY[tz].currency,
        countryName: TIMEZONE_TO_COUNTRY[tz].countryName,
      };
    }

    const locale = navigator.language || "en-US";
    const parts = locale.split("-");
    if (parts.length >= 2) {
      const countryCode = parts[parts.length - 1].toUpperCase();
      const currency = COUNTRY_TO_CURRENCY[countryCode];
      if (currency) {
        const meta = getCurrencyMeta(currency);
        return { currency, countryName: meta.country };
      }
    }
  } catch {
    // Default below
  }
  return { currency: "USD", countryName: "United States" };
}

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<string>("USD");
  const [countryName, setCountryName] = useState<string>("United States");
  const [isAutoDetected, setIsAutoDetected] = useState<boolean>(true);
  const [rates, setRates] = useState<Record<string, number>>(FALLBACK_RATES_USD);
  const [rateSource, setRateSource] = useState<string>("Live Market FX");
  const [updatedAt, setUpdatedAt] = useState<string>("");
  const [currencies, setCurrencies] = useState<CurrencyInfo[]>(SUPPORTED_CURRENCIES);

  const loadRates = useCallback(async (forceRefresh = false) => {
    try {
      const res = await fetch(`/api/currency${forceRefresh ? "?refresh=1" : ""}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        rates?: Record<string, number>;
        source?: string;
        updatedAt?: string;
        currencies?: CurrencyInfo[];
      };
      if (data.rates) setRates(data.rates);
      if (data.source) setRateSource(data.source);
      if (data.updatedAt) setUpdatedAt(data.updatedAt);
      if (data.currencies) setCurrencies(data.currencies);
    } catch {
      // Keep fallback rates
    }
  }, []);

  useEffect(() => {
    void loadRates(false);

    const savedManual = localStorage.getItem(STORAGE_MANUAL_KEY) === "1";
    const savedCode = localStorage.getItem(STORAGE_CODE_KEY);
    const savedCountry = localStorage.getItem(STORAGE_COUNTRY_KEY);

    if (savedManual && savedCode) {
      setCurrencyState(savedCode);
      setCountryName(savedCountry || getCurrencyMeta(savedCode).country);
      setIsAutoDetected(false);
      return;
    }

    const browserGuess = detectBrowserLocaleCurrency();
    setCurrencyState(browserGuess.currency);
    setCountryName(browserGuess.countryName);
    setIsAutoDetected(true);

    // Confirm with server IP geolocation if user hasn't manually overridden
    fetch("/api/currency/detect", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          geo: {
            detected?: boolean;
            currency?: string;
            countryName?: string;
          } | null
        ) => {
          if (localStorage.getItem(STORAGE_MANUAL_KEY) === "1") return;
          if (geo?.detected && geo.currency) {
            setCurrencyState(geo.currency);
            setCountryName(geo.countryName || getCurrencyMeta(geo.currency).country);
            setIsAutoDetected(true);
            localStorage.setItem(STORAGE_CODE_KEY, geo.currency);
            if (geo.countryName) {
              localStorage.setItem(STORAGE_COUNTRY_KEY, geo.countryName);
            }
          }
        }
      )
      .catch(() => {
        // Browser timezone guess already active
      });
  }, [loadRates]);

  const setCurrency = useCallback((code: string, manual = true) => {
    const upper = code.toUpperCase();
    const meta = getCurrencyMeta(upper);
    setCurrencyState(meta.code);
    if (manual) {
      setIsAutoDetected(false);
      localStorage.setItem(STORAGE_MANUAL_KEY, "1");
    }
    localStorage.setItem(STORAGE_CODE_KEY, meta.code);
  }, []);

  const convertFromUsd = useCallback(
    (priceUsd: number) => convertUsd(priceUsd, currency, rates),
    [currency, rates]
  );

  const formatPrice = useCallback(
    (priceUsd: number) => {
      const converted = convertUsd(priceUsd, currency, rates);
      return formatCurrencyAmount(converted, currency);
    },
    [currency, rates]
  );

  const formatLocalAmount = useCallback(
    (amount: number, overrideCode?: string) =>
      formatCurrencyAmount(amount, overrideCode || currency),
    [currency]
  );

  const formatUsd = useCallback(
    (priceUsd: number) => formatCurrencyAmount(priceUsd, "USD"),
    []
  );

  const getRate = useCallback(
    (code?: string) => {
      const c = (code || currency).toUpperCase();
      return rates[c] ?? FALLBACK_RATES_USD[c] ?? 1;
    },
    [currency, rates]
  );

  const refreshRates = useCallback(async () => {
    await loadRates(true);
  }, [loadRates]);

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        currencyMeta: getCurrencyMeta(currency),
        countryName,
        isAutoDetected,
        rates,
        rateSource,
        updatedAt,
        currencies,
        setCurrency,
        convertFromUsd,
        formatPrice,
        formatLocalAmount,
        formatUsd,
        getRate,
        refreshRates,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return ctx;
}
