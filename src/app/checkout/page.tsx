"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  CreditCard,
  Truck,
  ArrowLeft,
  Copy,
  Check,
  PhoneCall,
  MessageCircle,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import CurrencySwitcher from "@/components/CurrencySwitcher";
import {
  BANK_TRANSFER_DETAILS,
  FREE_SHIPPING_THRESHOLD_USD,
  STANDARD_INSURED_SHIPPING_USD,
  STORE_NAME,
  STORE_PHONE,
  buildWhatsAppUrl,
} from "@/lib/constants";
import type { OrderRecord, OrderItemRecord } from "@/lib/db";

export default function CheckoutPage() {
  const { items, subtotalUsd, clearCart } = useCart();
  const { currency, countryName, formatPrice, formatLocalAmount, formatUsd, getRate } =
    useCurrency();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState(countryName || "Pakistan");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bank_transfer">("cod");
  const [paymentReference, setPaymentReference] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdOrder, setCreatedOrder] = useState<{
    order: OrderRecord;
    items: OrderItemRecord[];
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (countryName && !country) {
      setCountry(countryName);
    }
  }, [countryName, country]);

  const freeShipping = subtotalUsd >= FREE_SHIPPING_THRESHOLD_USD || subtotalUsd === 0;
  const shippingUsd = freeShipping ? 0 : STANDARD_INSURED_SHIPPING_USD;
  const totalUsd = subtotalUsd + shippingUsd;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (items.length === 0) {
      setError("Your bag is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone,
          shipping_address: shippingAddress,
          city,
          country,
          currency_code: currency,
          payment_method: paymentMethod,
          payment_reference: paymentReference,
          notes,
          items: items.map((i) => ({ gemId: i.gemId, quantity: i.quantity })),
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        order?: OrderRecord;
        items?: OrderItemRecord[];
      };

      if (!res.ok || !data.order) {
        setError(data.error || "Unable to complete order.");
        setSubmitting(false);
        return;
      }

      setCreatedOrder({ order: data.order, items: data.items || [] });
      clearCart();
    } catch {
      setError("Network error while placing order.");
    } finally {
      setSubmitting(false);
    }
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  if (createdOrder) {
    const { order, items: orderItems } = createdOrder;
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="rounded-3xl bg-[#12161F] border border-[#C8A45D]/40 p-6 sm:p-10 space-y-6 shadow-2xl">
          <div className="flex items-center gap-3 text-emerald-400">
            <CheckCircle2 className="w-8 h-8 shrink-0" />
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-[#C8A45D]">
                {STORE_NAME} • Official Order Receipt
              </div>
              <h1 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#F5F2EB]">
                Order Placed Successfully
              </h1>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0A0C10] border border-[#C8A45D]/30 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs text-gray-400">Your Tracking Number</div>
              <div className="text-xl font-mono font-bold text-[#E4CA90]">
                {order.order_number}
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyCode(order.order_number)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A45D]/40 px-4 py-2 text-xs font-semibold text-[#E4CA90] hover:bg-[#C8A45D]/15"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy Order #"}
            </button>
          </div>

          <div className="space-y-2 text-sm text-gray-300">
            <p>
              Thank you, <strong className="text-white">{order.customer_name}</strong>. Your gemstone(s) have been reserved in our vault.
            </p>
            <p className="text-xs text-gray-400">
              Locked Currency: <strong>{order.currency_code}</strong> (Rate: 1 USD ={" "}
              {order.exchange_rate} {order.currency_code}) • Total Payable:{" "}
              <strong className="text-[#E4CA90]">
                {formatLocalAmount(order.total_local, order.currency_code)}
              </strong>{" "}
              ({formatUsd(order.total_usd)})
            </p>
          </div>

          <div className="border-t border-white/10 pt-4 space-y-2.5">
            <div className="text-xs uppercase tracking-wider text-gray-400">Ordered Gemstones</div>
            {orderItems.map((it) => (
              <div
                key={it.id}
                className="flex items-center justify-between bg-[#0A0C10] rounded-xl p-3 border border-white/5"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={it.image_url}
                    alt={it.gem_name}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div>
                    <div className="text-sm font-semibold text-[#F5F2EB]">{it.gem_name}</div>
                    <div className="text-xs text-gray-400">
                      {it.gem_sku} • {it.carat} ct × {it.quantity}
                    </div>
                  </div>
                </div>
                <div className="text-sm font-bold text-[#E4CA90]">
                  {formatLocalAmount(it.unit_price_local * it.quantity, order.currency_code)}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-xs text-emerald-200 flex flex-wrap items-center justify-between gap-3">
            <span>
              For fast dispatch confirmation or bank slip sharing, contact <strong>{STORE_PHONE}</strong>.
            </span>
            <a
              href={buildWhatsAppUrl(
                `Assalam o Alaikum Marij Gems Stones, I just placed Order ${order.order_number} (${formatLocalAmount(order.total_local, order.currency_code)}).`
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-500"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Confirm on WhatsApp
            </a>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={`/track?code=${encodeURIComponent(order.order_number)}`}
              className="px-6 py-3 rounded-xl bg-[#C8A45D] text-[#0A0C10] text-sm font-bold hover:bg-[#E4CA90] transition"
            >
              Track Live Status
            </Link>
            <Link
              href="/"
              className="px-6 py-3 rounded-xl border border-white/15 text-sm text-gray-200 hover:border-[#C8A45D]/50 transition"
            >
              Return to Vault
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#E4CA90]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Continue Browsing
          </Link>
          <h1 className="mt-2 font-serif-display text-3xl sm:text-4xl font-bold text-[#F5F2EB]">
            Online Gemstone Checkout
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span>Checkout Currency:</span>
          <CurrencySwitcher compact />
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl bg-[#12161F] border border-white/10 p-12 text-center space-y-4">
          <p className="text-gray-300">Your order bag is currently empty.</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#C8A45D] px-6 py-2.5 text-xs font-bold text-[#0A0C10]"
          >
            Explore Gemstones
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl bg-[#12161F] border border-white/10 p-6 space-y-4">
              <h2 className="font-serif-display text-2xl font-semibold text-[#F5F2EB]">
                Customer & Insured Delivery Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Full Name *</label>
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ayesha Khan"
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Phone / WhatsApp *</label>
                  <input
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+92 3XX XXXXXXX"
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Country *</label>
                  <input
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="Pakistan / UAE / UK / USA"
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">City *</label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Islamabad / Dubai / London"
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-gray-400 mb-1">Shipping Street Address *</label>
                  <input
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="House / Suite, Street, Sector / District"
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#12161F] border border-white/10 p-6 space-y-4">
              <h2 className="font-serif-display text-2xl font-semibold text-[#F5F2EB]">
                Payment Method
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={`p-4 rounded-xl border text-left transition ${
                    paymentMethod === "cod"
                      ? "bg-[#C8A45D]/15 border-[#C8A45D]"
                      : "bg-[#0A0C10] border-white/10 hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold text-sm text-[#F5F2EB]">
                    <Truck className="w-4 h-4 text-[#C8A45D]" />
                    Cash on Delivery (COD)
                  </div>
                  <p className="mt-1 text-xs text-gray-400">
                    Pay upon insured courier handover after inspection.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("bank_transfer")}
                  className={`p-4 rounded-xl border text-left transition ${
                    paymentMethod === "bank_transfer"
                      ? "bg-[#C8A45D]/15 border-[#C8A45D]"
                      : "bg-[#0A0C10] border-white/10 hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold text-sm text-[#F5F2EB]">
                    <CreditCard className="w-4 h-4 text-[#C8A45D]" />
                    Bank Transfer / IBFT
                  </div>
                  <p className="mt-1 text-xs text-gray-400">
                    Direct bank deposit with priority dispatch.
                  </p>
                </button>
              </div>

              {paymentMethod === "bank_transfer" && (
                <div className="rounded-xl bg-[#0A0C10] border border-[#C8A45D]/30 p-4 space-y-3 text-xs text-gray-300">
                  <div>
                    <div className="font-semibold text-[#E4CA90]">
                      {BANK_TRANSFER_DETAILS.bankName}
                    </div>
                    <div>Account Title: {BANK_TRANSFER_DETAILS.accountTitle}</div>
                    <div>Reference / Contact: {BANK_TRANSFER_DETAILS.accountNumber}</div>
                    <p className="mt-1 text-gray-400">{BANK_TRANSFER_DETAILS.note}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">
                      Transaction / Transfer Reference (Optional)
                    </label>
                    <input
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      placeholder="e.g. TXN-948102"
                      className="w-full rounded-lg bg-[#12161F] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C8A45D]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Order Notes / Ring Sizing / Certificate Preferences
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional instructions for Marij Gems Stones..."
                  className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                />
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#12161F] border border-[#C8A45D]/30 p-6 space-y-5 sticky top-24">
              <h2 className="font-serif-display text-2xl font-semibold text-[#F5F2EB]">
                Order Summary ({currency})
              </h2>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={item.gemId}
                    className="flex items-center justify-between gap-3 pb-3 border-b border-white/10"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-12 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#F5F2EB] truncate">
                          {item.name}
                        </div>
                        <div className="text-xs text-gray-400">
                          {item.sku} • {item.carat} ct × {item.quantity}
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-[#E4CA90] shrink-0">
                      {formatPrice(item.priceUsd * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-400">
                  <span>Subtotal</span>
                  <span className="text-white">{formatPrice(subtotalUsd)}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>Insured Shipping</span>
                  <span className={freeShipping ? "text-emerald-400" : "text-white"}>
                    {freeShipping ? "Complimentary" : formatPrice(shippingUsd)}
                  </span>
                </div>
                <div className="pt-3 border-t border-white/10 flex justify-between items-baseline">
                  <span className="font-semibold text-[#F5F2EB]">Total ({currency})</span>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-[#E4CA90]">
                      {formatPrice(totalUsd)}
                    </div>
                    {currency !== "USD" && (
                      <div className="text-xs text-gray-500">
                        {formatUsd(totalUsd)} @ 1 USD = {getRate(currency).toLocaleString()} {currency}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-4 py-3 text-xs text-rose-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#C8A45D] to-[#A6813B] text-[#0A0C10] font-bold text-sm hover:brightness-110 transition disabled:opacity-60"
              >
                {submitting ? "Placing Insured Order..." : `Confirm Order (${formatPrice(totalUsd)})`}
              </button>

              <div className="text-xs text-gray-400 flex items-center justify-between pt-2 border-t border-white/10">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#C8A45D]" />
                  Vault Reserve Guarantee
                </span>
                <a
                  href="tel:+923445367494"
                  className="inline-flex items-center gap-1 text-[#E4CA90] hover:underline"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  {STORE_PHONE}
                </a>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
