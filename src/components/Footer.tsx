"use client";

import React from "react";
import Link from "next/link";
import { Gem, PhoneCall, MessageCircle, ShieldCheck, Globe, Calendar } from "lucide-react";
import {
  STORE_NAME,
  STORE_PHONE,
  STORE_PHONE_INTL,
  STORE_EMAIL,
  STORE_LOCATION,
  buildWhatsAppUrl,
} from "@/lib/constants";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#07090D] text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3 md:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#C8A45D] to-[#7B5D22] flex items-center justify-center">
              <Gem className="w-4 h-4 text-[#0A0C10]" />
            </div>
            <span className="font-serif-display text-2xl font-bold text-[#F5F2EB]">
              {STORE_NAME}
            </span>
          </div>
          <p className="text-sm text-gray-400 max-w-md leading-relaxed">
            Curated natural emeralds, rubies, sapphires, diamonds, aquamarines, and rare collector specimens. Daily vault additions with automatic live multi-currency conversion and insured worldwide dispatch.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <a
              href={`tel:${STORE_PHONE_INTL}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#C8A45D]/15 border border-[#C8A45D]/40 px-4 py-2 text-xs font-semibold text-[#E4CA90] hover:bg-[#C8A45D]/25 transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              Call for Info & Price: {STORE_PHONE}
            </a>
            <a
              href={buildWhatsAppUrl(
                "Assalam o Alaikum Marij Gems Stones, I would like information and pricing."
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-500/35 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp {STORE_PHONE}
            </a>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C8A45D]">
            Client Concierge
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/" className="hover:text-[#E4CA90] transition">
                Browse Gemstone Vault
              </Link>
            </li>
            <li>
              <Link href="/#daily-arrivals" className="hover:text-[#E4CA90] transition">
                Today&apos;s Daily Gem Arrivals
              </Link>
            </li>
            <li>
              <Link href="/booking" className="hover:text-[#E4CA90] transition">
                Book Private Viewing / Hold Stone
              </Link>
            </li>
            <li>
              <Link href="/track" className="hover:text-[#E4CA90] transition">
                Track Order or Booking
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-[#E4CA90] transition">
                Admin Daily Listing Panel
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C8A45D]">
            Contact & Guarantees
          </h3>
          <div className="space-y-2.5 text-sm text-gray-400">
            <div className="flex items-start gap-2">
              <PhoneCall className="w-4 h-4 text-[#C8A45D] mt-0.5 shrink-0" />
              <div>
                <div className="text-[#F5F2EB] font-semibold">{STORE_PHONE}</div>
                <div className="text-xs">Direct Info, Price & Video Inspection</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C8A45D] mt-0.5 shrink-0" />
              <div className="text-xs">GIA / GRS / SSEF / IGI Certified Authenticity</div>
            </div>
            <div className="flex items-start gap-2">
              <Globe className="w-4 h-4 text-[#C8A45D] mt-0.5 shrink-0" />
              <div className="text-xs">{STORE_LOCATION}</div>
            </div>
            <div className="flex items-start gap-2">
              <Calendar className="w-4 h-4 text-[#C8A45D] mt-0.5 shrink-0" />
              <div className="text-xs">{STORE_EMAIL}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <span>
            © {new Date().getFullYear()} {STORE_NAME}. All rights reserved.
          </span>
          <span>
            Information & Price Line: <strong className="text-[#E4CA90]">{STORE_PHONE}</strong>
          </span>
        </div>
      </div>
    </footer>
  );
}
