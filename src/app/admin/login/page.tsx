"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Shield, Lock, Mail, ArrowLeft } from "lucide-react";
import { STORE_NAME } from "@/lib/constants";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@marijgems.com");
  const [password, setPassword] = useState("admin123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Invalid login credentials.");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-[#12161F] border border-[#C8A45D]/35 p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-[#C8A45D] to-[#7B5D22] flex items-center justify-center">
            <Shield className="w-6 h-6 text-[#0A0C10]" />
          </div>
          <div className="text-xs uppercase tracking-[0.2em] text-[#C8A45D] font-semibold">
            {STORE_NAME}
          </div>
          <h1 className="font-serif-display text-3xl font-bold text-[#F5F2EB]">
            Admin Vault Sign In
          </h1>
          <p className="text-xs text-gray-400">
            Manage daily gemstone listings, online orders, and viewing bookings.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Admin Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-[#0A0C10] border border-white/15 pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl bg-[#0A0C10] border border-white/15 pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8A45D]"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-4 py-2.5 text-xs text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C8A45D] to-[#A6813B] text-[#0A0C10] font-bold text-sm hover:brightness-110 transition disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Access Admin Panel"}
          </button>
        </form>

        <div className="rounded-xl bg-[#0A0C10] border border-white/10 p-3.5 text-xs text-gray-400 space-y-1">
          <div className="font-semibold text-[#E4CA90]">Default Admin Credentials</div>
          <div>
            Email: <span className="font-mono text-gray-200">admin@marijgems.com</span>
          </div>
          <div>
            Password: <span className="font-mono text-gray-200">admin123</span>
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#E4CA90]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
