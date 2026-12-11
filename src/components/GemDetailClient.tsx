"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShoppingBag,
  Calendar,
  Check,
  PhoneCall,
  MessageCircle,
  ShieldCheck,
  Award,
  Sparkles,
  Globe,
} from "lucide-react";
import type { GemRecord } from "@/lib/db";
import { useCurrency } from "@/context/CurrencyContext";
import { useCart } from "@/context/CartContext";
import CurrencySwitcher from "@/components/CurrencySwitcher";
import GemCard from "@/components/GemCard";
import {
  STORE_PHONE,
  STORE_PHONE_INTL,
  buildWhatsAppUrl,
} from "@/lib/constants";

export default function GemDetailClient({
  gem,
  related,
  todayDate,
}: {
  gem: GemRecord;
  related: GemRecord[];
  todayDate: string;
}) {
  const { currency, formatPrice, formatUsd, getRate, rateSource } = useCurrency();
  const { addItem, isInCart } = useCart();

  const inCart = isInCart(gem.id);
  const isAvailable = gem.status === "available" && gem.stock_qty > 0;
  const isToday = gem.listed_date === todayDate;

  const specs = [
    { label: "SKU Reference", value: gem.sku },
    { label: "Gemstone Type", value: gem.gem_type },
    { label: "Carat Weight", value: `${gem.carat} ct` },
    { label: "Cut & Shape", value: gem.cut },
    { label: "Clarity Grade", value: gem.clarity },
    { label: "Color", value: gem.color },
    { label: "Geographic Origin", value: gem.origin },
    { label: "Treatment", value: gem.treatment },
    { label: "Lab Certification", value: gem.certification },
    { label: "Dimensions", value: gem.dimensions || "Standard Proportions" },
    { label: "Vault Listed Date", value: gem.listed_date },
    {
      label: "Availability",
      value:
        gem.is_unique === 1
          ? `1-of-1 Collector Piece (${gem.status})`
          : `${gem.stock_qty} in Vault (${gem.status})`,
    },
  ];

  const whatsAppMsg = `Assalam o Alaikum Marij Gems Stones, I would like information and best price for ${gem.name} (SKU: ${gem.sku}, ${gem.carat} ct, ${gem.origin}).`;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 space-y-14">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs sm:text-sm text-gray-300 hover:text-[#E4CA90] transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Gemstone Vault
        </Link>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span>View price in:</span>
          <CurrencySwitcher compact />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Studio Image */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square rounded-3xl overflow-hidden border border-[#C8A45D]/30 bg-[#080A0E] shadow-2xl">
            <img
              src={gem.image_url}
              alt={gem.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              {isToday && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#C8A45D] text-[#0A0C10] px-3 py-1 text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  Listed Today
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/75 border border-white/15 px-3 py-1 text-xs font-semibold text-white">
                <Award className="w-3.5 h-3.5 text-[#C8A45D]" />
                {gem.certification} Certified
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#12161F] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C8A45D]" />
              <span>Natural Gemological Authenticity Guarantee</span>
            </div>
            <span className="text-gray-400">Insured Worldwide Dispatch</span>
          </div>
        </div>

        {/* Details & Purchase Actions */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#C8A45D] font-semibold">
              <span>{gem.gem_type}</span>
              <span>•</span>
              <span>{gem.origin}</span>
              <span>•</span>
              <span className="font-mono">{gem.sku}</span>
            </div>

            <h1 className="mt-2 font-serif-display text-3xl sm:text-5xl font-bold text-[#F5F2EB] leading-tight">
              {gem.name}
            </h1>

            <p className="mt-3 text-sm sm:text-base text-gray-300 leading-relaxed">
              {gem.description ||
                `Authentic natural ${gem.gem_type} sourced from ${gem.origin}, precision faceted in ${gem.cut} with ${gem.clarity} clarity.`}
            </p>
          </div>

          {/* Live Currency Price Box */}
          <div className="rounded-2xl bg-gradient-to-br from-[#161B26] to-[#10131B] border border-[#C8A45D]/35 p-5 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs uppercase tracking-wider text-gray-400">
                  Live Price ({currency})
                </div>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="text-3xl sm:text-4xl font-bold text-[#E4CA90]">
                    {formatPrice(gem.price_usd)}
                  </span>
                  {gem.compare_at_usd && gem.compare_at_usd > gem.price_usd && (
                    <span className="text-base text-gray-500 line-through">
                      {formatPrice(gem.compare_at_usd)}
                    </span>
                  )}
                </div>
                {currency !== "USD" && (
                  <div className="mt-1 text-xs text-gray-400">
                    Base Valuation: {formatUsd(gem.price_usd)} • Rate: 1 USD ={" "}
                    {getRate(currency).toLocaleString()} {currency}
                  </div>
                )}
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider border ${
                  gem.status === "available"
                    ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/35"
                    : gem.status === "reserved"
                    ? "bg-amber-500/15 text-amber-300 border-amber-500/35"
                    : "bg-rose-500/15 text-rose-300 border-rose-500/35"
                }`}
              >
                {gem.status}
              </span>
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center gap-2 text-[11px] text-gray-400">
              <Globe className="w-3.5 h-3.5 text-[#C8A45D]" />
              <span>Converted automatically via {rateSource}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!isAvailable || inCart}
                onClick={() => addItem(gem)}
                className={`py-3.5 px-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition ${
                  inCart
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    : isAvailable
                    ? "bg-gradient-to-r from-[#C8A45D] to-[#A6813B] text-[#0A0C10] hover:brightness-110 shadow-lg shadow-[#C8A45D]/15"
                    : "bg-white/5 text-gray-500 cursor-not-allowed border border-white/10"
                }`}
              >
                {inCart ? (
                  <>
                    <Check className="w-4 h-4" />
                    Added to Order Bag
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    {isAvailable ? "Order Online Now" : `Currently ${gem.status}`}
                  </>
                )}
              </button>

              <Link
                href={`/booking?gemId=${gem.id}`}
                className="py-3.5 px-5 rounded-xl border border-[#C8A45D]/50 text-[#E4CA90] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#C8A45D]/15 transition"
              >
                <Calendar className="w-4 h-4" />
                Reserve / Book Viewing
              </Link>
            </div>

            {/* Contact for Info & Price */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={buildWhatsAppUrl(whatsAppMsg)}
                target="_blank"
                rel="noreferrer"
                className="py-3 px-4 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/30 text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp for Info & Video: {STORE_PHONE}
              </a>
              <a
                href={`tel:${STORE_PHONE_INTL}`}
                className="py-3 px-4 rounded-xl bg-white/5 border border-white/15 text-gray-200 hover:border-[#C8A45D]/50 text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <PhoneCall className="w-4 h-4 text-[#C8A45D]" />
                Call Directly: {STORE_PHONE}
              </a>
            </div>
          </div>

          {/* Gemological Specs Table */}
          <div className="rounded-2xl bg-[#12161F] border border-white/10 overflow-hidden">
            <div className="px-5 py-3 border-b border-white/10 text-xs font-semibold uppercase tracking-[0.18em] text-[#C8A45D]">
              Gemological Dossier & Specifications
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-white/5">
              {specs.map((spec) => (
                <div key={spec.label} className="bg-[#12161F] px-5 py-3">
                  <div className="text-[11px] text-gray-500 uppercase tracking-wider">
                    {spec.label}
                  </div>
                  <div className="text-sm font-medium text-[#F5F2EB] mt-0.5">
                    {spec.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Related Stones */}
      {related.length > 0 && (
        <section className="space-y-6 pt-6 border-t border-white/10">
          <h2 className="font-serif-display text-3xl font-bold text-[#F5F2EB]">
            Comparable Vault Gemstones
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <GemCard key={item.id} gem={item} todayDate={todayDate} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
