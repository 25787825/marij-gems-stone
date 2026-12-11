"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Save } from "lucide-react";
import type { OrderRecord, OrderItemRecord } from "@/lib/db";
import { useCurrency } from "@/context/CurrencyContext";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/constants";

type EnrichedOrder = OrderRecord & { items: OrderItemRecord[] };

export default function OrdersManager({ onMutated }: { onMutated: () => void }) {
  const { formatLocalAmount, formatUsd } = useCurrency();
  const [orders, setOrders] = useState<EnrichedOrder[]>([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [notesDraft, setNotesDraft] = useState<Record<number, string>>({});

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const qs = statusFilter !== "All" ? `?status=${encodeURIComponent(statusFilter)}` : "";
      const res = await fetch(`/api/admin/orders${qs}`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { orders?: EnrichedOrder[] };
        const list = data.orders || [];
        setOrders(list);
        const drafts: Record<number, string> = {};
        for (const o of list) drafts[o.id] = o.admin_notes || "";
        setNotesDraft(drafts);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const updateOrder = async (
    orderId: number,
    patch: { status?: string; payment_status?: string; admin_notes?: string }
  ) => {
    await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    await loadOrders();
    onMutated();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#F5F2EB]">
            Customer Online Orders
          </h2>
          <p className="text-xs text-gray-400">
            Verify payments, track shipments, and update order fulfillment status.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl bg-[#12161F] border border-white/15 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#C8A45D]"
        >
          <option value="All">All Order Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-[#12161F] border border-white/10 p-10 text-center text-xs text-gray-400">
          Loading orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl bg-[#12161F] border border-white/10 p-10 text-center text-xs text-gray-400">
          No customer orders match this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl bg-[#12161F] border border-white/10 p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[#E4CA90]">
                      {order.order_number}
                    </span>
                    <span className="text-xs text-gray-500">
                      • {order.created_at.slice(0, 10)}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-white mt-0.5">
                    {order.customer_name} •{" "}
                    <span className="text-gray-400 font-normal">{order.customer_phone}</span>
                  </div>
                  <div className="text-xs text-gray-400">
                    {order.shipping_address}, {order.city}, {order.country}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-lg font-bold text-[#E4CA90]">
                    {formatLocalAmount(order.total_local, order.currency_code)}
                  </div>
                  <div className="text-xs text-gray-400">
                    {formatUsd(order.total_usd)} •{" "}
                    {order.payment_method === "cod" ? "COD" : "Bank Transfer"}
                    {order.payment_reference ? ` (${order.payment_reference})` : ""}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {order.items.map((it) => (
                  <div
                    key={it.id}
                    className="flex items-center justify-between rounded-xl bg-[#0A0C10] p-2.5 border border-white/5 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={it.image_url}
                        alt={it.gem_name}
                        className="w-10 h-10 rounded object-cover"
                      />
                      <div>
                        <div className="font-medium text-white">{it.gem_name}</div>
                        <div className="text-gray-400">
                          {it.gem_sku} • {it.carat} ct × {it.quantity}
                        </div>
                      </div>
                    </div>
                    <div className="font-semibold text-[#E4CA90]">
                      {formatLocalAmount(
                        it.unit_price_local * it.quantity,
                        order.currency_code
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-400">Order:</span>
                  <select
                    value={order.status}
                    onChange={(e) => updateOrder(order.id, { status: e.target.value })}
                    className="rounded-lg bg-[#0A0C10] border border-white/15 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#C8A45D]"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-400">Payment:</span>
                  <select
                    value={order.payment_status}
                    onChange={(e) =>
                      updateOrder(order.id, { payment_status: e.target.value })
                    }
                    className="rounded-lg bg-[#0A0C10] border border-white/15 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#C8A45D]"
                  >
                    {PAYMENT_STATUSES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1 min-w-[220px] flex items-center gap-2">
                  <input
                    value={notesDraft[order.id] ?? ""}
                    onChange={(e) =>
                      setNotesDraft({ ...notesDraft, [order.id]: e.target.value })
                    }
                    placeholder="Admin / courier note visible to customer tracker..."
                    className="flex-1 rounded-lg bg-[#0A0C10] border border-white/15 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#C8A45D]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateOrder(order.id, { admin_notes: notesDraft[order.id] ?? "" })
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
