"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { STORE_PHONE, buildWhatsAppUrl } from "@/lib/constants";

export default function WhatsAppFloat() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <a
      href={buildWhatsAppUrl(
        "Assalam o Alaikum Marij Gems Stones, I would like information and pricing for a gemstone."
      )}
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 shadow-2xl shadow-emerald-950/70 border border-emerald-400/40 transition hover:scale-105"
      title={`Contact Marij Gems Stones on WhatsApp (${STORE_PHONE})`}
    >
      <MessageCircle className="w-4 h-4 fill-current" />
      <div className="text-left leading-tight">
        <div className="text-[10px] uppercase tracking-wider text-emerald-100">
          Info & Price
        </div>
        <div className="text-xs font-bold">{STORE_PHONE}</div>
      </div>
    </a>
  );
}
