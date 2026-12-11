"use client";

import React, { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Package,
  Calendar,
  PhoneCall,
  CheckCircle2,
  Clock,
  Truck,
} from "lucide-react";
import type { OrderRecord, OrderItemRecord, BookingRecord } from "@/lib/db";
import { useCurrency } from "@/context/CurrencyContext";
import { STORE_PHONE, STORE_PHONE_INTL } from "@/lib/constants";

function TrackContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";
  const { formatLocalAmount, formatUsd } = useCurrency();

  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    kind: "order" | "booking";
    order?: OrderRecord;
    items?: OrderItemRecord[];
    booking?: BookingRecord;
  } | null>(null);

  const performLookup = useCallback(async (targetCode: string) => {
    const trimmed = targetCode.trim();
    if (!trimmed) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/track?code=${encodeURIComponent(trimmed)}`, {
        cache: "no-store",
      });
      const data = (await res.json()) as {
        error?: string;
        kind?: "order" | "booking";
        order?: OrderRecord;
        items?: OrderItemRecord[];
        booking?: BookingRecord;
      };
      if (!res.ok || !data.kind) {
        setResult(null);
        setError(data.error || "Reference not found.");
      } else {
        setResult({
          kind: data.kind,
          order: data.order,
          items: data.items,
          booking: data.booking,
        });
      }
    } catch {
      setError("Unable to look up status right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      void performLookup(initialCode);
    }
  }, [initialCode, performLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void performLookup(code);
  };

  const orderSteps = ["pending", "confirmed", "processing", "shipped", "delivered"];

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
      <div className="text-center space-y-2">
        <div className="text-xs uppercase tracking-[0.2em] text-[#C8A45D] font-semibold">
          Marij Gems Stones Client Portal
        </div>
        <h1 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#F5F2EB]">
          Track Your Order or Viewing Booking
        </h1>
        <p className="text-sm text-gray-400">
          Enter your Order Number (e.g. <span className="font-mono text-[#E4CA90]">ORD-...</span>) or Booking Code (<span className="font-mono text-[#E4CA90]">BKG-...</span>).
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row gap-3 rounded-2xl bg-[#12161F] border border-[#C8A45D]/30 p-3"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter ORD-... or BKG-..."
            className="w-full rounded-xl bg-[#0A0C10] border border-white/10 pl-10 pr-4 py-3 text-sm text-white uppercase font-mono focus:outline-none focus:border-[#C8A45D]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#C8A45D] to-[#A6813B] text-[#0A0C10] font-bold text-sm hover:brightness-110 transition"
        >
          {loading ? "Checking..." : "Check Status"}
        </button>
      </form>

      {error && (
        <div className="rounded-2xl bg-rose-500/15 border border-rose-500/35 p-4 text-sm text-rose-300 text-center">
          {error}
        </div>
      )}

      {result?.kind === "order" && result.order && (
        <div className="rounded-3xl bg-[#12161F] border border-[#C8A45D]/35 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <Package className="w-6 h-6 text-[#C8A45D]" />
              <div>
                <div className="text-xs text-gray-400">Order Reference</div>
                <div className="font-mono text-xl font-bold text-[#E4CA90]">
                  {result.order.order_number}
                </div>
              </div>
            </div>
            <span className="rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider bg-[#C8A45D]/15 text-[#E4CA90] border border-[#C8A45D]/40">
              Status: {result.order.status}
            </span>
          </div>

          {result.order.status !== "cancelled" && (
            <div className="grid grid-cols-5 gap-2">
              {orderSteps.map((st, idx) => {
                const currentIdx = orderSteps.indexOf(result.order!.status);
                const done = idx <= currentIdx;
                return (
                  <div key={st} className="text-center space-y-1.5">
                    <div
                      className={`h-2 rounded-full ${
                        done ? "bg-[#C8A45D]" : "bg-white/10"
                      }`}
                    />
                    <div
                      className={`text-[11px] capitalize ${
                        done ? "text-[#E4CA90] font-semibold" : "text-gray-500"
                      }`}
                    >
                      {st}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl bg-[#0A0C10] p-4 border border-white/10 space-y-1">
              <div className="text-xs text-gray-500">Customer & Destination</div>
              <div className="font-semibold text-white">{result.order.customer_name}</div>
              <div className="text-xs text-gray-400">
                {result.order.shipping_address}, {result.order.city}, {result.order.country}
              </div>
            </div>
            <div className="rounded-xl bg-[#0A0C10] p-4 border border-white/10 space-y-1">
              <div className="text-xs text-gray-500">Total & Payment</div>
              <div className="font-bold text-[#E4CA90]">
                {formatLocalAmount(result.order.total_local, result.order.currency_code)}
              </div>
              <div className="text-xs text-gray-400">
                {formatUsd(result.order.total_usd)} •{" "}
                {result.order.payment_method === "cod" ? "Cash on Delivery" : "Bank Transfer"} (
                {result.order.payment_status})
              </div>
            </div>
          </div>

          {result.items && result.items.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs uppercase tracking-wider text-gray-400">Items</div>
              {result.items.map((it) => (
                <div
                  key={it.id}
                  className="flex items-center justify-between rounded-xl bg-[#0A0C10] p-3 border border-white/5"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={it.image_url}
                      alt={it.gem_name}
                      className="w-11 h-11 rounded-lg object-cover"
                    />
                    <div>
                      <div className="text-sm font-medium text-white">{it.gem_name}</div>
                      <div className="text-xs text-gray-400">
                        {it.gem_sku} • {it.carat} ct × {it.quantity}
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-[#E4CA90]">
                    {formatLocalAmount(
                      it.unit_price_local * it.quantity,
                      result.order!.currency_code
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {result.order.admin_notes && (
            <div className="rounded-xl bg-[#C8A45D]/10 border border-[#C8A45D]/30 p-3.5 text-xs text-[#E4CA90]">
              <strong>Concierge Update:</strong> {result.order.admin_notes}
            </div>
          )}
        </div>
      )}

      {result?.kind === "booking" && result.booking && (
        <div className="rounded-3xl bg-[#12161F] border border-[#C8A45D]/35 p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-6 h-6 text-[#C8A45D]" />
              <div>
                <div className="text-xs text-gray-400">Booking Reference</div>
                <div className="font-mono text-xl font-bold text-[#E4CA90]">
                  {result.booking.booking_code}
                </div>
              </div>
            </div>
            <span className="rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider bg-[#C8A45D]/15 text-[#E4CA90] border border-[#C8A45D]/40">
              {result.booking.status}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl bg-[#0A0C10] p-4 border border-white/10 space-y-1">
              <div className="text-xs text-gray-500">Appointment</div>
              <div className="font-semibold text-white flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#C8A45D]" />
                {result.booking.preferred_date} at {result.booking.preferred_time}
              </div>
              <div className="text-xs text-gray-400 capitalize">
                {result.booking.booking_type.replace("_", " ")}
              </div>
            </div>
            <div className="rounded-xl bg-[#0A0C10] p-4 border border-white/10 space-y-1">
              <div className="text-xs text-gray-500">Stone / Inquiry</div>
              <div className="font-semibold text-white">{result.booking.gem_name}</div>
              <div className="text-xs text-gray-400">{result.booking.customer_name}</div>
            </div>
          </div>

          {result.booking.admin_notes && (
            <div className="rounded-xl bg-[#C8A45D]/10 border border-[#C8A45D]/30 p-3.5 text-xs text-[#E4CA90] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                <strong>Concierge Update:</strong> {result.booking.admin_notes}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="text-center text-xs text-gray-400 flex items-center justify-center gap-2">
        <Truck className="w-4 h-4 text-[#C8A45D]" />
        <span>
          Questions about your order or booking? Call/WhatsApp{" "}
          <a href={`tel:${STORE_PHONE_INTL}`} className="text-[#E4CA90] font-semibold underline">
            <PhoneCall className="w-3 h-3 inline mr-1" />
            {STORE_PHONE}
          </a>
        </span>
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto px-4 py-16 text-center text-gray-400">
          Loading tracker...
        </div>
      }
    >
      <TrackContent />
    </Suspense>
  );
}
