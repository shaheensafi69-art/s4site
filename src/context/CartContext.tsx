"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { ProductTier, S4_PRODUCT } from "@/lib/products";

export interface CartItem {
  id: string;
  name: string;
  volume: string;
  tierName: string;
  packUnits: number; // e.g., 1 for single, 2 for duo, 3 for trio
  quantity: number; // number of packs selected
  priceGBP: number;
  priceUSD: number;
  priceEUR: number;
  originalPriceGBP: number;
  savingsGBP: number;
  image: string;
}

export type Currency = "GBP" | "USD" | "EUR";

interface CartContextType {
  items: CartItem[];
  currency: Currency;
  setCurrency: (c: Currency) => void;
  addItem: (tier: ProductTier, packCount?: number) => void;
  updateQuantity: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  totalUnitsCount: number; // actual serum bottles count
  totalPacksCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  promoCode: string;
  promoError: string | null;
  promoDiscountPercent: number;
  applyPromoCode: (code: string) => boolean;
  removePromoCode: () => void;
  currencySymbol: string;
  formatPrice: (amountInGBP: number) => string;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CURRENCY_RATES: Record<Currency, { rate: number; symbol: string }> = {
  GBP: { rate: 1.0, symbol: "£" },
  USD: { rate: 1.28, symbol: "$" },
  EUR: { rate: 1.18, symbol: "€" },
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [currency, setCurrency] = useState<Currency>("GBP");
  const [promoCode, setPromoCode] = useState<string>("");
  const [promoDiscountPercent, setPromoDiscountPercent] = useState<number>(0);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [availableVouchers, setAvailableVouchers] = useState<
    Array<{ code: string; discountPercent: number; active: boolean }>
  >([
    { code: "VIP10", discountPercent: 10, active: true },
    { code: "MAISON20", discountPercent: 20, active: true },
    { code: "SAFICLUB", discountPercent: 15, active: true },
    { code: "LONDON", discountPercent: 12, active: true },
    { code: "WELCOME5", discountPercent: 10, active: true },
  ]);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState<number>(0.0);

  // Fetch dynamic store vouchers & shipping rules
  useEffect(() => {
    fetch("/api/product")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.product) {
          if (data.product.vouchers && data.product.vouchers.length > 0) {
            setAvailableVouchers(
              data.product.vouchers.map((v: { code: string; discount_percent?: number; discountPercent?: number; is_active?: boolean; active?: boolean }) => ({
                code: v.code,
                discountPercent: v.discount_percent ?? v.discountPercent ?? 10,
                active: v.is_active ?? v.active ?? true,
              }))
            );
          }
        }
      })
      .catch((e) => console.warn("Failed to load store settings for cart:", e));
  }, []);

  // Initialize from LocalStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("s4_beauty_cart");
      const savedCurrency = localStorage.getItem("s4_beauty_currency");
      const savedPromo = localStorage.getItem("s4_beauty_promo");

      if (savedCart) {
        setItems(JSON.parse(savedCart));
      }
      if (savedCurrency && (savedCurrency === "GBP" || savedCurrency === "USD" || savedCurrency === "EUR")) {
        setCurrency(savedCurrency as Currency);
      }
      if (savedPromo) {
        const { code, percent } = JSON.parse(savedPromo);
        setPromoCode(code);
        setPromoDiscountPercent(percent);
      }
    } catch (e) {
      console.warn("Failed to read cart from localStorage:", e);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem("s4_beauty_cart", JSON.stringify(items));
      localStorage.setItem("s4_beauty_currency", currency);
      if (promoCode) {
        localStorage.setItem(
          "s4_beauty_promo",
          JSON.stringify({ code: promoCode, percent: promoDiscountPercent })
        );
      } else {
        localStorage.removeItem("s4_beauty_promo");
      }
    } catch (e) {
      console.warn("Failed to persist cart:", e);
    }
  }, [items, currency, promoCode, promoDiscountPercent, isInitialized]);

  const addItem = (tier: ProductTier, packCount = 1) => {
    setItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.tierName === tier.name);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += packCount;
        return updated;
      }
      const newItem: CartItem = {
        id: `s4-tier-${tier.quantity}-${Date.now()}`,
        name: S4_PRODUCT.name,
        volume: S4_PRODUCT.volume,
        tierName: tier.name,
        packUnits: tier.quantity,
        quantity: packCount,
        priceGBP: tier.priceGBP,
        priceUSD: tier.priceUSD,
        priceEUR: tier.priceEUR,
        originalPriceGBP: tier.originalPriceGBP,
        savingsGBP: tier.savingsGBP,
        image: S4_PRODUCT.images.gallery[tier.quantity - 1] || S4_PRODUCT.images.hero,
      };
      return [...prev, newItem];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setItems([]);
    setPromoCode("");
    setPromoDiscountPercent(0);
    setPromoError(null);
  };

  const applyPromoCode = (code: string) => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setPromoError("Please enter a valid voucher or promo code.");
      return false;
    }

    // Check active vouchers from store settings
    const match = availableVouchers.find((v) => v.code === trimmed && v.active);

    if (match) {
      setPromoCode(match.code);
      setPromoDiscountPercent(match.discountPercent);
      setPromoError(null);
      return true;
    } else {
      setPromoError("Invalid code. Try 'VIP10' for 10% exclusive salon discount.");
      return false;
    }
  };

  const removePromoCode = () => {
    setPromoCode("");
    setPromoDiscountPercent(0);
    setPromoError(null);
  };

  // Calculations
  const totalPacksCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalUnitsCount = items.reduce((sum, item) => sum + item.packUnits * item.quantity, 0);

  const subtotalGBP = items.reduce((sum, item) => sum + item.priceGBP * item.quantity, 0);
  const discountGBP = (subtotalGBP * promoDiscountPercent) / 100;
  // Free UK Royal Mail Tracked 24 when cart >= freeShippingThreshold, otherwise £3.99
  const shippingGBP = subtotalGBP > 0 ? (subtotalGBP >= freeShippingThreshold ? 0 : 3.99) : 0;
  const totalGBP = Math.max(0, subtotalGBP - discountGBP + shippingGBP);

  const rate = CURRENCY_RATES[currency].rate;
  const currencySymbol = CURRENCY_RATES[currency].symbol;

  const subtotal = subtotalGBP * rate;
  const discount = discountGBP * rate;
  const shipping = shippingGBP * rate;
  const total = totalGBP * rate;

  const formatPrice = (amountInGBP: number) => {
    const converted = amountInGBP * rate;
    return `${currencySymbol}${converted.toFixed(2)}`;
  };

  return (
    <CartContext.Provider
      value={{
        items,
        currency,
        setCurrency,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalUnitsCount,
        totalPacksCount,
        subtotal,
        discount,
        shipping,
        total,
        promoCode,
        promoError,
        promoDiscountPercent,
        applyPromoCode,
        removePromoCode,
        currencySymbol,
        formatPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
