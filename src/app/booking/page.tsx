"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Calendar,
  Clock,
  CheckCircle2,
  PhoneCall,
  MessageCircle,
  Sparkles,
  Copy,
  Check,
} from "lucide-react";
import type { GemRecord, BookingRecord } from "@/lib/db";
import { useCurrency } from "@/context/CurrencyContext";
import {
  BOOKING_TYPES,
  BOOKING_TIME_SLOTS,
  STORE_NAME,
  STORE_PHONE,
  STORE_PHONE_INTL,
  buildWhatsAppUrl,
} from "@/lib/constants";

function BookingFormContent() {
  const searchParams = useSearchParams();
  const initialGemId = searchParams.get("gemId") || "";
  const { currency, countryName, formatPrice, formatUsd } = useCurrency();

  const [gems, setGems] = useState<GemRecord[]>([]);
  const [selectedGemId, setSelectedGemId] = useState<string>(initialGemId);
  const [bookingType, setBookingType] = useState<string>("private_viewing");
  const [preferredDate, setPreferredDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [preferredTime, setPreferredTime] = useState<string>(BOOKING_TIME_SLOTS[2]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerCountry, setCustomerCountry] = useState(countryName || "Pakistan");
  const [budgetAmount, setBudgetAmount] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<BookingRecord | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/gems", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { gems?: GemRecord[] } | null) => {
        if (data?.gems) setGems(data.gems);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (countryName && !customerCountry) {
      setCustomerCountry(countryName);
    }
  }, [countryName, customerCountry]);

  const selectedGem = gems.find((g) => String(g.id) === selectedGemId) || null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone,
          customer_country: customerCountry,
          booking_type: bookingType,
          gem_id: selectedGemId ? Number(selectedGemId) : null,
          preferred_date: preferredDate,
          preferred_time: preferredTime,
          budget_currency: currency,
          budget_amount: budgetAmount ? Number(budgetAmount) : null,
          notes,
        }),
      });
      const data = (await res.json()) as { error?: string; booking?: BookingRecord };
      if (!res.ok || !data.booking) {
        setError(data.error || "Unable to create booking.");
        setSubmitting(false);
        return;
      }
      setCreated(data.booking);
    } catch {
      setError("Network error while scheduling appointment.");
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

  if (created) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="rounded-3xl bg-[#12161F] border border-[#C8A45D]/40 p-6 sm:p-10 space-y-6 shadow-2xl">
          <div className="flex items-center gap-3 text-emerald-400">
            <CheckCircle2 className="w-8 h-8 shrink-0" />
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-[#C8A45D]">
                {STORE_NAME} • Appointment Scheduled
              </div>
              <h1 className="font-serif-display text-3xl font-bold text-[#F5F2EB]">
                Booking Confirmed
              </h1>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0A0C10] border border-[#C8A45D]/30 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs text-gray-400">Booking Reference Code</div>
              <div className="text-xl font-mono font-bold text-[#E4CA90]">
                {created.booking_code}
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyCode(created.booking_code)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A45D]/40 px-4 py-2 text-xs font-semibold text-[#E4CA90]"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy Code"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-[#0A0C10] p-3.5 border border-white/10">
              <div className="text-xs text-gray-500">Appointment Date & Time</div>
              <div className="font-semibold text-[#F5F2EB] mt-0.5">
                {created.preferred_date} at {created.preferred_time}
              </div>
            </div>
            <div className="rounded-xl bg-[#0A0C10] p-3.5 border border-white/10">
              <div className="text-xs text-gray-500">Selected Stone / Service</div>
              <div className="font-semibold text-[#F5F2EB] mt-0.5">
                {created.gem_name}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-xs text-emerald-200 flex flex-wrap items-center justify-between gap-3">
            <span>
              Need to adjust time or request a preview video? Call/WhatsApp{" "}
              <strong>{STORE_PHONE}</strong>.
            </span>
            <a
              href={buildWhatsAppUrl(
                `Assalam o Alaikum Marij Gems Stones, I booked ${created.booking_code} for ${created.preferred_date} at ${created.preferred_time} (${created.gem_name}).`
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-500"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp {STORE_PHONE}
            </a>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/track?code=${encodeURIComponent(created.booking_code)}`}
              className="px-6 py-3 rounded-xl bg-[#C8A45D] text-[#0A0C10] text-sm font-bold"
            >
              Track Booking Status
            </Link>
            <Link
              href="/"
              className="px-6 py-3 rounded-xl border border-white/15 text-sm text-gray-200"
            >
              Back to Vault
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#C8A45D] font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Private Gemologist Concierge
          </div>
          <h1 className="mt-1 font-serif-display text-3xl sm:text-5xl font-bold text-[#F5F2EB]">
            Book Viewing, Video Call or Stone Hold
          </h1>
          <p className="mt-2 text-sm text-gray-400 max-w-2xl">
            Schedule a private showroom appointment, request an HD daylight video inspection, or reserve a one-of-a-kind gemstone at {STORE_NAME}.
          </p>
        </div>

        <a
          href={`tel:${STORE_PHONE_INTL}`}
          className="inline-flex items-center gap-2 rounded-full border border-[#C8A45D]/40 bg-[#12161F] px-4 py-2 text-xs font-semibold text-[#E4CA90] hover:bg-[#C8A45D]/15 shrink-0"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          Direct Info & Price: {STORE_PHONE}
        </a>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          {/* Booking Type Cards */}
          <div className="rounded-2xl bg-[#12161F] border border-white/10 p-6 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#F5F2EB]">
              1. Select Appointment Type
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {BOOKING_TYPES.map((type) => {
                const active = bookingType === type.id;
                return (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setBookingType(type.id)}
                    className={`p-4 rounded-xl border text-left transition ${
                      active
                        ? "bg-[#C8A45D]/15 border-[#C8A45D]"
                        : "bg-[#0A0C10] border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div className="text-sm font-semibold text-[#F5F2EB]">{type.label}</div>
                    <p className="mt-1 text-xs text-gray-400 leading-relaxed">
                      {type.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stone & Schedule */}
          <div className="rounded-2xl bg-[#12161F] border border-white/10 p-6 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#F5F2EB]">
              2. Gemstone & Preferred Schedule
            </h2>

            <div>
              <label className="block text-xs text-gray-400 mb-1">
                Select Gemstone (Optional — or leave for Custom Sourcing)
              </label>
              <select
                value={selectedGemId}
                onChange={(e) => setSelectedGemId(e.target.value)}
                className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
              >
                <option value="">General Consultation / Custom Sourcing</option>
                {gems.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.sku} — {g.name} ({g.carat} ct • {formatPrice(g.price_usd)})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  <Calendar className="w-3.5 h-3.5 inline mr-1 text-[#C8A45D]" />
                  Preferred Date *
                </label>
                <input
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  <Clock className="w-3.5 h-3.5 inline mr-1 text-[#C8A45D]" />
                  Target Budget ({currency}, Optional)
                </label>
                <input
                  type="number"
                  value={budgetAmount}
                  onChange={(e) => setBudgetAmount(e.target.value)}
                  placeholder={`e.g. ${currency === "PKR" ? "250000" : "1500"}`}
                  className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-2">Preferred Time Slot *</label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {BOOKING_TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setPreferredTime(slot)}
                    className={`py-2 px-2 rounded-lg text-xs font-medium border transition ${
                      preferredTime === slot
                        ? "bg-[#C8A45D] text-[#0A0C10] border-[#C8A45D] font-bold"
                        : "bg-[#0A0C10] text-gray-300 border-white/10 hover:border-[#C8A45D]/40"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div className="rounded-2xl bg-[#12161F] border border-white/10 p-6 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#F5F2EB]">
              3. Your Contact Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Full Name *</label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your full name"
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
                <label className="block text-xs text-gray-400 mb-1">Country</label>
                <input
                  value={customerCountry}
                  onChange={(e) => setCustomerCountry(e.target.value)}
                  className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-gray-400 mb-1">
                  Questions / Specific Carat, Origin or Jewelry Setting Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tell us what you would like to inspect..."
                  className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-[#12161F] border border-[#C8A45D]/30 p-6 space-y-5 sticky top-24">
            <h2 className="font-serif-display text-2xl font-semibold text-[#F5F2EB]">
              Appointment Summary
            </h2>

            {selectedGem ? (
              <div className="rounded-xl bg-[#0A0C10] border border-white/10 p-4 flex gap-3.5 items-center">
                <img
                  src={selectedGem.image_url}
                  alt={selectedGem.name}
                  className="w-16 h-16 rounded-lg object-cover border border-[#C8A45D]/25 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-[#C8A45D]">
                    {selectedGem.sku}
                  </div>
                  <div className="text-sm font-semibold text-[#F5F2EB] truncate">
                    {selectedGem.name}
                  </div>
                  <div className="text-xs text-gray-400">
                    {selectedGem.carat} ct • {selectedGem.origin}
                  </div>
                  <div className="mt-1 text-sm font-bold text-[#E4CA90]">
                    {formatPrice(selectedGem.price_usd)}{" "}
                    {currency !== "USD" && (
                      <span className="text-[11px] font-normal text-gray-500">
                        ({formatUsd(selectedGem.price_usd)})
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-[#0A0C10] border border-white/10 p-4 text-xs text-gray-400">
                General consultation / custom sourcing request. You can also specify a gemstone on the left.
              </div>
            )}

            <div className="space-y-2 text-sm text-gray-300">
              <div className="flex justify-between">
                <span className="text-gray-400">Session Type</span>
                <span className="font-medium text-white">
                  {BOOKING_TYPES.find((t) => t.id === bookingType)?.label}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Date & Slot</span>
                <span className="font-medium text-[#E4CA90]">
                  {preferredDate} • {preferredTime}
                </span>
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
              {submitting ? "Scheduling Appointment..." : "Confirm Booking Request"}
            </button>

            <div className="pt-3 border-t border-white/10 text-xs text-gray-400 space-y-2">
              <p>Prefer instant confirmation or price discussion?</p>
              <a
                href={buildWhatsAppUrl(
                  `Assalam o Alaikum Marij Gems Stones, I want to book a viewing for ${
                    selectedGem ? `${selectedGem.name} (${selectedGem.sku})` : "gemstones"
                  } on ${preferredDate} at ${preferredTime}.`
                )}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-semibold flex items-center justify-center gap-2 hover:bg-emerald-500/25"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp {STORE_PHONE}
              </a>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-4 py-16 text-center text-gray-400">
          Loading booking concierge...
        </div>
      }
    >
      <BookingFormContent />
    </Suspense>
  );
}
