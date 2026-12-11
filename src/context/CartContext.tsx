"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { GemRecord } from "@/lib/db";

export interface CartItem {
  gemId: number;
  sku: string;
  name: string;
  gemType: string;
  carat: number;
  origin: string;
  certification: string;
  priceUsd: number;
  imageUrl: string;
  isUnique: boolean;
  maxStock: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (gem: GemRecord) => void;
  removeItem: (gemId: number) => void;
  updateQty: (gemId: number, qty: number) => void;
  clearCart: () => void;
  isInCart: (gemId: number) => boolean;
  subtotalUsd: number;
  itemCount: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const CART_STORAGE_KEY = "marij_gems_cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore invalid storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const addItem = useCallback((gem: GemRecord) => {
    if (gem.status !== "available" || gem.stock_qty < 1) return;
    setItems((prev) => {
      const existing = prev.find((i) => i.gemId === gem.id);
      if (existing) {
        if (gem.is_unique === 1) return prev;
        return prev.map((i) =>
          i.gemId === gem.id
            ? { ...i, quantity: Math.min(i.maxStock, i.quantity + 1) }
            : i
        );
      }
      return [
        ...prev,
        {
          gemId: gem.id,
          sku: gem.sku,
          name: gem.name,
          gemType: gem.gem_type,
          carat: gem.carat,
          origin: gem.origin,
          certification: gem.certification,
          priceUsd: gem.price_usd,
          imageUrl: gem.image_url,
          isUnique: gem.is_unique === 1,
          maxStock: gem.stock_qty,
          quantity: 1,
        },
      ];
    });
    setDrawerOpen(true);
  }, []);

  const removeItem = useCallback((gemId: number) => {
    setItems((prev) => prev.filter((i) => i.gemId !== gemId));
  }, []);

  const updateQty = useCallback((gemId: number, qty: number) => {
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.gemId !== gemId));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.gemId === gemId
          ? { ...i, quantity: i.isUnique ? 1 : Math.min(i.maxStock, qty) }
          : i
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const isInCart = useCallback(
    (gemId: number) => items.some((i) => i.gemId === gemId),
    [items]
  );

  const subtotalUsd = items.reduce(
    (sum, item) => sum + item.priceUsd * item.quantity,
    0
  );
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        drawerOpen,
        setDrawerOpen,
        addItem,
        removeItem,
        updateQty,
        clearCart,
        isInCart,
        subtotalUsd,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
