"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Gem,
  ShoppingBag,
  Calendar,
  LogOut,
  RefreshCw,
  TrendingUp,
  Globe,
} from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";
import DailyGemsManager from "@/components/admin/DailyGemsManager";
import OrdersManager from "@/components/admin/OrdersManager";
import BookingsManager from "@/components/admin/BookingsManager";
import { STORE_NAME } from "@/lib/constants";

interface AdminStatsData {
  todayDate: string;
  gems: {
    total: number;
    available: number;
    reserved: number;
    sold: number;
    today_count: number;
    inventory_value_usd: number;
    today_value_usd: number;
  };
  orders: {
    total_orders: number;
    pending_orders: number;
    revenue_usd: number;
  };
  bookings: {
    total_bookings: number;
    pending_bookings: number;
    confirmed_bookings: number;
  };
  typeBreakdown: Array<{ gem_type: string; count: number; value_usd: number }>;
  dailyHistory: Array<{ date: string; count: number; value_usd: number }>;
  currencyStatus: {
    source: string;
    updatedAt: string;
    sampleRates: Record<string, number>;
  };
}

export default function AdminDashboardClient({
  adminName,
  adminEmail,
  initialTodayDate,
}: {
  adminName: string;
  adminEmail: string;
  initialTodayDate: string;
}) {
  const router = useRouter();
  const { formatPrice, formatUsd, refreshRates, currency } = useCurrency();
  const [tab, setTab] = useState<"overview" | "daily_gems" | "orders" | "bookings">(
    "daily_gems"
  );
  const [stats, setStats] = useState<AdminStatsData | null>(null);
  const [refreshingFx, setRefreshingFx] = useState(false);

  const loadStats = useCallback(async () => {
    const res = await fetch("/api/admin/stats", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as AdminStatsData;
      setStats(data);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const handleRefreshFx = async () => {
    setRefreshingFx(true);
    await refreshRates();
    await loadStats();
    setRefreshingFx(false);
  };

  const navTabs = [
    { id: "daily_gems", label: "Daily Gems Listing", icon: Gem },
    { id: "overview", label: "Vault Overview", icon: LayoutDashboard },
    {
      id: "orders",
      label: `Orders (${stats?.orders.total_orders ?? 0})`,
      icon: ShoppingBag,
    },
    {
      id: "bookings",
      label: `Bookings (${stats?.bookings.total_bookings ?? 0})`,
      icon: Calendar,
    },
  ] as const;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Top Admin Header */}
      <div className="rounded-2xl bg-[#12161F] border border-[#C8A45D]/30 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-[#C8A45D] font-semibold">
            {STORE_NAME} • Admin Command Center
          </div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#F5F2EB]">
            Welcome, {adminName}
          </h1>
          <div className="text-xs text-gray-400">{adminEmail}</div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {navTabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold border transition ${
                  active
                    ? "bg-[#C8A45D] text-[#0A0C10] border-[#C8A45D]"
                    : "bg-[#0A0C10] text-gray-300 border-white/10 hover:border-[#C8A45D]/40"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold border border-rose-500/35 text-rose-300 hover:bg-rose-500/15 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#12161F] border border-white/10 p-4">
            <div className="text-xs text-gray-400">Today&apos;s Daily Listings</div>
            <div className="mt-1 text-2xl font-bold text-[#E4CA90]">
              {stats.gems.today_count} stones
            </div>
            <div className="text-[11px] text-gray-500 mt-0.5">
              Value: {formatPrice(stats.gems.today_value_usd)}
            </div>
          </div>

          <div className="rounded-2xl bg-[#12161F] border border-white/10 p-4">
            <div className="text-xs text-gray-400">Vault Inventory</div>
            <div className="mt-1 text-2xl font-bold text-white">
              {stats.gems.available} available{" "}
              <span className="text-xs font-normal text-gray-400">
                / {stats.gems.total} total
              </span>
            </div>
            <div className="text-[11px] text-gray-500 mt-0.5">
              {formatPrice(stats.gems.inventory_value_usd)} ({currency})
            </div>
          </div>

          <div className="rounded-2xl bg-[#12161F] border border-white/10 p-4">
            <div className="text-xs text-gray-400">Online Orders</div>
            <div className="mt-1 text-2xl font-bold text-white">
              {stats.orders.total_orders}{" "}
              <span className="text-xs font-normal text-amber-300">
                ({stats.orders.pending_orders} pending)
              </span>
            </div>
            <div className="text-[11px] text-gray-500 mt-0.5">
              Revenue: {formatPrice(stats.orders.revenue_usd)}
            </div>
          </div>

          <div className="rounded-2xl bg-[#12161F] border border-white/10 p-4">
            <div className="text-xs text-gray-400">Viewing Bookings</div>
            <div className="mt-1 text-2xl font-bold text-white">
              {stats.bookings.total_bookings}{" "}
              <span className="text-xs font-normal text-emerald-300">
                ({stats.bookings.confirmed_bookings} confirmed)
              </span>
            </div>
            <div className="text-[11px] text-gray-500 mt-0.5">
              {stats.bookings.pending_bookings} awaiting review
            </div>
          </div>
        </div>
      )}

      {/* Active Tab Content */}
      {tab === "daily_gems" && (
        <DailyGemsManager
          todayDate={stats?.todayDate || initialTodayDate}
          onMutated={() => void loadStats()}
        />
      )}

      {tab === "orders" && <OrdersManager onMutated={() => void loadStats()} />}

      {tab === "bookings" && <BookingsManager onMutated={() => void loadStats()} />}

      {tab === "overview" && stats && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl bg-[#12161F] border border-white/10 p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#E4CA90]">
              <TrendingUp className="w-4 h-4" />
              Last 7 Days Listing Activity
            </div>
            <div className="space-y-2.5">
              {stats.dailyHistory.map((d) => {
                const maxCount = Math.max(
                  1,
                  ...stats.dailyHistory.map((x) => x.count)
                );
                const pct = Math.round((d.count / maxCount) * 100);
                return (
                  <div key={d.date} className="space-y-1 text-xs">
                    <div className="flex justify-between text-gray-300">
                      <span className="font-mono">{d.date}</span>
                      <span>
                        <strong>{d.count}</strong> gem(s) • {formatUsd(d.value_usd)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#0A0C10] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#C8A45D] to-[#E4CA90]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-[#12161F] border border-white/10 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#E4CA90]">
                  <Globe className="w-4 h-4" />
                  Live Exchange Rate Engine
                </div>
                <button
                  type="button"
                  onClick={handleRefreshFx}
                  disabled={refreshingFx}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8A45D]/40 px-3 py-1 text-xs font-semibold text-[#E4CA90] hover:bg-[#C8A45D]/15"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${refreshingFx ? "animate-spin" : ""}`}
                  />
                  Refresh FX
                </button>
              </div>
              <div className="text-xs text-gray-400">
                Source: <strong className="text-white">{stats.currencyStatus.source}</strong>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {Object.entries(stats.currencyStatus.sampleRates).map(([code, val]) => (
                  <div
                    key={code}
                    className="rounded-xl bg-[#0A0C10] border border-white/5 px-3 py-2 flex justify-between"
                  >
                    <span className="text-gray-400">1 USD → {code}</span>
                    <span className="font-mono font-semibold text-[#E4CA90]">
                      {val.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#12161F] border border-white/10 p-6 space-y-3">
              <div className="text-sm font-semibold text-[#E4CA90]">
                Inventory by Gemstone Type
              </div>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1 text-xs">
                {stats.typeBreakdown.map((t) => (
                  <div
                    key={t.gem_type}
                    className="flex items-center justify-between py-1.5 border-b border-white/5"
                  >
                    <span className="text-gray-200 font-medium">{t.gem_type}</span>
                    <span className="text-gray-400">
                      {t.count} pcs •{" "}
                      <strong className="text-[#E4CA90]">{formatUsd(t.value_usd)}</strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
