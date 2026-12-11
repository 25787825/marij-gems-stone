"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Sparkles,
  Calendar,
  ShieldCheck,
  Globe,
  PhoneCall,
  SlidersHorizontal,
  ArrowRight,
  MessageCircle,
  Truck,
  Award,
} from "lucide-react";
import type { GemRecord } from "@/lib/db";
import { useCurrency } from "@/context/CurrencyContext";
import GemCard from "@/components/GemCard";
import {
  GEM_TYPES,
  GEM_ORIGINS,
  GEM_CERTIFICATIONS,
  STORE_NAME,
  STORE_PHONE,
  STORE_PHONE_INTL,
  buildWhatsAppUrl,
} from "@/lib/constants";

export default function StorefrontClient({
  initialGems,
  todayDate,
}: {
  initialGems: GemRecord[];
  todayDate: string;
}) {
  const { currency, countryName, isAutoDetected, rateSource } = useCurrency();

  const [selectedType, setSelectedType] = useState<string>("All");
  const [selectedOrigin, setSelectedOrigin] = useState<string>("All");
  const [selectedCert, setSelectedCert] = useState<string>("All");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [onlyToday, setOnlyToday] = useState<boolean>(false);
  const [search, setSearch] = useState<string>("");
  const [sort, setSort] = useState<string>("newest");

  const dailyGems = useMemo(() => {
    const todays = initialGems.filter(
      (g) => g.listed_date === todayDate || g.is_daily_arrival === 1
    );
    return todays.slice(0, 6);
  }, [initialGems, todayDate]);

  const countsByType = useMemo(() => {
    const counts: Record<string, number> = { All: initialGems.length };
    for (const gem of initialGems) {
      counts[gem.gem_type] = (counts[gem.gem_type] || 0) + 1;
    }
    return counts;
  }, [initialGems]);

  const activeTypes = useMemo(() => {
    const present = new Set(initialGems.map((g) => g.gem_type));
    const ordered = GEM_TYPES.filter((t) => present.has(t));
    return ["All", ...ordered];
  }, [initialGems]);

  const filteredGems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialGems.filter((g) => {
      if (selectedType !== "All" && g.gem_type !== selectedType) return false;
      if (selectedOrigin !== "All" && g.origin !== selectedOrigin) return false;
      if (selectedCert !== "All" && g.certification !== selectedCert) return false;
      if (selectedStatus !== "All" && g.status !== selectedStatus) return false;
      if (onlyToday && g.listed_date !== todayDate) return false;
      if (q) {
        const hay = `${g.name} ${g.sku} ${g.gem_type} ${g.origin} ${g.color} ${g.certification}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === "price_asc") {
      return [...list].sort((a, b) => a.price_usd - b.price_usd);
    }
    if (sort === "price_desc") {
      return [...list].sort((a, b) => b.price_usd - a.price_usd);
    }
    if (sort === "carat_desc") {
      return [...list].sort((a, b) => b.carat - a.carat);
    }
    return [...list].sort((a, b) => {
      if (b.listed_date !== a.listed_date) {
        return b.listed_date.localeCompare(a.listed_date);
      }
      return b.id - a.id;
    });
  }, [
    initialGems,
    selectedType,
    selectedOrigin,
    selectedCert,
    selectedStatus,
    onlyToday,
    todayDate,
    search,
    sort,
  ]);

  const resetFilters = () => {
    setSelectedType("All");
    setSelectedOrigin("All");
    setSelectedCert("All");
    setSelectedStatus("All");
    setOnlyToday(false);
    setSearch("");
    setSort("newest");
  };

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0">
          <img
            src="/images/gems/hero-vault.jpg"
            alt="Marij Gems Stones Vault Collection"
            className="w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0C10] via-[#0A0C10]/85 to-[#0A0C10]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0C10] via-transparent to-[#0A0C10]/50" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-16 md:py-24">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-[#12161F]/90 border border-[#C8A45D]/40 px-4 py-1.5 text-xs text-[#E4CA90]">
              <Globe className="w-3.5 h-3.5 text-[#C8A45D]" />
              <span>
                {isAutoDetected ? `Auto-detected ${countryName}` : `Currency: ${currency}`} • Live Pricing in{" "}
                <strong>{currency}</strong>
              </span>
              <span className="text-gray-500">•</span>
              <span className="text-gray-300">{rateSource}</span>
            </div>

            <h1 className="font-serif-display text-4xl sm:text-6xl font-bold leading-[1.06] tracking-tight text-[#F5F2EB]">
              <span className="gold-gradient-text">{STORE_NAME}</span>
              <br />
              Rare Natural Stones & Daily Vault Arrivals
            </h1>

            <p className="text-base sm:text-lg text-gray-300 leading-relaxed max-w-xl">
              Discover certified Swat & Colombian emeralds, Burmese pigeon-blood rubies, Ceylon sapphires, diamonds, and collector gems. Order online or reserve a private viewing—with live currency conversion tailored to your country.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#vault-catalog"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C8A45D] to-[#A6813B] px-6 py-3.5 text-sm font-bold text-[#0A0C10] shadow-lg shadow-[#C8A45D]/20 hover:brightness-110 transition"
              >
                Explore Gemstone Vault
                <ArrowRight className="w-4 h-4" />
              </a>

              <Link
                href="/booking"
                className="inline-flex items-center gap-2 rounded-full border border-[#C8A45D]/50 bg-[#12161F]/85 px-6 py-3.5 text-sm font-semibold text-[#E4CA90] hover:bg-[#C8A45D]/15 transition"
              >
                <Calendar className="w-4 h-4" />
                Book Private Viewing
              </Link>

              <a
                href={`tel:${STORE_PHONE_INTL}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#12161F]/80 px-5 py-3.5 text-sm font-semibold text-white hover:border-[#C8A45D] transition"
              >
                <PhoneCall className="w-4 h-4 text-[#C8A45D]" />
                {STORE_PHONE}
              </a>
            </div>

            <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-white/10">
              <div>
                <div className="text-xl font-bold text-[#E4CA90]">{initialGems.length}+</div>
                <div className="text-xs text-gray-400">Curated Vault Stones</div>
              </div>
              <div>
                <div className="text-xl font-bold text-[#E4CA90]">{dailyGems.length}</div>
                <div className="text-xs text-gray-400">Today&apos;s Daily Listings</div>
              </div>
              <div>
                <div className="text-xl font-bold text-[#E4CA90]">36+</div>
                <div className="text-xs text-gray-400">Auto Live Currencies</div>
              </div>
              <div>
                <div className="text-xl font-bold text-[#E4CA90]">{STORE_PHONE}</div>
                <div className="text-xs text-gray-400">Info & Best Price Line</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Today's Daily Gem Arrivals */}
      <section id="daily-arrivals" className="max-w-7xl mx-auto px-4 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A45D]">
              <Sparkles className="w-3.5 h-3.5" />
              Updated Daily • {todayDate}
            </div>
            <h2 className="mt-1 font-serif-display text-3xl sm:text-4xl font-bold text-[#F5F2EB]">
              Today&apos;s Fresh Gemstone Listings
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setOnlyToday(true);
                document.getElementById("vault-catalog")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="text-xs font-semibold text-[#E4CA90] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              Filter Catalog by Today&apos;s Date
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {dailyGems.map((gem) => (
            <GemCard key={gem.id} gem={gem} todayDate={todayDate} />
          ))}
        </div>
      </section>

      {/* Main Filterable Vault Catalog */}
      <section id="vault-catalog" className="max-w-7xl mx-auto px-4 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A45D]">
              Complete Gemstone Collection
            </div>
            <h2 className="mt-1 font-serif-display text-3xl sm:text-4xl font-bold text-[#F5F2EB]">
              Explore All Gemstone Types
            </h2>
          </div>

          <a
            href={buildWhatsAppUrl(
              "Assalam o Alaikum Marij Gems Stones, I am looking for a specific gemstone and would like pricing info."
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-500/35 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition self-start md:self-auto"
          >
            <MessageCircle className="w-4 h-4" />
            Can&apos;t find a stone? WhatsApp {STORE_PHONE}
          </a>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {activeTypes.map((type) => {
            const active = selectedType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold border transition ${
                  active
                    ? "bg-[#C8A45D] text-[#0A0C10] border-[#C8A45D]"
                    : "bg-[#12161F] text-gray-300 border-white/10 hover:border-[#C8A45D]/50"
                }`}
              >
                {type}{" "}
                <span className={active ? "opacity-75" : "text-gray-500"}>
                  ({countsByType[type] || 0})
                </span>
              </button>
            );
          })}
        </div>

        {/* Filter Bar */}
        <div className="rounded-2xl bg-[#12161F] border border-white/10 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-center">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, SKU (MGS-...), origin, color..."
              className="w-full rounded-xl bg-[#0A0C10] border border-white/10 pl-10 pr-3 py-2.5 text-xs sm:text-sm text-[#F5F2EB] placeholder:text-gray-500 focus:outline-none focus:border-[#C8A45D]"
            />
          </div>

          <select
            value={selectedOrigin}
            onChange={(e) => setSelectedOrigin(e.target.value)}
            className="rounded-xl bg-[#0A0C10] border border-white/10 px-3 py-2.5 text-xs sm:text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C8A45D]"
          >
            <option value="All">All Origins</option>
            {GEM_ORIGINS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            value={selectedCert}
            onChange={(e) => setSelectedCert(e.target.value)}
            className="rounded-xl bg-[#0A0C10] border border-white/10 px-3 py-2.5 text-xs sm:text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C8A45D]"
          >
            <option value="All">All Labs / Certs</option>
            {GEM_CERTIFICATIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-xl bg-[#0A0C10] border border-white/10 px-3 py-2.5 text-xs sm:text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C8A45D]"
          >
            <option value="All">All Availability</option>
            <option value="available">Available Only</option>
            <option value="reserved">Reserved</option>
            <option value="sold">Sold</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl bg-[#0A0C10] border border-white/10 px-3 py-2.5 text-xs sm:text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C8A45D]"
          >
            <option value="newest">Newest Listed</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="carat_desc">Carat: Highest First</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#C8A45D]" />
              Showing <strong className="text-[#F5F2EB]">{filteredGems.length}</strong> gemstone(s) in{" "}
              <strong className="text-[#E4CA90]">{currency}</strong>
            </span>
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-gray-300">
              <input
                type="checkbox"
                checked={onlyToday}
                onChange={(e) => setOnlyToday(e.target.checked)}
                className="accent-[#C8A45D]"
              />
              Today&apos;s listings only
            </label>
          </div>
          {(selectedType !== "All" ||
            selectedOrigin !== "All" ||
            selectedCert !== "All" ||
            selectedStatus !== "All" ||
            onlyToday ||
            search) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[#C8A45D] hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>

        {filteredGems.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#12161F] p-12 text-center space-y-3">
            <p className="text-gray-300">No gemstones match your current filters.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2 rounded-full bg-[#C8A45D] text-[#0A0C10] text-xs font-bold"
            >
              Show All Gemstones
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredGems.map((gem) => (
              <GemCard key={gem.id} gem={gem} todayDate={todayDate} />
            ))}
          </div>
        )}
      </section>

      {/* Trust & Services Strip */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="rounded-3xl bg-gradient-to-br from-[#141925] to-[#0D1017] border border-[#C8A45D]/25 p-8 md:p-10 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="space-y-2">
            <Award className="w-6 h-6 text-[#C8A45D]" />
            <h3 className="font-serif-display text-xl font-semibold text-[#F5F2EB]">
              Lab Certified Authenticity
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Every investment stone includes transparent origin disclosure and GIA, GRS, SSEF, IGI, or local gemological lab verification.
            </p>
          </div>
          <div className="space-y-2">
            <Globe className="w-6 h-6 text-[#C8A45D]" />
            <h3 className="font-serif-display text-xl font-semibold text-[#F5F2EB]">
              Automatic Local Currency
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Prices automatically adjust to your country&apos;s currency using live market FX rates—switch manually to 36+ currencies anytime.
            </p>
          </div>
          <div className="space-y-2">
            <Truck className="w-6 h-6 text-[#C8A45D]" />
            <h3 className="font-serif-display text-xl font-semibold text-[#F5F2EB]">
              Insured Delivery & COD
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Order directly online via Cash on Delivery or Bank Transfer with insured dispatch and live tracking code.
            </p>
          </div>
          <div className="space-y-2">
            <ShieldCheck className="w-6 h-6 text-[#C8A45D]" />
            <h3 className="font-serif-display text-xl font-semibold text-[#F5F2EB]">
              Direct Concierge: {STORE_PHONE}
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Call or WhatsApp{" "}
              <a href={`tel:${STORE_PHONE_INTL}`} className="text-[#E4CA90] font-semibold underline">
                {STORE_PHONE}
              </a>{" "}
              for live HD stone videos, wholesale inquiries, and best prices.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
