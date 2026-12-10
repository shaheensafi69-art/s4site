"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";

const COUNTRIES = [
  { code: "GB", name: "United Kingdom 🇬🇧", prefix: "+44" },
  { code: "US", name: "United States 🇺🇸", prefix: "+1" },
  { code: "AE", name: "United Arab Emirates 🇦🇪", prefix: "+971" },
  { code: "DE", name: "Germany 🇩🇪", prefix: "+49" },
  { code: "FR", name: "France 🇫🇷", prefix: "+33" },
  { code: "CH", name: "Switzerland 🇨🇭", prefix: "+41" },
  { code: "CA", name: "Canada 🇨🇦", prefix: "+1" },
  { code: "AU", name: "Australia 🇦🇺", prefix: "+61" },
];

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    subtotal,
    discount,
    promoCode,
    promoDiscountPercent,
    currency,
    currencySymbol,
    clearCart,
    totalUnitsCount,
  } = useCart();

  // Form Fields
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phonePrefix: "+44",
    phone: "",
    country: "United Kingdom 🇬🇧",
    addressLine1: "",
    addressLine2: "",
    city: "London",
    county: "Greater London",
    postcode: "",
    deliveryOption: "royal_mail_24", // royal_mail_24 | dpd_pre12 | dhl_express
    paymentMethod: "safipay", // safipay | card | apple_pay | whatsapp
    orderNotes: "",
    agreeToTerms: true,
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [orderComplete, setOrderComplete] = useState(false);
  const [confirmedOrderRef, setConfirmedOrderRef] = useState<string>("");

  // Delivery Pricing
  const deliveryCosts: Record<string, number> = {
    royal_mail_24: subtotal >= 35 ? 0 : 3.99,
    dpd_pre12: 7.5,
    dhl_express: 14.0,
  };

  const deliveryFee = deliveryCosts[formData.deliveryOption] || 0;
  const finalTotal = Math.max(0, subtotal - discount + deliveryFee);
  const vatAmount = (finalTotal * 0.2) / 1.2; // 20% UK VAT included

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!formData.firstName || !formData.lastName) {
      setErrorMsg("Please provide your full recipient name.");
      return;
    }
    if (!formData.email || !formData.email.includes("@")) {
      setErrorMsg("Please provide a valid email address for dispatch updates.");
      return;
    }
    if (!formData.phone) {
      setErrorMsg("Please provide your contact phone number.");
      return;
    }
    if (!formData.addressLine1 || !formData.city || !formData.postcode) {
      setErrorMsg("Please complete all required postal address fields.");
      return;
    }

    setLoading(true);

    try {
      const fullCustomerName = `${formData.firstName.trim()} ${formData.lastName.trim()}`;
      const fullPhone = `${formData.phonePrefix} ${formData.phone.trim()}`;
      const formattedAddress = [
        formData.addressLine1.trim(),
        formData.addressLine2 ? formData.addressLine2.trim() : null,
        formData.city.trim(),
        formData.county ? formData.county.trim() : null,
        formData.postcode.trim().toUpperCase(),
        formData.country,
      ]
        .filter(Boolean)
        .join(", ");

      const itemsSummary = items
        .map((i) => `${i.quantity}x ${i.tierName} (${i.packUnits * i.quantity} bottles)`)
        .join("; ");

      const combinedNotes = [
        `Items: ${itemsSummary}`,
        `Payment: ${formData.paymentMethod.toUpperCase()}`,
        `Delivery: ${formData.deliveryOption}`,
        promoCode ? `Promo: ${promoCode} (-${promoDiscountPercent}%)` : null,
        formData.orderNotes ? `Customer Notes: ${formData.orderNotes}` : null,
      ]
        .filter(Boolean)
        .join(" | ");

      const orderRef = `S4-UK-${Math.floor(100000 + Math.random() * 900000)}`;

      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: fullCustomerName,
          phone: fullPhone,
          email: formData.email,
          address: formattedAddress,
          quantity: totalUnitsCount || 1,
          totalPrice: `${currencySymbol}${finalTotal.toFixed(2)} (${currency})`,
          notes: `[Ref: ${orderRef}] ${combinedNotes}`,
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to submit order.");
      }

      setConfirmedOrderRef(orderRef);
      setOrderComplete(true);
      clearCart();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unexpected error during checkout.";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  // If order complete, show luxury confirmation screen
  if (orderComplete) {
    return (
      <div className="min-h-screen bg-[#F8F8FA] text-[#1D1D1F] flex flex-col">
        <Header />
        <main className="flex-1 pt-32 pb-24 flex items-center justify-center px-4">
          <div className="max-w-xl w-full bg-white rounded-3xl border border-black/[0.06] shadow-xl p-8 sm:p-10 text-center space-y-6">
            <div className="w-20 h-20 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-sm">
              <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                Order Confirmed • UK Dispatch
              </span>
              <h1 className="text-3xl font-serif font-medium text-neutral-950">
                Thank You, {formData.firstName}
              </h1>
              <p className="text-xs sm:text-sm text-neutral-500">
                Your bespoke S4 HEL Eyelash Serum order has been registered in our central UK apothecary database.
              </p>
            </div>

            {/* Order Details Pill */}
            <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-100 text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-neutral-500">Order Reference:</span>
                <span className="font-mono font-bold text-neutral-900">{confirmedOrderRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Recipient:</span>
                <span className="font-semibold text-neutral-900">
                  {formData.firstName} {formData.lastName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Delivery Address:</span>
                <span className="font-medium text-neutral-900 text-right max-w-[240px] truncate">
                  {formData.addressLine1}, {formData.postcode}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Courier:</span>
                <span className="font-medium text-neutral-900">
                  {formData.deliveryOption === "dpd_pre12"
                    ? "DPD Guaranteed Pre-12"
                    : "Royal Mail Tracked 24"}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-neutral-200">
                <span className="font-bold text-neutral-900">Total Charged:</span>
                <span className="font-bold text-neutral-950 text-sm">
                  {currencySymbol}{finalTotal.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-3 pt-2">
              <a
                href={`https://wa.me/447477218671?text=Hello%20S4%20Beauty%2C%20I%20have%20placed%20Order%20${confirmedOrderRef}%20for%20${encodeURIComponent(
                  formData.firstName
                )}%20${encodeURIComponent(
                  formData.lastName
                )}.%20Please%20confirm%20my%20dispatch.`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-6 rounded-2xl font-bold text-xs bg-emerald-600 text-white hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                <span>Track on WhatsApp VIP Concierge</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </a>

              <Link
                href="/"
                className="block w-full py-3 px-6 rounded-2xl font-semibold text-xs text-neutral-700 bg-neutral-100 hover:bg-neutral-200 transition-colors"
              >
                Return to Atelier Home
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // If cart is empty, redirect prompt
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#F8F8FA] text-[#1D1D1F] flex flex-col">
        <Header />
        <main className="flex-1 pt-32 pb-24 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-white rounded-3xl border border-black/[0.06] shadow-sm p-8 text-center space-y-4">
            <h2 className="text-2xl font-serif font-medium text-neutral-950">
              No items to checkout
            </h2>
            <p className="text-xs text-neutral-500">
              Your bag is currently empty. Please select a regimen from our product page first.
            </p>
            <Link
              href="/product"
              className="inline-block mt-4 px-6 py-3 rounded-2xl bg-neutral-950 text-white text-xs font-bold hover:bg-black transition-all"
            >
              Select Your Regimen
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F8FA] text-[#1D1D1F] flex flex-col selection:bg-[#1D1D1F] selection:text-white">
      <Header />

      <main className="flex-1 pt-28 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Checkout Header */}
          <div className="pb-8 border-b border-black/[0.06] mb-8">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#86868B]">
              Secure SSL 256-Bit Checkout
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif font-medium text-neutral-950 mt-1">
              Customer Information & Dispatch
            </h1>
          </div>

          {errorMsg && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-xs font-medium text-red-800 flex items-center gap-2">
              <span>⚠️</span>
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              
              {/* Left Column: Customer Details, Address, Delivery, Payment (7 cols) */}
              <div className="lg:col-span-7 space-y-8">
                
                {/* 1. Contact Information Card */}
                <div className="bg-white rounded-3xl border border-black/[0.06] shadow-sm p-6 sm:p-8 space-y-5">
                  <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                    <h2 className="text-base font-bold text-neutral-950 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-neutral-950 text-white text-xs flex items-center justify-center font-mono">
                        1
                      </span>
                      <span>Customer Contact</span>
                    </h2>
                    <span className="text-xs text-neutral-400">UK & International</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                        First Name *
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        required
                        value={formData.firstName}
                        onChange={handleChange}
                        placeholder="e.g. Eleanor"
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        required
                        value={formData.lastName}
                        onChange={handleChange}
                        placeholder="e.g. Vance"
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-950"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                        Email Address (For Tracking) *
                      </label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="eleanor@example.co.uk"
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-950"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                        Phone / Mobile Number *
                      </label>
                      <div className="flex gap-2">
                        <select
                          name="phonePrefix"
                          value={formData.phonePrefix}
                          onChange={handleChange}
                          className="bg-neutral-50 border border-neutral-200 rounded-xl px-2 py-2.5 text-xs text-neutral-900 focus:outline-none focus:border-neutral-950"
                        >
                          {COUNTRIES.map((c) => (
                            <option key={c.code} value={c.prefix}>
                              {c.prefix} ({c.code})
                            </option>
                          ))}
                        </select>
                        <input
                          type="tel"
                          name="phone"
                          required
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="7477 218671"
                          className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-950"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Dispatch Address Card */}
                <div className="bg-white rounded-3xl border border-black/[0.06] shadow-sm p-6 sm:p-8 space-y-5">
                  <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                    <h2 className="text-base font-bold text-neutral-950 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-neutral-950 text-white text-xs flex items-center justify-center font-mono">
                        2
                      </span>
                      <span>Delivery & Postal Address</span>
                    </h2>
                    <span className="text-xs text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
                      🇬🇧 UK-Priority Hub
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                      Country / Region *
                    </label>
                    <select
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 focus:outline-none focus:border-neutral-950"
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c.code} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                      Street Address / House Name & Number *
                    </label>
                    <input
                      type="text"
                      name="addressLine1"
                      required
                      value={formData.addressLine1}
                      onChange={handleChange}
                      placeholder="e.g. Flat 4, 18 Kensington High Street"
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-950"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                      Apartment, Suite, Unit (Optional)
                    </label>
                    <input
                      type="text"
                      name="addressLine2"
                      value={formData.addressLine2}
                      onChange={handleChange}
                      placeholder="e.g. Royal Building Floor 3"
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-950"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                        City / Town *
                      </label>
                      <input
                        type="text"
                        name="city"
                        required
                        value={formData.city}
                        onChange={handleChange}
                        placeholder="London"
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                        County / State
                      </label>
                      <input
                        type="text"
                        name="county"
                        value={formData.county}
                        onChange={handleChange}
                        placeholder="Greater London"
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                        Postal Code *
                      </label>
                      <input
                        type="text"
                        name="postcode"
                        required
                        value={formData.postcode}
                        onChange={handleChange}
                        placeholder="SW1A 1AA"
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 placeholder-neutral-400 uppercase focus:outline-none focus:border-neutral-950"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Delivery Method Card */}
                <div className="bg-white rounded-3xl border border-black/[0.06] shadow-sm p-6 sm:p-8 space-y-4">
                  <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                    <h2 className="text-base font-bold text-neutral-950 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-neutral-950 text-white text-xs flex items-center justify-center font-mono">
                        3
                      </span>
                      <span>Courier & Dispatch Speed</span>
                    </h2>
                  </div>

                  <div className="space-y-3">
                    {/* Royal Mail */}
                    <label
                      className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                        formData.deliveryOption === "royal_mail_24"
                          ? "bg-neutral-50 border-neutral-950 shadow-xs"
                          : "border-neutral-200 hover:border-neutral-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="deliveryOption"
                          value="royal_mail_24"
                          checked={formData.deliveryOption === "royal_mail_24"}
                          onChange={handleChange}
                          className="text-neutral-950 focus:ring-0"
                        />
                        <div>
                          <p className="text-xs font-bold text-neutral-900">
                            Royal Mail Tracked 24 (UK Next Working Day)
                          </p>
                          <p className="text-[11px] text-neutral-500">
                            Fully tracked with delivery photo and 2-hour SMS delivery window.
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-neutral-900">
                        {subtotal >= 35 ? "FREE" : `${currencySymbol}3.99`}
                      </span>
                    </label>

                    {/* DPD Pre-12 */}
                    <label
                      className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                        formData.deliveryOption === "dpd_pre12"
                          ? "bg-neutral-50 border-neutral-950 shadow-xs"
                          : "border-neutral-200 hover:border-neutral-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="deliveryOption"
                          value="dpd_pre12"
                          checked={formData.deliveryOption === "dpd_pre12"}
                          onChange={handleChange}
                          className="text-neutral-950 focus:ring-0"
                        />
                        <div>
                          <p className="text-xs font-bold text-neutral-900">
                            DPD Guaranteed Pre-12:00 VIP Courier
                          </p>
                          <p className="text-[11px] text-neutral-500">
                            Priority morning delivery before 12:00 PM across mainland UK.
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-neutral-900">
                        {currencySymbol}7.50
                      </span>
                    </label>
                  </div>
                </div>

                {/* 4. Payment Method Card */}
                <div className="bg-white rounded-3xl border border-black/[0.06] shadow-sm p-6 sm:p-8 space-y-4">
                  <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                    <h2 className="text-base font-bold text-neutral-950 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-neutral-950 text-white text-xs flex items-center justify-center font-mono">
                        4
                      </span>
                      <span>Payment Gateway</span>
                    </h2>
                    <span className="text-[11px] text-neutral-400">Encrypted</span>
                  </div>

                  <div className="space-y-3">
                    {/* SafiPay Gateway */}
                    <label
                      className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                        formData.paymentMethod === "safipay"
                          ? "bg-neutral-50 border-neutral-950 shadow-xs"
                          : "border-neutral-200 hover:border-neutral-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="safipay"
                          checked={formData.paymentMethod === "safipay"}
                          onChange={handleChange}
                          className="text-neutral-950 focus:ring-0"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-neutral-900">
                              SafiPay Certified Direct Gateway
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-900 text-white">
                              Official
                            </span>
                          </div>
                          <p className="text-[11px] text-neutral-500">
                            Fast, zero-fee payment verified by Safi International Capital.
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-neutral-400 font-mono">256-Bit</span>
                    </label>

                    {/* Debit/Credit Card */}
                    <label
                      className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                        formData.paymentMethod === "card"
                          ? "bg-neutral-50 border-neutral-950 shadow-xs"
                          : "border-neutral-200 hover:border-neutral-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="card"
                          checked={formData.paymentMethod === "card"}
                          onChange={handleChange}
                          className="text-neutral-950 focus:ring-0"
                        />
                        <div>
                          <p className="text-xs font-bold text-neutral-900">
                            Credit / Debit Card (Visa, Mastercard, Amex)
                          </p>
                          <p className="text-[11px] text-neutral-500">
                            UK 3D Secure verified card processing.
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-neutral-400">💳</span>
                    </label>

                    {/* WhatsApp VIP Concierge */}
                    <label
                      className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                        formData.paymentMethod === "whatsapp"
                          ? "bg-neutral-50 border-neutral-950 shadow-xs"
                          : "border-neutral-200 hover:border-neutral-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="whatsapp"
                          checked={formData.paymentMethod === "whatsapp"}
                          onChange={handleChange}
                          className="text-neutral-950 focus:ring-0"
                        />
                        <div>
                          <p className="text-xs font-bold text-neutral-900">
                            WhatsApp VIP Concierge Invoice & Bank Transfer
                          </p>
                          <p className="text-[11px] text-neutral-500">
                            Direct UK Faster Payments wire or personal agent dispatch.
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-emerald-600 font-bold">💬 VIP</span>
                    </label>
                  </div>

                  {/* Customer Order Notes */}
                  <div className="pt-2">
                    <label className="block text-xs font-semibold text-neutral-600 mb-1">
                      Delivery instructions or salon notes (Optional):
                    </label>
                    <textarea
                      name="orderNotes"
                      rows={2}
                      value={formData.orderNotes}
                      onChange={handleChange}
                      placeholder="e.g. Leave with building concierge or in safe porch parcel box."
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-950"
                    />
                  </div>
                </div>

              </div>

              {/* Right Column: Order Summary & Instant Action (5 cols) */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white rounded-3xl border border-black/[0.06] shadow-sm p-6 sm:p-8 space-y-6 sticky top-28">
                  <h2 className="text-lg font-bold text-neutral-950 border-b border-neutral-100 pb-4">
                    Review Bag ({items.length} {items.length === 1 ? "item" : "items"})
                  </h2>

                  {/* Items Mini List */}
                  <div className="space-y-4 max-h-60 overflow-y-auto pr-1 divide-y divide-neutral-100">
                    {items.map((item) => (
                      <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-neutral-50 border border-neutral-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                            <Image
                              src={item.image}
                              alt={item.name}
                              width={48}
                              height={48}
                              className="object-contain"
                            />
                          </div>
                          <div>
                            <p className="font-bold text-neutral-900">{item.name}</p>
                            <p className="text-neutral-500 text-[11px]">{item.tierName} (Qty: {item.quantity})</p>
                          </div>
                        </div>
                        <span className="font-bold text-neutral-900">
                          {currencySymbol}{(item.priceGBP * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Pricing Breakdown */}
                  <div className="space-y-2.5 text-xs text-neutral-600 border-t border-neutral-100 pt-4">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-semibold text-neutral-900">
                        {currencySymbol}{subtotal.toFixed(2)}
                      </span>
                    </div>

                    {discount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>VIP Promo ({promoCode})</span>
                        <span>-{currencySymbol}{discount.toFixed(2)}</span>
                      </div>
                    )}

                    <div className="flex justify-between">
                      <span>Dispatch ({formData.deliveryOption === "dpd_pre12" ? "DPD Pre-12" : "Royal Mail Tracked 24"})</span>
                      <span className="font-semibold text-neutral-900">
                        {deliveryFee === 0 ? "Complimentary (FREE)" : `${currencySymbol}${deliveryFee.toFixed(2)}`}
                      </span>
                    </div>

                    <div className="flex justify-between text-neutral-400 text-[11px]">
                      <span>Included UK VAT (20%)</span>
                      <span>{currencySymbol}{vatAmount.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Grand Total */}
                  <div className="border-t border-neutral-200 pt-4 flex items-baseline justify-between">
                    <div>
                      <span className="text-base font-bold text-neutral-950">Total Amount</span>
                      <p className="text-[10px] text-neutral-400">Priced in {currency}</p>
                    </div>
                    <span className="text-3xl font-serif font-bold text-neutral-950">
                      {currencySymbol}{finalTotal.toFixed(2)}
                    </span>
                  </div>

                  {/* Submit Order Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 px-6 rounded-2xl font-bold text-sm bg-neutral-950 text-white hover:bg-black transition-all transform active:scale-[0.98] shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                        </svg>
                        Securing Order in UK Database...
                      </span>
                    ) : (
                      <>
                        <span>Place Order & Dispatch</span>
                        <svg
                          className="w-4 h-4 transition-transform group-hover:translate-x-1"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </>
                    )}
                  </button>

                  <div className="text-center">
                    <Link
                      href="/cart"
                      className="text-xs text-neutral-500 hover:text-neutral-900 underline underline-offset-2"
                    >
                      ← Return to bag to modify items
                    </Link>
                  </div>
                </div>
              </div>

            </div>
          </form>

        </div>
      </main>

      <Footer />
    </div>
  );
}
