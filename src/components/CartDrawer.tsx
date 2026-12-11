"use client";

import React from "react";
import Link from "next/link";
import { X, ShoppingBag, Trash2, ArrowRight, ShieldCheck, PhoneCall } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import {
  FREE_SHIPPING_THRESHOLD_USD,
  STANDARD_INSURED_SHIPPING_USD,
  STORE_PHONE,
  buildWhatsAppUrl,
} from "@/lib/constants";

export default function CartDrawer() {
  const { items, drawerOpen, setDrawerOpen, removeItem, updateQty, subtotalUsd } = useCart();
  const { formatPrice, formatUsd, currency } = useCurrency();

  if (!drawerOpen) return null;

  const freeShipping = subtotalUsd >= FREE_SHIPPING_THRESHOLD_USD || subtotalUsd === 0;
  const shippingUsd = freeShipping ? 0 : STANDARD_INSURED_SHIPPING_USD;
  const totalUsd = subtotalUsd + shippingUsd;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => setDrawerOpen(false)}
      />
      <aside className="relative z-10 w-full max-w-md bg-[#0E121A] border-l border-[#C8A45D]/25 h-full flex flex-col shadow-2xl">
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C8A45D]" />
            <h2 className="font-serif-display text-2xl font-semibold text-[#F5F2EB]">
              Your Gemstone Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#171C27] border border-[#C8A45D]/25 flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-[#C8A45D]" />
              </div>
              <p className="text-sm text-gray-300">Your gemstone vault bag is empty.</p>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C8A45D] text-[#0A0C10] text-xs font-semibold tracking-wider uppercase hover:bg-[#E4CA90] transition"
              >
                Explore Vault
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.gemId}
                className="flex gap-3.5 p-3 rounded-xl bg-[#141923] border border-white/10"
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-20 h-20 rounded-lg object-cover border border-[#C8A45D]/20 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#C8A45D]">
                        {item.sku} • {item.gemType}
                      </span>
                      <h3 className="text-sm font-semibold text-[#F5F2EB] truncate">
                        {item.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.gemId)}
                      className="text-gray-500 hover:text-rose-400 transition"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {item.carat} ct • {item.origin} • {item.certification}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold text-[#E4CA90]">
                        {formatPrice(item.priceUsd * item.quantity)}
                      </div>
                      {currency !== "USD" && (
                        <div className="text-[11px] text-gray-500">
                          {formatUsd(item.priceUsd * item.quantity)}
                        </div>
                      )}
                    </div>
                    {item.isUnique ? (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#C8A45D]/15 text-[#E4CA90] border border-[#C8A45D]/30">
                        1-of-1 Collector Piece
                      </span>
                    ) : (
                      <div className="flex items-center gap-2 bg-[#0E121A] rounded-lg border border-white/10 px-2 py-0.5">
                        <button
                          type="button"
                          onClick={() => updateQty(item.gemId, item.quantity - 1)}
                          className="text-xs text-gray-300 hover:text-white px-1"
                        >
                          -
                        </button>
                        <span className="text-xs font-medium w-4 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.gemId, item.quantity + 1)}
                          className="text-xs text-gray-300 hover:text-white px-1"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-white/10 bg-[#0A0C10] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal ({currency})</span>
                <span className="text-[#F5F2EB] font-medium">
                  {formatPrice(subtotalUsd)}
                </span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Insured Armored Shipping</span>
                <span className={freeShipping ? "text-emerald-400 font-medium" : "text-[#F5F2EB]"}>
                  {freeShipping ? "Complimentary" : formatPrice(shippingUsd)}
                </span>
              </div>
              <div className="pt-2 border-t border-white/10 flex justify-between items-baseline">
                <span className="text-sm font-semibold text-[#F5F2EB]">
                  Estimated Total
                </span>
                <div className="text-right">
                  <div className="text-lg font-bold text-[#E4CA90]">
                    {formatPrice(totalUsd)}
                  </div>
                  {currency !== "USD" && (
                    <div className="text-[11px] text-gray-500">
                      Base: {formatUsd(totalUsd)}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-gray-400">
              <ShieldCheck className="w-4 h-4 text-[#C8A45D] shrink-0" />
              <span>
                Need info or custom pricing? Call/WhatsApp{" "}
                <a
                  href={buildWhatsAppUrl("Assalam o Alaikum Marij Gems Stones, I would like information about gemstones in my bag.")}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#E4CA90] underline"
                >
                  {STORE_PHONE}
                </a>
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <Link
                href="/checkout"
                onClick={() => setDrawerOpen(false)}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C8A45D] to-[#A6813B] text-[#0A0C10] font-bold text-sm flex items-center justify-center gap-2 hover:brightness-110 transition"
              >
                Proceed to Online Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={`tel:+923445367494`}
                className="w-full py-2.5 rounded-xl border border-white/15 text-gray-200 text-xs font-medium flex items-center justify-center gap-2 hover:border-[#C8A45D]/50 transition"
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#C8A45D]" />
                Direct Call for Price & Info: {STORE_PHONE}
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
