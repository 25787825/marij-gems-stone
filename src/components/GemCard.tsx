"use client";

import React from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Calendar,
  Check,
  Sparkles,
  Award,
  MessageCircle,
  Eye,
} from "lucide-react";
import type { GemRecord } from "@/lib/db";
import { useCurrency } from "@/context/CurrencyContext";
import { useCart } from "@/context/CartContext";
import { buildWhatsAppUrl, STORE_PHONE } from "@/lib/constants";

export default function GemCard({
  gem,
  todayDate,
}: {
  gem: GemRecord;
  todayDate?: string;
}) {
  const { formatPrice, formatUsd, currency } = useCurrency();
  const { addItem, isInCart } = useCart();

  const inCart = isInCart(gem.id);
  const isAvailable = gem.status === "available" && gem.stock_qty > 0;
  const isToday = Boolean(todayDate && gem.listed_date === todayDate);

  const whatsAppHref = buildWhatsAppUrl(
    `Assalam o Alaikum Marij Gems Stones, I would like information and best price for ${gem.name} (SKU: ${gem.sku}, ${gem.carat} ct).`
  );

  return (
    <div className="luxury-card rounded-2xl overflow-hidden flex flex-col group">
      <Link href={`/gems/${gem.id}`} className="relative aspect-square overflow-hidden bg-[#080A0E]">
        <img
          src={gem.image_url}
          alt={gem.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0C10]/85 via-transparent to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {isToday && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C8A45D] text-[#0A0C10] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow">
                <Sparkles className="w-3 h-3" />
                Listed Today
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 px-2.5 py-0.5 text-[10px] font-medium text-gray-200">
              <Award className="w-3 h-3 text-[#C8A45D]" />
              {gem.certification}
            </span>
          </div>

          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider border backdrop-blur-md ${
              gem.status === "available"
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/35"
                : gem.status === "reserved"
                ? "bg-amber-500/20 text-amber-300 border-amber-500/35"
                : "bg-rose-500/20 text-rose-300 border-rose-500/35"
            }`}
          >
            {gem.status}
          </span>
        </div>

        {/* Bottom image metadata */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-gray-200">
          <span className="font-mono text-[11px] text-[#E4CA90] bg-black/60 px-2 py-0.5 rounded-md border border-[#C8A45D]/25">
            {gem.sku}
          </span>
          <span className="bg-black/60 px-2 py-0.5 rounded-md border border-white/10 font-medium">
            {gem.carat} ct • {gem.cut}
          </span>
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-[11px] text-[#C8A45D] uppercase tracking-wider font-semibold">
          <span>{gem.gem_type}</span>
          <span className="text-gray-400 font-normal">{gem.origin}</span>
        </div>

        <Link
          href={`/gems/${gem.id}`}
          className="mt-1 font-serif-display text-xl font-semibold text-[#F5F2EB] hover:text-[#E4CA90] transition line-clamp-1"
        >
          {gem.name}
        </Link>

        <p className="mt-1 text-xs text-gray-400 line-clamp-1">
          {gem.clarity} • {gem.treatment}
        </p>

        <div className="mt-3 pt-3 border-t border-white/10 flex items-end justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-[#E4CA90]">
                {formatPrice(gem.price_usd)}
              </span>
              {gem.compare_at_usd && gem.compare_at_usd > gem.price_usd && (
                <span className="text-xs text-gray-500 line-through">
                  {formatPrice(gem.compare_at_usd)}
                </span>
              )}
            </div>
            {currency !== "USD" && (
              <div className="text-[11px] text-gray-500">
                Approx. {formatUsd(gem.price_usd)}
              </div>
            )}
          </div>
          <Link
            href={`/gems/${gem.id}`}
            className="inline-flex items-center gap-1 text-xs text-gray-300 hover:text-[#E4CA90] transition"
          >
            <Eye className="w-3.5 h-3.5" />
            Specs
          </Link>
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!isAvailable || inCart}
            onClick={() => addItem(gem)}
            className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              inCart
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                : isAvailable
                ? "bg-[#C8A45D] text-[#0A0C10] hover:bg-[#E4CA90]"
                : "bg-white/5 text-gray-500 cursor-not-allowed border border-white/10"
            }`}
          >
            {inCart ? (
              <>
                <Check className="w-3.5 h-3.5" />
                In Bag
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                {isAvailable ? "Order Online" : gem.status}
              </>
            )}
          </button>

          <Link
            href={`/booking?gemId=${gem.id}`}
            className="py-2 px-3 rounded-xl border border-[#C8A45D]/35 text-xs font-semibold text-[#E4CA90] hover:bg-[#C8A45D]/15 flex items-center justify-center gap-1.5 transition"
          >
            <Calendar className="w-3.5 h-3.5" />
            Book View
          </Link>
        </div>

        <a
          href={whatsAppHref}
          target="_blank"
          rel="noreferrer"
          className="mt-2 py-1.5 px-3 rounded-lg bg-white/5 hover:bg-emerald-500/15 border border-white/10 hover:border-emerald-500/35 text-[11px] text-gray-300 hover:text-emerald-300 flex items-center justify-center gap-1.5 transition"
        >
          <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
          Info & Price: {STORE_PHONE}
        </a>
      </div>
    </div>
  );
}
