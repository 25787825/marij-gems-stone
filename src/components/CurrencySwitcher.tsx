"use client";

import React, { useState, useRef, useEffect } from "react";
import { Globe, ChevronDown, RefreshCw, Search, Check } from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";

export default function CurrencySwitcher({ compact = false }: { compact?: boolean }) {
  const {
    currency,
    currencyMeta,
    countryName,
    isAutoDetected,
    currencies,
    setCurrency,
    getRate,
    refreshRates,
    rateSource,
  } = useCurrency();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const filtered = currencies.filter((c) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      c.code.toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q)
    );
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshRates();
    setRefreshing(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2 rounded-full border border-[#C8A45D]/35 bg-[#12161F] text-[#F5F2EB] hover:border-[#C8A45D] transition ${
          compact ? "px-2.5 py-1.5 text-xs" : "px-3.5 py-1.5 text-xs sm:text-sm"
        }`}
        title={`Current currency: ${currencyMeta.name} (${countryName})`}
      >
        <Globe className="w-3.5 h-3.5 text-[#C8A45D]" />
        <span className="font-semibold tracking-wide">{currency}</span>
        <span className="text-[#C8A45D] font-medium hidden sm:inline">
          ({currencyMeta.symbol})
        </span>
        {isAutoDetected && (
          <span className="hidden md:inline-flex items-center rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300 border border-emerald-500/30">
            Auto
          </span>
        )}
        <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[92vw] rounded-2xl border border-[#C8A45D]/30 bg-[#12161F] shadow-2xl shadow-black/80 z-50 overflow-hidden">
          <div className="p-3 border-b border-white/10 bg-[#0D1017]">
            <div className="flex items-center justify-between text-xs text-gray-300 mb-2">
              <span>
                Detected: <strong className="text-[#E4CA90]">{countryName}</strong>
              </span>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-1 text-[11px] text-[#C8A45D] hover:text-[#E4CA90] disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${refreshing ? "animate-spin" : ""}`} />
                Live FX
              </button>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country or currency (PKR, AED, USD...)"
                className="w-full rounded-lg bg-[#171C27] border border-white/10 pl-8 pr-3 py-1.5 text-xs text-[#F5F2EB] placeholder:text-gray-500 focus:outline-none focus:border-[#C8A45D]"
              />
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto divide-y divide-white/5">
            {filtered.map((item) => {
              const active = item.code === currency;
              const rate = getRate(item.code);
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    setCurrency(item.code, true);
                    setOpen(false);
                  }}
                  className={`w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-[#1B2130] transition ${
                    active ? "bg-[#C8A45D]/12" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#F5F2EB]">
                        {item.code}
                      </span>
                      <span className="text-xs text-[#C8A45D]">{item.symbol}</span>
                      <span className="text-xs text-gray-400">{item.country}</span>
                    </div>
                    <div className="text-[11px] text-gray-500">{item.name}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-gray-400 font-mono">
                      {item.code === "USD" ? "1.00" : rate >= 10 ? rate.toFixed(1) : rate.toFixed(3)}
                    </span>
                    {active && <Check className="w-4 h-4 text-[#C8A45D]" />}
                  </div>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="p-4 text-center text-xs text-gray-500">
                No matching currency found.
              </div>
            )}
          </div>

          <div className="px-3 py-2 bg-[#0D1017] border-t border-white/10 text-[10px] text-gray-400 flex items-center justify-between">
            <span>{rateSource}</span>
            <span>1 USD = {getRate(currency).toLocaleString()} {currency}</span>
          </div>
        </div>
      )}
    </div>
  );
}
