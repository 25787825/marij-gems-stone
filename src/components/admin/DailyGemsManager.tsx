"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Search,
  Calendar,
  Copy,
  Edit3,
  Trash2,
  Upload,
  X,
  Sparkles,
} from "lucide-react";
import type { GemRecord } from "@/lib/db";
import { useCurrency } from "@/context/CurrencyContext";
import {
  GEM_TYPES,
  GEM_CUTS,
  GEM_CLARITIES,
  GEM_ORIGINS,
  GEM_TREATMENTS,
  GEM_CERTIFICATIONS,
  GEM_STATUSES,
  STUDIO_GEM_GALLERY,
} from "@/lib/constants";
import { convertUsd, formatCurrencyAmount } from "@/lib/currency-shared";

interface GemFormState {
  id?: number;
  sku: string;
  name: string;
  gem_type: string;
  carat: string;
  cut: string;
  clarity: string;
  color: string;
  origin: string;
  treatment: string;
  certification: string;
  dimensions: string;
  price_usd: string;
  compare_at_usd: string;
  stock_qty: string;
  is_unique: boolean;
  status: string;
  is_featured: boolean;
  is_daily_arrival: boolean;
  listed_date: string;
  description: string;
  image_url: string;
}

export default function DailyGemsManager({
  todayDate,
  onMutated,
}: {
  todayDate: string;
  onMutated: () => void;
}) {
  const { formatPrice, formatUsd, rates, currency } = useCurrency();

  const [gems, setGems] = useState<GemRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<"today" | "yesterday" | "7d" | "all">("all");
  const [exactDate, setExactDate] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [search, setSearch] = useState<string>("");

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState("");

  const blankForm = useCallback(
    (): GemFormState => ({
      sku: "",
      name: "",
      gem_type: "Emerald",
      carat: "2.50",
      cut: "Emerald Cut",
      clarity: "VS1",
      color: "Vivid Natural",
      origin: "Swat Valley",
      treatment: "Unheated / Untreated",
      certification: "GRS",
      dimensions: "",
      price_usd: "1250",
      compare_at_usd: "",
      stock_qty: "1",
      is_unique: true,
      status: "available",
      is_featured: false,
      is_daily_arrival: true,
      listed_date: todayDate,
      description: "",
      image_url: "/images/gems/emerald.jpg",
    }),
    [todayDate]
  );

  const [form, setForm] = useState<GemFormState>(blankForm);

  const fetchGems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (exactDate) params.set("date", exactDate);
      else params.set("range", range);
      if (typeFilter !== "All") params.set("type", typeFilter);
      if (statusFilter !== "All") params.set("status", statusFilter);
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`/api/admin/gems?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { gems?: GemRecord[] };
        setGems(data.gems || []);
      }
    } finally {
      setLoading(false);
    }
  }, [range, exactDate, typeFilter, statusFilter, search]);

  useEffect(() => {
    void fetchGems();
  }, [fetchGems]);

  const openAddModal = () => {
    setForm(blankForm());
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (gem: GemRecord) => {
    setForm({
      id: gem.id,
      sku: gem.sku,
      name: gem.name,
      gem_type: gem.gem_type,
      carat: String(gem.carat),
      cut: gem.cut,
      clarity: gem.clarity,
      color: gem.color,
      origin: gem.origin,
      treatment: gem.treatment,
      certification: gem.certification,
      dimensions: gem.dimensions,
      price_usd: String(gem.price_usd),
      compare_at_usd: gem.compare_at_usd ? String(gem.compare_at_usd) : "",
      stock_qty: String(gem.stock_qty),
      is_unique: gem.is_unique === 1,
      status: gem.status,
      is_featured: gem.is_featured === 1,
      is_daily_arrival: gem.is_daily_arrival === 1,
      listed_date: gem.listed_date,
      description: gem.description,
      image_url: gem.image_url,
    });
    setFormError("");
    setModalOpen(true);
  };

  const openDuplicateModal = (gem: GemRecord) => {
    setForm({
      sku: "",
      name: `${gem.name} (Batch)`,
      gem_type: gem.gem_type,
      carat: String(gem.carat),
      cut: gem.cut,
      clarity: gem.clarity,
      color: gem.color,
      origin: gem.origin,
      treatment: gem.treatment,
      certification: gem.certification,
      dimensions: gem.dimensions,
      price_usd: String(gem.price_usd),
      compare_at_usd: gem.compare_at_usd ? String(gem.compare_at_usd) : "",
      stock_qty: String(gem.stock_qty),
      is_unique: gem.is_unique === 1,
      status: "available",
      is_featured: false,
      is_daily_arrival: true,
      listed_date: todayDate,
      description: gem.description,
      image_url: gem.image_url,
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    setFormError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setFormError(data.error || "Image upload failed.");
        return;
      }
      setForm((prev) => ({ ...prev, image_url: data.url! }));
    } catch {
      setFormError("Network error during upload.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);

    try {
      const payload = {
        sku: form.sku.trim(),
        name: form.name.trim(),
        gem_type: form.gem_type,
        carat: Number(form.carat),
        cut: form.cut,
        clarity: form.clarity,
        color: form.color.trim(),
        origin: form.origin,
        treatment: form.treatment,
        certification: form.certification,
        dimensions: form.dimensions.trim(),
        price_usd: Number(form.price_usd),
        compare_at_usd: form.compare_at_usd ? Number(form.compare_at_usd) : null,
        stock_qty: form.is_unique ? 1 : Number(form.stock_qty || 1),
        is_unique: form.is_unique,
        status: form.status,
        is_featured: form.is_featured,
        is_daily_arrival: form.is_daily_arrival,
        listed_date: form.listed_date || todayDate,
        description: form.description.trim(),
        image_url: form.image_url.trim() || "/images/gems/emerald.jpg",
      };

      const isEdit = Boolean(form.id);
      const res = await fetch(
        isEdit ? `/api/admin/gems/${form.id}` : "/api/admin/gems",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(data.error || "Failed to save gemstone listing.");
        setSaving(false);
        return;
      }

      setModalOpen(false);
      await fetchGems();
      onMutated();
    } catch {
      setFormError("Network error while saving listing.");
    } finally {
      setSaving(false);
    }
  };

  const quickStatusChange = async (gemId: number, status: string) => {
    await fetch(`/api/admin/gems/${gemId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await fetchGems();
    onMutated();
  };

  const handleDelete = async (gem: GemRecord) => {
    if (!confirm(`Delete ${gem.name} (${gem.sku}) from the vault?`)) return;
    await fetch(`/api/admin/gems/${gem.id}`, { method: "DELETE" });
    await fetchGems();
    onMutated();
  };

  const totalUsdValue = gems.reduce((sum, g) => sum + g.price_usd * g.stock_qty, 0);
  const previewPriceUsd = Number(form.price_usd) || 0;

  return (
    <div className="space-y-6">
      {/* Header + Add CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#F5F2EB]">
            Daily Gems Listing Manager
          </h2>
          <p className="text-xs text-gray-400">
            Add, edit, duplicate, or filter daily arrivals across all 23 gemstone types.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#C8A45D] to-[#A6813B] px-5 py-3 text-xs sm:text-sm font-bold text-[#0A0C10] shadow-lg shadow-[#C8A45D]/15 hover:brightness-110 transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Daily Gem Listing
        </button>
      </div>

      {/* Daily Date Filter Bar */}
      <div className="rounded-2xl bg-[#12161F] border border-white/10 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "today", label: `Today (${todayDate})` },
                { id: "yesterday", label: "Yesterday" },
                { id: "7d", label: "Last 7 Days" },
                { id: "all", label: "All Dates" },
              ] as const
            ).map((preset) => {
              const active = !exactDate && range === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setExactDate("");
                    setRange(preset.id);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                    active
                      ? "bg-[#C8A45D] text-[#0A0C10] border-[#C8A45D]"
                      : "bg-[#0A0C10] text-gray-300 border-white/10 hover:border-[#C8A45D]/40"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#C8A45D]" />
            <input
              type="date"
              value={exactDate}
              onChange={(e) => setExactDate(e.target.value)}
              className="rounded-xl bg-[#0A0C10] border border-white/15 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#C8A45D]"
            />
            {exactDate && (
              <button
                type="button"
                onClick={() => setExactDate("")}
                className="text-xs text-[#C8A45D] hover:underline"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-white/10">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU, gem name, origin, color..."
              className="w-full rounded-xl bg-[#0A0C10] border border-white/10 pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#C8A45D]"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl bg-[#0A0C10] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C8A45D]"
          >
            <option value="All">All Gem Types (23)</option>
            {GEM_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl bg-[#0A0C10] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C8A45D]"
          >
            <option value="All">All Statuses</option>
            {GEM_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400 pt-1">
          <span>
            Showing <strong className="text-white">{gems.length}</strong> listing(s)
          </span>
          <span>
            Filtered Vault Value:{" "}
            <strong className="text-[#E4CA90]">{formatPrice(totalUsdValue)}</strong>{" "}
            {currency !== "USD" && <span className="text-gray-500">({formatUsd(totalUsdValue)})</span>}
          </span>
        </div>
      </div>

      {/* Listings Table */}
      <div className="rounded-2xl bg-[#12161F] border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0A0C10] text-gray-400 uppercase tracking-wider border-b border-white/10">
              <tr>
                <th className="px-4 py-3">Gemstone</th>
                <th className="px-4 py-3">Type & Origin</th>
                <th className="px-4 py-3">Specs</th>
                <th className="px-4 py-3">Listed Date</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-gray-400">
                    Loading gemstone listings...
                  </td>
                </tr>
              ) : gems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-gray-400">
                    No gemstones found for this date/filter. Click &quot;Add Daily Gem Listing&quot; to add one.
                  </td>
                </tr>
              ) : (
                gems.map((gem) => (
                  <tr key={gem.id} className="hover:bg-white/[0.03] transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={gem.image_url}
                          alt={gem.name}
                          className="w-11 h-11 rounded-lg object-cover border border-[#C8A45D]/25 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-mono text-[11px] text-[#C8A45D]">
                            {gem.sku}
                          </div>
                          <div className="font-semibold text-[#F5F2EB] truncate max-w-[200px]">
                            {gem.name}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-white">{gem.gem_type}</div>
                      <div className="text-gray-400">{gem.origin}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-300">
                      <div>
                        {gem.carat} ct • {gem.cut}
                      </div>
                      <div className="text-gray-500">
                        {gem.clarity} • {gem.certification}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-mono text-gray-200">{gem.listed_date}</div>
                      {gem.listed_date === todayDate && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-[#E4CA90]">
                          <Sparkles className="w-3 h-3" /> Today
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#E4CA90]">
                        {formatUsd(gem.price_usd)}
                      </div>
                      {currency !== "USD" && (
                        <div className="text-[11px] text-gray-400">
                          {formatPrice(gem.price_usd)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={gem.status}
                        onChange={(e) => quickStatusChange(gem.id, e.target.value)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold border bg-[#0A0C10] focus:outline-none ${
                          gem.status === "available"
                            ? "border-emerald-500/40 text-emerald-300"
                            : gem.status === "reserved"
                            ? "border-amber-500/40 text-amber-300"
                            : "border-rose-500/40 text-rose-300"
                        }`}
                      >
                        {GEM_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDuplicateModal(gem)}
                          title="Duplicate for today's listing"
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-[#E4CA90]"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(gem)}
                          title="Edit gem"
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(gem)}
                          title="Delete gem"
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-gray-400 hover:text-rose-300"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Daily Gem Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#12161F] border border-[#C8A45D]/40 shadow-2xl">
            <div className="sticky top-0 z-10 bg-[#12161F] px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="font-serif-display text-2xl font-bold text-[#F5F2EB]">
                {form.id ? `Edit Gemstone (${form.sku})` : "Add Daily Gemstone Listing"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              {/* Image Upload + Studio Presets */}
              <div className="rounded-2xl bg-[#0A0C10] border border-white/10 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <img
                    src={form.image_url || "/images/gems/emerald.jpg"}
                    alt="Preview"
                    className="w-20 h-20 rounded-xl object-cover border border-[#C8A45D]/35 shrink-0"
                  />
                  <div className="flex-1 space-y-2 w-full">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#C8A45D]/20 border border-[#C8A45D]/45 px-3 py-1.5 text-xs font-semibold text-[#E4CA90] cursor-pointer hover:bg-[#C8A45D]/30">
                        <Upload className="w-3.5 h-3.5" />
                        {uploading ? "Uploading..." : "Upload Photo"}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleUpload(f);
                          }}
                        />
                      </label>
                      <span className="text-[11px] text-gray-500">
                        or pick a studio photo below / paste URL
                      </span>
                    </div>
                    <input
                      value={form.image_url}
                      onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                      placeholder="/images/gems/emerald.jpg"
                      className="w-full rounded-lg bg-[#12161F] border border-white/10 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#C8A45D]"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {STUDIO_GEM_GALLERY.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setForm({ ...form, image_url: preset.url })}
                      className={`shrink-0 rounded-lg border p-1 transition ${
                        form.image_url === preset.url
                          ? "border-[#C8A45D] bg-[#C8A45D]/15"
                          : "border-white/10 hover:border-white/30"
                      }`}
                      title={preset.label}
                    >
                      <img
                        src={preset.url}
                        alt={preset.label}
                        className="w-10 h-10 rounded object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs text-gray-400 mb-1">Gemstone Title *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Swat Valley Royal Emerald"
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    SKU (Auto if blank)
                  </label>
                  <input
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="MGS-EMR-XXXX"
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2 text-sm text-white font-mono uppercase focus:outline-none focus:border-[#C8A45D]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Gem Type *</label>
                  <select
                    value={form.gem_type}
                    onChange={(e) => setForm({ ...form, gem_type: e.target.value })}
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  >
                    {GEM_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Carat Weight *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={form.carat}
                    onChange={(e) => setForm({ ...form, carat: e.target.value })}
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Listing Date *</label>
                  <input
                    type="date"
                    required
                    value={form.listed_date}
                    onChange={(e) => setForm({ ...form, listed_date: e.target.value })}
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Cut</label>
                  <select
                    value={form.cut}
                    onChange={(e) => setForm({ ...form, cut: e.target.value })}
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  >
                    {GEM_CUTS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Clarity</label>
                  <select
                    value={form.clarity}
                    onChange={(e) => setForm({ ...form, clarity: e.target.value })}
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  >
                    {GEM_CLARITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Origin</label>
                  <select
                    value={form.origin}
                    onChange={(e) => setForm({ ...form, origin: e.target.value })}
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  >
                    {GEM_ORIGINS.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Color</label>
                  <input
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Treatment</label>
                  <select
                    value={form.treatment}
                    onChange={(e) => setForm({ ...form, treatment: e.target.value })}
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  >
                    {GEM_TREATMENTS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Certification</label>
                  <select
                    value={form.certification}
                    onChange={(e) => setForm({ ...form, certification: e.target.value })}
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  >
                    {GEM_CERTIFICATIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Base Price (USD) *</label>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    required
                    value={form.price_usd}
                    onChange={(e) => setForm({ ...form, price_usd: e.target.value })}
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Compare-at USD</label>
                  <input
                    type="number"
                    step="1"
                    value={form.compare_at_usd}
                    onChange={(e) => setForm({ ...form, compare_at_usd: e.target.value })}
                    placeholder="Optional"
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Dimensions (mm)</label>
                  <input
                    value={form.dimensions}
                    onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                    placeholder="e.g. 9.2 x 7.4 x 5.1 mm"
                    className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                  />
                </div>
              </div>

              {/* Live Multi-Currency Preview */}
              {previewPriceUsd > 0 && (
                <div className="rounded-xl bg-[#0A0C10] border border-[#C8A45D]/25 p-3 text-xs text-gray-300 flex flex-wrap gap-4">
                  <span className="text-[#C8A45D] font-semibold">Auto Live Preview:</span>
                  <span>PKR: {formatCurrencyAmount(convertUsd(previewPriceUsd, "PKR", rates), "PKR")}</span>
                  <span>AED: {formatCurrencyAmount(convertUsd(previewPriceUsd, "AED", rates), "AED")}</span>
                  <span>GBP: {formatCurrencyAmount(convertUsd(previewPriceUsd, "GBP", rates), "GBP")}</span>
                  <span>EUR: {formatCurrencyAmount(convertUsd(previewPriceUsd, "EUR", rates), "EUR")}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-5 text-xs text-gray-300">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_unique}
                    onChange={(e) => setForm({ ...form, is_unique: e.target.checked })}
                    className="accent-[#C8A45D]"
                  />
                  Unique 1-of-1 Collector Piece
                </label>
                {!form.is_unique && (
                  <div className="flex items-center gap-2">
                    <span>Stock Qty:</span>
                    <input
                      type="number"
                      min="1"
                      value={form.stock_qty}
                      onChange={(e) => setForm({ ...form, stock_qty: e.target.value })}
                      className="w-20 rounded-lg bg-[#0A0C10] border border-white/15 px-2.5 py-1 text-xs text-white"
                    />
                  </div>
                )}
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_daily_arrival}
                    onChange={(e) => setForm({ ...form, is_daily_arrival: e.target.checked })}
                    className="accent-[#C8A45D]"
                  />
                  Show in Today&apos;s Arrivals
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                    className="accent-[#C8A45D]"
                  />
                  Featured Stone
                </label>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Gemological notes, luster, provenance..."
                  className="w-full rounded-xl bg-[#0A0C10] border border-white/15 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
                />
              </div>

              {formError && (
                <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-4 py-2.5 text-xs text-rose-300">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-white/15 text-xs font-semibold text-gray-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#C8A45D] to-[#A6813B] text-[#0A0C10] text-xs font-bold hover:brightness-110 disabled:opacity-60"
                >
                  {saving ? "Saving..." : form.id ? "Save Changes" : "Publish Daily Listing"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
