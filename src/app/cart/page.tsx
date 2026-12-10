"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart, Currency } from "@/context/CartContext";
import { S4_PRODUCT } from "@/lib/products";

export default function CartPage() {
  const router = useRouter();
  const {
    items,
    currency,
    setCurrency,
    updateQuantity,
    removeItem,
    clearCart,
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
    addItem,
  } = useCart();

  const [promoInput, setPromoInput] = useState("");

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (applyPromoCode(promoInput)) {
      setPromoInput("");
    }
  };

  // Calculate free shipping progress (free at £35)
  // Subtotal in GBP
  const rawSubtotalGBP = subtotal / (currency === "USD" ? 1.28 : currency === "EUR" ? 1.18 : 1.0);
  const freeShippingThresholdGBP = 35;
  const progressPercent = Math.min(100, Math.round((rawSubtotalGBP / freeShippingThresholdGBP) * 100));
  const amountNeededGBP = Math.max(0, freeShippingThresholdGBP - rawSubtotalGBP);

  return (
    <div className="min-h-screen bg-[#F8F8FA] text-[#1D1D1F] flex flex-col selection:bg-[#1D1D1F] selection:text-white">
      <Header />

      <main className="flex-1 pt-28 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header & Currency bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-8 border-b border-black/[0.06] gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#86868B]">
                Curated Atelier
              </span>
              <h1 className="text-3xl sm:text-4xl font-serif font-medium text-neutral-950 mt-1">
                Your Shopping Bag
              </h1>
            </div>

            {/* Currency selector */}
            <div className="flex items-center gap-2 self-start sm:self-auto bg-white border border-black/[0.06] p-1.5 rounded-full shadow-xs">
              <span className="text-xs text-neutral-400 pl-2">Currency:</span>
              {(["GBP", "USD", "EUR"] as Currency[]).map((cur) => (
                <button
                  key={cur}
                  onClick={() => setCurrency(cur)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                    currency === cur
                      ? "bg-neutral-900 text-white shadow-xs"
                      : "text-neutral-500 hover:text-neutral-900"
                  }`}
                >
                  {cur === "GBP" ? "£ GBP" : cur === "USD" ? "$ USD" : "€ EUR"}
                </button>
              ))}
            </div>
          </div>

          {/* Empty State */}
          {items.length === 0 ? (
            <div className="py-20 text-center max-w-lg mx-auto">
              <div className="w-20 h-20 mx-auto rounded-3xl bg-white border border-black/[0.06] shadow-sm flex items-center justify-center text-neutral-400 mb-6">
                <svg className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
              </div>

              <h2 className="text-2xl font-serif font-medium text-neutral-950 mb-2">
                Your shopping bag is empty
              </h2>
              <p className="text-xs sm:text-sm text-neutral-500 mb-8 leading-relaxed">
                Experience the 60-day eyelash transformation powered by Swiss cellular peptides. Every order includes tracked UK dispatch.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/product"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-neutral-950 text-white font-bold text-sm hover:bg-black transition-all shadow-md"
                >
                  Explore S4 HEL Atelier
                </Link>
                <button
                  onClick={() => addItem(S4_PRODUCT.tiers[1])}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white border border-black/[0.08] text-neutral-900 font-semibold text-sm hover:bg-neutral-50 transition-all shadow-xs"
                >
                  Add Duo Ritual (£70)
                </button>
              </div>
            </div>
          ) : (
            /* Items + Summary Layout */
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              
              {/* Left Column: Cart Items (8 cols) */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Free Shipping Progress Card */}
                <div className="p-4 rounded-2xl bg-white border border-emerald-500/20 shadow-xs">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-neutral-900 flex items-center gap-1.5">
                      <span>🇬🇧</span>
                      {rawSubtotalGBP >= freeShippingThresholdGBP ? (
                        <span className="text-emerald-700">
                          Congratulations! You unlocked complimentary UK Tracked 24 delivery.
                        </span>
                      ) : (
                        <span>
                          Add <strong>{formatPrice(amountNeededGBP)}</strong> more for FREE UK Tracked 24.
                        </span>
                      )}
                    </span>
                    <span className="font-bold text-neutral-500">{progressPercent}%</span>
                  </div>
                  <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Items List */}
                <div className="bg-white rounded-3xl border border-black/[0.06] shadow-sm divide-y divide-neutral-100 overflow-hidden">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      {/* Product Thumbnail & Details */}
                      <div className="flex items-center gap-4">
                        <div className="relative w-20 h-20 rounded-2xl bg-neutral-50 border border-neutral-100 overflow-hidden flex-shrink-0 flex items-center justify-center">
                          <Image
                            src={item.image}
                            alt={item.name}
                            width={80}
                            height={80}
                            className="object-contain p-1"
                          />
                        </div>

                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                            {item.volume} • Batch #04
                          </span>
                          <h3 className="text-base font-bold text-neutral-900 leading-snug">
                            {item.name}
                          </h3>
                          <p className="text-xs text-neutral-500 mt-0.5 font-medium">
                            {item.tierName}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs font-bold text-neutral-900">
                              {formatPrice(item.priceGBP)}
                            </span>
                            {item.originalPriceGBP > item.priceGBP && (
                              <span className="text-[11px] text-neutral-400 line-through">
                                {formatPrice(item.originalPriceGBP)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Stepper, Subtotal & Remove */}
                      <div className="flex items-center justify-between w-full sm:w-auto sm:gap-6 pt-3 sm:pt-0 border-t sm:border-0 border-neutral-100">
                        {/* Stepper */}
                        <div className="flex items-center bg-neutral-50 border border-black/[0.06] rounded-xl px-2 py-1">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-6 h-6 flex items-center justify-center text-neutral-600 hover:text-neutral-950 font-bold"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-neutral-900">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-6 h-6 flex items-center justify-center text-neutral-600 hover:text-neutral-950 font-bold"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        {/* Line Total */}
                        <div className="text-right min-w-[70px]">
                          <span className="text-sm font-bold text-neutral-950">
                            {formatPrice(item.priceGBP * item.quantity)}
                          </span>
                        </div>

                        {/* Remove button */}
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-neutral-400 hover:text-red-600 transition-colors p-1"
                          title="Remove item"
                          aria-label="Remove item"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Cart Action Buttons */}
                <div className="flex items-center justify-between pt-2">
                  <Link
                    href="/product"
                    className="text-xs font-semibold text-neutral-600 hover:text-neutral-950 flex items-center gap-1.5"
                  >
                    <span>←</span> Continue Browsing Atelier
                  </Link>

                  <button
                    onClick={clearCart}
                    className="text-xs text-neutral-400 hover:text-red-600 transition-colors"
                  >
                    Clear shopping bag
                  </button>
                </div>
              </div>

              {/* Right Column: Order Summary (4 cols) */}
              <div className="lg:col-span-4 space-y-5">
                <div className="p-6 rounded-3xl bg-white border border-black/[0.06] shadow-sm space-y-5">
                  <h2 className="text-lg font-bold text-neutral-950">
                    Order Summary
                  </h2>

                  {/* Pricing Breakdown */}
                  <div className="space-y-3 text-xs sm:text-sm text-neutral-600 border-b border-neutral-100 pb-5">
                    <div className="flex items-center justify-between">
                      <span>Bag Subtotal</span>
                      <span className="font-semibold text-neutral-900">
                        {currencySymbol}{subtotal.toFixed(2)}
                      </span>
                    </div>

                    {discount > 0 && (
                      <div className="flex items-center justify-between text-emerald-700 font-semibold">
                        <span>VIP Discount ({promoDiscountPercent}%)</span>
                        <span>-{currencySymbol}{discount.toFixed(2)}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <span>UK Tracked 24</span>
                        {shipping === 0 && (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                            FREE
                          </span>
                        )}
                      </span>
                      <span className="font-semibold text-neutral-900">
                        {shipping === 0 ? "Complimentary" : `${currencySymbol}${shipping.toFixed(2)}`}
                      </span>
                    </div>
                  </div>

                  {/* Promo Code Box */}
                  <div className="space-y-2">
                    {promoCode ? (
                      <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl text-xs text-emerald-800">
                        <span className="font-bold">✓ Code applied: {promoCode} (-{promoDiscountPercent}%)</span>
                        <button
                          onClick={removePromoCode}
                          className="text-xs text-emerald-900 hover:underline font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleApplyPromo} className="space-y-1.5">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={promoInput}
                            onChange={(e) => setPromoInput(e.target.value)}
                            placeholder="VIP Promo (e.g. VIP10)"
                            className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-900"
                          />
                          <button
                            type="submit"
                            className="px-4 py-2 bg-neutral-900 text-white rounded-xl text-xs font-semibold hover:bg-black transition-colors"
                          >
                            Apply
                          </button>
                        </div>
                        {promoError && (
                          <p className="text-[11px] text-red-600 pl-1">{promoError}</p>
                        )}
                      </form>
                    )}
                  </div>

                  {/* Grand Total */}
                  <div className="pt-2 flex items-baseline justify-between border-t border-neutral-100">
                    <div>
                      <span className="text-base font-bold text-neutral-950">Total Due</span>
                      <p className="text-[10px] text-neutral-400">Including VAT & UK handling</p>
                    </div>
                    <span className="text-2xl font-serif font-bold text-neutral-950">
                      {currencySymbol}{total.toFixed(2)}
                    </span>
                  </div>

                  {/* Proceed to Checkout Button */}
                  <button
                    onClick={() => router.push("/checkout")}
                    className="w-full py-4 px-6 rounded-2xl font-bold text-sm bg-neutral-950 text-white hover:bg-black transition-all transform active:scale-[0.98] shadow-md flex items-center justify-center gap-2 group"
                  >
                    <span>Proceed to UK Checkout</span>
                    <svg
                      className="w-4 h-4 transition-transform group-hover:translate-x-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </button>

                  {/* Security Guarantees */}
                  <div className="space-y-2 pt-2 text-[11px] text-neutral-500">
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Dispatched via Royal Mail / DPD Tracked</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>30-Day Eyelash Length & Density Guarantee</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>256-bit Encrypted Checkout & SafiPay Verified</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
}
