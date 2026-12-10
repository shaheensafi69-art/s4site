"use client";

import React, { useState, useEffect } from "react";
import { X, Sparkles, CheckCircle2, ShieldCheck, ArrowRight, Loader2, Check } from "lucide-react";

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultQuantity?: number;
}

interface TierInfo {
  quantity: number;
  name: string;
  badge?: string;
  priceGBP: number;
  originalPriceGBP: number;
  savingsGBP: number;
  description: string;
}

export default function OrderModal({ isOpen, onClose, defaultQuantity = 1 }: OrderModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [quantity, setQuantity] = useState(defaultQuantity);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [createdOrderNumber, setCreatedOrderNumber] = useState("");

  const [tiers, setTiers] = useState<Record<number, TierInfo>>({
    1: { quantity: 1, name: "Single Reserve (3ml)", priceGBP: 39, originalPriceGBP: 55, savingsGBP: 16, description: "60-75 day starter ritual" },
    2: { quantity: 2, name: "Duo Radiance (2x 3ml)", priceGBP: 70, originalPriceGBP: 110, savingsGBP: 40, description: "5-month regimen (Save £40)" },
    3: { quantity: 3, name: "Atelier Trio (3x 3ml)", priceGBP: 94, originalPriceGBP: 165, savingsGBP: 71, description: "9-month master set (Save £71)" },
  });

  useEffect(() => {
    fetch("/api/product")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.product?.tiers) {
          const map: Record<number, TierInfo> = {};
          data.product.tiers.forEach((t: TierInfo) => {
            map[t.quantity] = t;
          });
          setTiers((prev) => ({ ...prev, ...map }));
        }
      })
      .catch(() => {});
  }, []);

  if (!isOpen) return null;

  const selectedTier = tiers[quantity] || {
    quantity,
    name: `${quantity}x Bottles`,
    priceGBP: quantity * 39,
    originalPriceGBP: quantity * 55,
    savingsGBP: 0,
    description: "",
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!customerName.trim() || !phone.trim()) {
      setErrorMsg("Please enter your name and contact phone number.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          address: address.trim() || undefined,
          quantity,
          notes: notes.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit order request.");
      }

      if (data.order?.orderNumber) {
        setCreatedOrderNumber(data.order.orderNumber);
      }
      setSuccess(true);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetAndClose = () => {
    setSuccess(false);
    setErrorMsg("");
    setCustomerName("");
    setPhone("");
    setEmail("");
    setAddress("");
    setNotes("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        onClick={handleResetAndClose}
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white/95 backdrop-blur-2xl border border-black/[0.08] rounded-3xl p-6 sm:p-8 shadow-[0_25px_70px_rgba(0,0,0,0.15)] text-zinc-900 z-10 my-auto">
        {/* Close Button */}
        <button
          onClick={handleResetAndClose}
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-zinc-100 hover:bg-zinc-200 border border-zinc-200/80 flex items-center justify-center text-zinc-500 hover:text-zinc-900 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {success ? (
          <div className="text-center py-8 space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-600 shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-mono tracking-[0.25em] uppercase text-emerald-700 font-semibold block">
                Order Protocol Registered {createdOrderNumber ? `• ${createdOrderNumber}` : ""}
              </span>
              <h3 className="text-2xl sm:text-3xl font-serif text-zinc-900">
                Thank You, {customerName}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 max-w-sm mx-auto leading-relaxed">
                Your order allocation for{" "}
                <span className="font-semibold text-zinc-900">
                  {quantity}x S4 HEL Serum (£{selectedTier.priceGBP.toFixed(2)} GBP)
                </span>{" "}
                has been recorded in the live registry. Our London concierge team will contact you via {phone} shortly.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 text-left text-xs text-zinc-600 space-y-1.5 max-w-sm mx-auto">
              <div className="flex justify-between">
                <span className="text-zinc-500">Allocation:</span>
                <span className="font-semibold text-zinc-900">{quantity}x 3ml Swiss Reserve</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Shipping:</span>
                <span className="font-semibold text-emerald-600">Complimentary Royal Mail Tracked 24</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Total:</span>
                <span className="font-semibold text-zinc-900">£{selectedTier.priceGBP.toFixed(2)} GBP</span>
              </div>
            </div>

            <button
              onClick={handleResetAndClose}
              className="px-8 py-3 rounded-full text-xs uppercase tracking-widest font-semibold bg-[#111827] text-white hover:bg-black transition-all shadow-sm"
            >
              Close Window
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Modal Header */}
            <div className="space-y-1.5 text-left pr-8">
              <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-zinc-500 font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-[#B27B66]" />
                Direct Maison Acquisition • Live UK Registry
              </span>
              <h3 className="text-2xl sm:text-3xl font-serif text-zinc-900">
                Reserve S4 HEL Serum
              </h3>
              <p className="text-xs text-zinc-500">
                Swiss Cellular Formula • Official London Atelier • 3ml Bottle
              </p>
            </div>

            {/* Quantity Selector Tiers */}
            <div className="space-y-2 pt-1 text-left">
              <label className="text-[11px] font-semibold text-zinc-700 tracking-wider uppercase block">
                Select Allocation Package:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { qty: 1, label: "1 Bottle", sub: "3ml Solo", price: `£${tiers[1]?.priceGBP || 39}` },
                  { qty: 2, label: "2 Bottles", sub: "Save £40 (Popular)", price: `£${tiers[2]?.priceGBP || 70}` },
                  { qty: 3, label: "3 Bottles", sub: "Save £71 (Best Value)", price: `£${tiers[3]?.priceGBP || 94}` },
                ].map((tier) => (
                  <button
                    key={tier.qty}
                    type="button"
                    onClick={() => setQuantity(tier.qty)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      quantity === tier.qty
                        ? "bg-zinc-900 text-white border-zinc-900 shadow-md"
                        : "bg-zinc-50 hover:bg-zinc-100 border-zinc-200 text-zinc-800"
                    }`}
                  >
                    <span className="text-xs font-semibold block">{tier.label}</span>
                    <span className={`text-[10px] block pt-0.5 ${quantity === tier.qty ? "text-zinc-300" : "text-zinc-500"}`}>
                      {tier.sub}
                    </span>
                    <span className={`text-sm font-serif font-bold block pt-1 ${quantity === tier.qty ? "text-white" : "text-zinc-900"}`}>
                      {tier.price}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-3 text-left">
              <div>
                <label className="text-[11px] font-semibold text-zinc-700 uppercase tracking-wider block mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lady Eleanor Vance"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder-zinc-400 text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-zinc-900 transition-all shadow-inner"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-700 uppercase tracking-wider block mb-1">
                    Phone / WhatsApp <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+44 7477 218671"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder-zinc-400 text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-zinc-900 transition-all shadow-inner"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-zinc-700 uppercase tracking-wider block mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="client@london-atelier.co.uk"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder-zinc-400 text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-zinc-900 transition-all shadow-inner"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-zinc-700 uppercase tracking-wider block mb-1">
                  Delivery Destination
                </label>
                <input
                  type="text"
                  placeholder="Kensington, London W8, United Kingdom"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder-zinc-400 text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-zinc-900 transition-all shadow-inner"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {errorMsg}
              </div>
            )}

            {/* Total and Submit */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-200">
              <div className="text-left w-full sm:w-auto">
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">
                  Total Allocation Price
                </span>
                <span className="text-2xl font-serif font-bold text-zinc-900">
                  £{selectedTier.priceGBP.toFixed(2)} GBP
                </span>
                <span className="text-[10px] text-emerald-600 block">
                  Royal Mail Tracked 24 Included
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold bg-[#111827] text-white hover:bg-black disabled:opacity-50 transition-all shadow-md flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Allocating...</span>
                  </>
                ) : (
                  <>
                    <span>Confirm Order</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
