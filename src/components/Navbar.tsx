"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Gem,
  ShoppingBag,
  PhoneCall,
  Calendar,
  Search,
  Shield,
  Menu,
  X,
  MessageCircle,
} from "lucide-react";
import CurrencySwitcher from "@/components/CurrencySwitcher";
import { useCart } from "@/context/CartContext";
import {
  STORE_NAME,
  STORE_PHONE,
  STORE_PHONE_INTL,
  buildWhatsAppUrl,
} from "@/lib/constants";

export default function Navbar() {
  const pathname = usePathname();
  const { itemCount, setDrawerOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Gem Vault" },
    { href: "/#daily-arrivals", label: "Today's Gems" },
    { href: "/booking", label: "Book Viewing" },
    { href: "/track", label: "Track Order" },
    { href: "/admin", label: "Admin Panel" },
  ];

  return (
    <header className="sticky top-0 z-40">
      {/* Top Contact Announcement Bar */}
      <div className="bg-gradient-to-r from-[#12161F] via-[#1B1710] to-[#12161F] border-b border-[#C8A45D]/25 text-xs">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-gray-300">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>
              <strong className="text-[#E4CA90]">{STORE_NAME}</strong> — Natural Certified Stones & Daily Arrivals
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={`tel:${STORE_PHONE_INTL}`}
              className="inline-flex items-center gap-1.5 text-[#E4CA90] hover:text-white font-semibold transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Contact for Info & Price: {STORE_PHONE}</span>
            </a>
            <a
              href={buildWhatsAppUrl(
                "Assalam o Alaikum Marij Gems Stones, I would like information and pricing on your gemstones."
              )}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/25 transition"
            >
              <MessageCircle className="w-3 h-3" />
              WhatsApp {STORE_PHONE}
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="bg-[#0A0C10]/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#C8A45D] to-[#7B5D22] flex items-center justify-center shadow-lg shadow-[#C8A45D]/20 group-hover:scale-105 transition">
              <Gem className="w-5 h-5 text-[#0A0C10]" />
            </div>
            <div>
              <div className="font-serif-display text-xl sm:text-2xl font-bold tracking-wide text-[#F5F2EB] leading-none">
                {STORE_NAME}
              </div>
              <div className="text-[10px] tracking-[0.22em] uppercase text-[#C8A45D] mt-0.5">
                Fine Natural Gemstones
              </div>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href.replace("/#", "/"));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition ${
                    active
                      ? "text-[#E4CA90]"
                      : "text-gray-300 hover:text-[#F5F2EB]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <CurrencySwitcher />

            <Link
              href="/booking"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#C8A45D]/40 px-3.5 py-1.5 text-xs font-semibold text-[#E4CA90] hover:bg-[#C8A45D]/15 transition"
            >
              <Calendar className="w-3.5 h-3.5" />
              Book
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-full bg-[#171C27] border border-white/15 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[#F5F2EB] hover:border-[#C8A45D]/60 transition"
            >
              <ShoppingBag className="w-4 h-4 text-[#C8A45D]" />
              <span className="hidden sm:inline">Bag</span>
              {itemCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-[#C8A45D] text-[#0A0C10] text-[11px] font-bold">
                  {itemCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg border border-white/10 text-gray-300 hover:text-white"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#0E121A] px-4 py-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-2.5 px-3 rounded-xl text-sm text-gray-200 hover:bg-white/5"
              >
                <span>{link.label}</span>
                {link.href === "/admin" && <Shield className="w-4 h-4 text-[#C8A45D]" />}
                {link.href === "/track" && <Search className="w-4 h-4 text-[#C8A45D]" />}
              </Link>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
}
