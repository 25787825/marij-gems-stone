"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Save, Calendar, Clock } from "lucide-react";
import type { BookingRecord } from "@/lib/db";
import { BOOKING_STATUSES } from "@/lib/constants";

export default function BookingsManager({ onMutated }: { onMutated: () => void }) {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [notesDraft, setNotesDraft] = useState<Record<number, string>>({});

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const qs = statusFilter !== "All" ? `?status=${encodeURIComponent(statusFilter)}` : "";
      const res = await fetch(`/api/admin/bookings${qs}`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { bookings?: BookingRecord[] };
        const list = data.bookings || [];
        setBookings(list);
        const drafts: Record<number, string> = {};
        for (const b of list) drafts[b.id] = b.admin_notes || "";
        setNotesDraft(drafts);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const updateBooking = async (
    bookingId: number,
    patch: { status?: string; admin_notes?: string }
  ) => {
    await fetch(`/api/admin/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    await loadBookings();
    onMutated();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#F5F2EB]">
            Viewing & Consultation Bookings
          </h2>
          <p className="text-xs text-gray-400">
            Confirm private showroom viewings, live video inspections, and stone holds.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl bg-[#12161F] border border-white/15 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#C8A45D]"
        >
          <option value="All">All Booking Statuses</option>
          {BOOKING_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-[#12161F] border border-white/10 p-10 text-center text-xs text-gray-400">
          Loading bookings...
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl bg-[#12161F] border border-white/10 p-10 text-center text-xs text-gray-400">
          No viewing bookings match this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="rounded-2xl bg-[#12161F] border border-white/10 p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[#E4CA90]">
                      {b.booking_code}
                    </span>
                    <span className="rounded-full bg-[#C8A45D]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#E4CA90] uppercase">
                      {b.booking_type.replace("_", " ")}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-white mt-1">
                    {b.customer_name} •{" "}
                    <span className="text-gray-400 font-normal">{b.customer_phone}</span>
                  </div>
                  <div className="text-xs text-gray-400">
                    Stone / Service: <strong className="text-gray-200">{b.gem_name}</strong>
                    {b.customer_country ? ` • ${b.customer_country}` : ""}
                  </div>
                </div>

                <div className="text-right text-xs">
                  <div className="inline-flex items-center gap-1.5 font-semibold text-[#E4CA90]">
                    <Calendar className="w-3.5 h-3.5" />
                    {b.preferred_date}
                    <Clock className="w-3.5 h-3.5 ml-1" />
                    {b.preferred_time}
                  </div>
                  {b.budget_amount && (
                    <div className="text-gray-400 mt-1">
                      Budget: {b.budget_amount.toLocaleString()} {b.budget_currency}
                    </div>
                  )}
                </div>
              </div>

              {b.notes && (
                <div className="rounded-xl bg-[#0A0C10] border border-white/5 px-3.5 py-2 text-xs text-gray-300">
                  Client note: {b.notes}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <select
                  value={b.status}
                  onChange={(e) => updateBooking(b.id, { status: e.target.value })}
                  className="rounded-lg bg-[#0A0C10] border border-white/15 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#C8A45D]"
                >
                  {BOOKING_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <div className="flex-1 min-w-[220px] flex items-center gap-2">
                  <input
                    value={notesDraft[b.id] ?? ""}
                    onChange={(e) =>
                      setNotesDraft({ ...notesDraft, [b.id]: e.target.value })
                    }
                    placeholder="Concierge / WhatsApp appointment notes..."
                    className="flex-1 rounded-lg bg-[#0A0C10] border border-white/15 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#C8A45D]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateBooking(b.id, { admin_notes: notesDraft[b.id] ?? "" })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[#C8A45D]/20 border border-[#C8A45D]/40 px-3 py-1.5 text-xs font-semibold text-[#E4CA90] hover:bg-[#C8A45D]/30"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Note
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
