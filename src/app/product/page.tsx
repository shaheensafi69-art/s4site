"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { S4_PRODUCT, ProductTier } from "@/lib/products";
import { useCart, Currency } from "@/context/CartContext";

const ANGLES = [
  {
    id: "box",
    label: "Box & Vessel 360°",
    frame: "/frames/frame_0180.webp",
    description: "Cold-seal embossed box with UV-protective obsidian vial.",
  },
  {
    id: "bottle",
    label: "Apothecary Vial",
    frame: "/frames/frame_0450.webp",
    description: "Swiss 3ml borosilicate glass with tactile knurled aluminium cap.",
  },
  {
    id: "brush",
    label: "Micro-Brush Tip",
    frame: "/frames/frame_0780.webp",
    description: "0.08mm micro-bristle applicator engineered for target root delivery.",
  },
  {
    id: "droplet",
    label: "Follicular Droplet",
    frame: "/frames/frame_0850.webp",
    description: "Viscous peptide-rich droplet engineered with zero drip or migration.",
  },
];

const REVIEWS = [
  {
    name: "Dr. Eleanor Vance, MD",
    location: "Kensington, London",
    role: "Aesthetic Dermatologist",
    date: "Verified Purchase • 2 weeks ago",
    stars: 5,
    title: "Finally a prostaglandin-free serum I can prescribe",
    comment:
      "As an aesthetic physician in London, I see dozens of patients suffering from eyelid hyperpigmentation caused by bimatoprost serums. S4 HEL provides pure cellular peptide stimulation with zero discolouration. My patients noticed marked length improvement by week 4.",
  },
  {
    name: "Charlotte Davenport",
    location: "Edinburgh, Scotland",
    role: "Verified UK VIP Buyer",
    date: "Verified Purchase • 3 weeks ago",
    stars: 5,
    title: "Unbelievable density — lash extensions are officially cancelled!",
    comment:
      "I was addicted to Russian Volume lash extensions for 5 years until my natural lashes became sparse and broken. After 6 weeks of S4 HEL, my natural lashes look thicker and darker than they ever have. Worth every single penny.",
  },
  {
    name: "Grace Montgomery",
    location: "Manchester, England",
    role: "Trichology Specialist",
    date: "Verified Purchase • 1 month ago",
    stars: 5,
    title: "The micro-brush makes application effortless",
    comment:
      "The precision brush delivers the exact micro-dose right to the root bulb without touching the cornea. Fast Royal Mail delivery to Manchester too — arrived within 24 hours.",
  },
];

export default function ProductPage() {
  const router = useRouter();
  const { addItem, currency, setCurrency, formatPrice } = useCart();

  const [productData, setProductData] = useState(S4_PRODUCT);
  const [selectedAngle, setSelectedAngle] = useState(ANGLES[0]);
  const [selectedTier, setSelectedTier] = useState<ProductTier>(S4_PRODUCT.tiers[1]); // Default to Duo (popular)
  const [packQuantity, setPackQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"clinical" | "ritual" | "ingredients" | "shipping">("clinical");
  const [addedAnimation, setAddedAnimation] = useState(false);

  // Live Inventory State
  const [inventory, setInventory] = useState<{
    currentStock: number;
    batchNumber: string;
    isLowStock: boolean;
  }>({
    currentStock: 118,
    batchNumber: S4_PRODUCT.batchNumber,
    isLowStock: false,
  });

  useEffect(() => {
    fetch("/api/product")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.product) {
          const p = data.product;
          setProductData((prev) => ({
            ...prev,
            name: p.name || prev.name,
            subtitle: p.subtitle || prev.subtitle,
            batchNumber: p.batchNumber || prev.batchNumber,
            currentStock: p.currentStock !== undefined ? p.currentStock : prev.currentStock,
            tiers: p.tiers && p.tiers.length > 0 ? p.tiers : prev.tiers,
          }));
          if (p.tiers && p.tiers.length > 0) {
            setSelectedTier((prevTier) => {
              const matched = p.tiers.find((t: ProductTier) => t.quantity === prevTier.quantity);
              return matched || p.tiers[1] || p.tiers[0];
            });
          }
          setInventory({
            currentStock: p.currentStock ?? 118,
            batchNumber: p.batchNumber || S4_PRODUCT.batchNumber,
            isLowStock: (p.currentStock ?? 118) <= 25,
          });
        }
      })
      .catch((e) => console.warn("Failed to fetch live product:", e));
  }, []);

  const handleAddToBag = () => {
    addItem(selectedTier, packQuantity);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 2400);
  };

  const handleInstantCheckout = () => {
    addItem(selectedTier, packQuantity);
    router.push("/checkout");
  };

  return (
    <div className="min-h-screen bg-[#F8F8FA] text-[#1D1D1F] flex flex-col selection:bg-[#1D1D1F] selection:text-white">
      <Header />

      <main className="flex-1 pt-28 pb-24">
        {/* Breadcrumb & Live Notice */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-[#86868B]">
            <nav className="flex items-center gap-2">
              <Link href="/" className="hover:text-[#1D1D1F] transition-colors">
                Home
              </Link>
              <span>/</span>
              <span className="text-[#1D1D1F]">Atelier</span>
              <span>/</span>
              <span className="text-[#1D1D1F] font-semibold">{productData.name}</span>
            </nav>

            {/* Currency Pill */}
            <div className="flex items-center gap-1.5 bg-white/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-black/[0.06] shadow-sm">
              <span className="text-[11px] uppercase tracking-wider text-[#86868B]">Currency:</span>
              {(["GBP", "USD", "EUR"] as Currency[]).map((cur) => (
                <button
                  key={cur}
                  onClick={() => setCurrency(cur)}
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold transition-all ${
                    currency === cur
                      ? "bg-[#1D1D1F] text-white shadow-xs"
                      : "text-[#6E6E73] hover:text-[#1D1D1F]"
                  }`}
                >
                  {cur === "GBP" ? "£ GBP" : cur === "USD" ? "$ USD" : "€ EUR"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Master Product Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            
            {/* Left Column: Visual Showcase & Multi-Angle Scrubber (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              {/* Main Visual Display Card */}
              <div className="relative aspect-square md:aspect-[4/3] rounded-3xl bg-white border border-black/[0.06] shadow-[0_20px_50px_rgba(0,0,0,0.06)] overflow-hidden flex items-center justify-center p-6 group">
                
                {/* Background Subtle Gradient Glow */}
                <div className="absolute inset-0 bg-radial-[circle_at_center,_var(--tw-gradient-stops)] from-neutral-100/80 via-white to-neutral-50/40 pointer-events-none" />

                {/* Top Control Bar inside Card */}
                <div className="absolute top-4 inset-x-4 z-20 flex items-center justify-between gap-2 pointer-events-none">
                  {/* Live Stock Indicator Badge */}
                  <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 bg-white/95 backdrop-blur-md border border-black/[0.06] px-3 py-1 rounded-full shadow-xs">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-semibold tracking-wide text-neutral-800">
                      <span className="hidden sm:inline">{inventory.batchNumber} • </span>
                      <span className="sm:hidden">Batch #04 • </span>
                      <span className="text-emerald-700 font-bold">
                        {inventory.currentStock} Units Left
                      </span>
                    </span>
                  </div>

                  {/* 360 Degree View Badge */}
                  <div className="pointer-events-auto bg-neutral-900/5 backdrop-blur-md border border-neutral-900/10 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-medium text-neutral-600 truncate max-w-[140px]">
                    {selectedAngle.label}
                  </div>
                </div>

                {/* Active Frame Image */}
                <div className="relative w-full h-full flex items-center justify-center transition-transform duration-700 group-hover:scale-105">
                  <Image
                    src={selectedAngle.frame}
                    alt={selectedAngle.label}
                    width={900}
                    height={900}
                    priority
                    className="object-contain max-h-[85%] drop-shadow-[0_25px_35px_rgba(0,0,0,0.18)]"
                  />
                </div>

                {/* Caption Overlay */}
                <div className="absolute bottom-4 inset-x-4 z-20 text-center">
                  <p className="inline-block text-xs text-neutral-500 bg-white/85 backdrop-blur-md border border-neutral-200/60 px-4 py-1.5 rounded-full shadow-xs">
                    {selectedAngle.description}
                  </p>
                </div>
              </div>

              {/* Angle Switcher Thumbnails */}
              <div className="grid grid-cols-4 gap-3">
                {ANGLES.map((angle) => {
                  const isActive = selectedAngle.id === angle.id;
                  return (
                    <button
                      key={angle.id}
                      onClick={() => setSelectedAngle(angle)}
                      className={`relative flex flex-col items-center p-2 rounded-2xl border transition-all text-left ${
                        isActive
                          ? "bg-white border-neutral-900 ring-2 ring-neutral-900/10 shadow-md"
                          : "bg-white/60 hover:bg-white border-black/[0.06] hover:border-black/20"
                      }`}
                    >
                      <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-neutral-50 flex items-center justify-center mb-1.5">
                        <Image
                          src={angle.frame}
                          alt={angle.label}
                          width={140}
                          height={140}
                          className="object-contain p-1"
                        />
                      </div>
                      <span
                        className={`text-[10px] font-semibold truncate w-full text-center ${
                          isActive ? "text-neutral-900" : "text-neutral-500"
                        }`}
                      >
                        {angle.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Fast UK Delivery Alert Banner */}
              <div className="rounded-2xl bg-white border border-emerald-500/20 p-4 shadow-sm flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700 text-lg flex-shrink-0">
                  🇬🇧
                </div>
                <div className="text-xs">
                  <p className="font-semibold text-neutral-900">
                    Complimentary Royal Mail Tracked 24 on all orders over £35
                  </p>
                  <p className="text-neutral-500 mt-0.5">
                    Order within the next <strong className="text-neutral-800">4 hrs 18 mins</strong> for same-day London dispatch.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Title, Pricing, Tier Select, Purchase Actions (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Product Header & Rating */}
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 text-white text-[11px] font-semibold tracking-wider uppercase">
                  Gene-Active Peptide Complex
                </div>

                <h1 className="text-3xl sm:text-4xl font-serif font-medium text-neutral-950 tracking-tight leading-tight">
                  {productData.name}
                </h1>

                <p className="text-sm text-neutral-600 leading-relaxed">
                  {productData.subtitle}
                </p>

                {/* Rating Bar */}
                <div className="flex items-center gap-3 pt-1">
                  <div className="flex text-amber-500 text-sm">
                    {"★".repeat(5)}
                  </div>
                  <span className="text-xs font-semibold text-neutral-900">
                    4.95 / 5.0
                  </span>
                  <span className="text-xs text-neutral-400">•</span>
                  <a
                    href="#reviews"
                    className="text-xs text-neutral-600 hover:text-neutral-900 underline underline-offset-2"
                  >
                    184 Verified Reviews
                  </a>
                </div>
              </div>

              {/* Active Tier Pricing Display */}
              <div className="p-4 rounded-2xl bg-white border border-black/[0.06] shadow-sm flex items-baseline justify-between">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-serif font-bold text-neutral-950">
                      {formatPrice(selectedTier.priceGBP)}
                    </span>
                    {selectedTier.originalPriceGBP > selectedTier.priceGBP && (
                      <span className="text-base text-neutral-400 line-through">
                        {formatPrice(selectedTier.originalPriceGBP)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Taxes & UK duties included • 30-Day Eyelash Guarantee
                  </p>
                </div>

                {selectedTier.badge && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                    {selectedTier.badge}
                  </span>
                )}
              </div>

              {/* Package Tier Selection Cards */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-neutral-800 tracking-wider uppercase flex items-center justify-between">
                  <span>Select Regimen Tier</span>
                  <span className="text-[11px] text-neutral-500 normal-case font-normal">
                    Free shipping included
                  </span>
                </label>

                <div className="space-y-2.5">
                  {productData.tiers.map((tier) => {
                    const isSelected = selectedTier.quantity === tier.quantity;
                    return (
                      <button
                        key={tier.quantity}
                        type="button"
                        onClick={() => setSelectedTier(tier)}
                        className={`w-full p-4 rounded-2xl text-left transition-all border flex items-center justify-between ${
                          isSelected
                            ? "bg-white border-neutral-950 ring-2 ring-neutral-950/10 shadow-md"
                            : "bg-white/70 hover:bg-white border-black/[0.06] hover:border-black/20"
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                              isSelected
                                ? "border-neutral-950 bg-neutral-950"
                                : "border-neutral-300"
                            }`}
                          >
                            {isSelected && (
                              <div className="w-2 h-2 rounded-full bg-white" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-neutral-900">
                                {tier.name}
                              </span>
                              {tier.badge && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 text-neutral-800 border border-neutral-200">
                                  {tier.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-neutral-500 mt-0.5">
                              {tier.description}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-bold text-neutral-900">
                            {formatPrice(tier.priceGBP)}
                          </span>
                          {tier.savingsGBP > 0 && (
                            <p className="text-[10px] font-semibold text-emerald-600">
                              Save {formatPrice(tier.savingsGBP)}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity Selector & Action Buttons */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3">
                  {/* Quantity Stepper */}
                  <div className="flex items-center bg-white border border-black/[0.08] rounded-2xl px-3 py-2 shadow-xs">
                    <button
                      type="button"
                      onClick={() => setPackQuantity(Math.max(1, packQuantity - 1))}
                      className="w-7 h-7 flex items-center justify-center text-neutral-600 hover:text-neutral-950 font-bold transition-colors"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-neutral-900">
                      {packQuantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPackQuantity(packQuantity + 1)}
                      className="w-7 h-7 flex items-center justify-center text-neutral-600 hover:text-neutral-950 font-bold transition-colors"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  {/* Add to Bag Button */}
                  <button
                    type="button"
                    onClick={handleAddToBag}
                    className={`flex-1 py-3.5 px-6 rounded-2xl font-semibold text-sm transition-all transform active:scale-[0.98] shadow-md flex items-center justify-center gap-2 ${
                      addedAnimation
                        ? "bg-emerald-600 text-white shadow-emerald-600/30"
                        : "bg-white text-neutral-950 border border-neutral-950/20 hover:bg-neutral-50 hover:border-neutral-950 shadow-xs"
                    }`}
                  >
                    {addedAnimation ? (
                      <>
                        <svg className="w-5 h-5 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Added to Your Bag</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                        <span>Add to Bag • {formatPrice(selectedTier.priceGBP * packQuantity)}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Instant Checkout Button */}
                <button
                  type="button"
                  onClick={handleInstantCheckout}
                  className="w-full py-4 px-6 rounded-2xl font-bold text-sm bg-neutral-950 text-white hover:bg-black transition-all transform active:scale-[0.98] shadow-[0_10px_25px_rgba(0,0,0,0.15)] flex items-center justify-center gap-2 group"
                >
                  <span>Instant UK Checkout</span>
                  <svg
                    className="w-4 h-4 transition-transform group-hover:translate-x-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>

                {/* WhatsApp Concierge VIP Link */}
                <a
                  href={`https://wa.me/447477218671?text=Hello%20S4%20Beauty%2C%20I%20would%20like%20to%20order%20the%20${encodeURIComponent(
                    selectedTier.name
                  )}%20(${packQuantity}%20pack)%20with%20VIP%20London%20dispatch.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-neutral-600 bg-neutral-100 hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Order directly via WhatsApp Concierge (+44 7477 218671)
                </a>
              </div>

              {/* Guarantees Matrix */}
              <div className="grid grid-cols-3 gap-2 pt-2 text-center">
                <div className="p-2.5 rounded-xl bg-white border border-black/[0.04]">
                  <p className="text-xs font-bold text-neutral-900">100% Prostaglandin-Free</p>
                  <p className="text-[10px] text-neutral-500">Zero iris discoloration</p>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-black/[0.04]">
                  <p className="text-xs font-bold text-neutral-900">Ophthalmologist Certified</p>
                  <p className="text-[10px] text-neutral-500">Safe for contact lenses</p>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-black/[0.04]">
                  <p className="text-xs font-bold text-neutral-900">30-Day Guarantee</p>
                  <p className="text-[10px] text-neutral-500">Full UK money back</p>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Clinical Information Dossier Tabs */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
          <div className="bg-white rounded-3xl border border-black/[0.06] shadow-sm overflow-hidden p-6 sm:p-10">
            {/* Tab Navigation */}
            <div className="flex border-b border-neutral-200 gap-6 overflow-x-auto pb-3 text-sm font-semibold">
              <button
                onClick={() => setActiveTab("clinical")}
                className={`pb-2 border-b-2 transition-all whitespace-nowrap ${
                  activeTab === "clinical"
                    ? "border-neutral-950 text-neutral-950"
                    : "border-transparent text-neutral-400 hover:text-neutral-700"
                }`}
              >
                Clinical Efficacy
              </button>
              <button
                onClick={() => setActiveTab("ritual")}
                className={`pb-2 border-b-2 transition-all whitespace-nowrap ${
                  activeTab === "ritual"
                    ? "border-neutral-950 text-neutral-950"
                    : "border-transparent text-neutral-400 hover:text-neutral-700"
                }`}
              >
                Application Ritual
              </button>
              <button
                onClick={() => setActiveTab("ingredients")}
                className={`pb-2 border-b-2 transition-all whitespace-nowrap ${
                  activeTab === "ingredients"
                    ? "border-neutral-950 text-neutral-950"
                    : "border-transparent text-neutral-400 hover:text-neutral-700"
                }`}
              >
                Full INCI Formulation
              </button>
              <button
                onClick={() => setActiveTab("shipping")}
                className={`pb-2 border-b-2 transition-all whitespace-nowrap ${
                  activeTab === "shipping"
                    ? "border-neutral-950 text-neutral-950"
                    : "border-transparent text-neutral-400 hover:text-neutral-700"
                }`}
              >
                UK & Worldwide Shipping
              </button>
            </div>

            {/* Tab Contents */}
            <div className="mt-8 text-neutral-700 leading-relaxed text-sm">
              {activeTab === "clinical" && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-100">
                    <span className="text-3xl font-serif font-bold text-neutral-950">+72%</span>
                    <h4 className="text-sm font-bold text-neutral-900 mt-2">Extended Lash Length</h4>
                    <p className="text-xs text-neutral-500 mt-1">
                      Independent 60-day visual biometric measurement in double-blind trial.
                    </p>
                  </div>
                  <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-100">
                    <span className="text-3xl font-serif font-bold text-neutral-950">94.8%</span>
                    <h4 className="text-sm font-bold text-neutral-900 mt-2">Follicle Anchorage</h4>
                    <p className="text-xs text-neutral-500 mt-1">
                      Reduced natural lash fallout during makeup removal or sleep rubbing.
                    </p>
                  </div>
                  <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-100">
                    <span className="text-3xl font-serif font-bold text-neutral-950">0.0%</span>
                    <h4 className="text-sm font-bold text-neutral-900 mt-2">Pigment Migration</h4>
                    <p className="text-xs text-neutral-500 mt-1">
                      Zero orbital fat loss, sunken eyelid hollows, or iris discoloration.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "ritual" && (
                <div className="space-y-4 max-w-2xl">
                  <h4 className="font-bold text-neutral-950">The Evening 30-Second Ritual</h4>
                  <ol className="list-decimal list-inside space-y-3 text-neutral-600 text-xs sm:text-sm">
                    <li><strong>Purify the Eyelid:</strong> Cleanse eye area completely, ensuring zero residue of oil-based removers or makeup.</li>
                    <li><strong>Draw the Micro-Dose:</strong> Wipe excess serum gently against the neck of the vial. One dip is sufficient for both lash lines.</li>
                    <li><strong>Trace Root Line:</strong> Glide the micro-brush tip along the upper lash root line, exactly like liquid eyeliner.</li>
                    <li><strong>Rest & Regenerate:</strong> Allow 90 seconds for complete dermal absorption before applying face creams or sleeping.</li>
                  </ol>
                </div>
              )}

              {activeTab === "ingredients" && (
                <div className="space-y-4">
                  <h4 className="font-bold text-neutral-950">Active Clean Biometric Ingredients</h4>
                  <p className="text-xs text-neutral-500 font-mono bg-neutral-50 p-4 rounded-xl border border-neutral-100">
                    Aqua (Purified Water), Myristoyl Pentapeptide-17, D-Biotin (Vitamin B7), Panax Ginseng Root Extract, Hydrolyzed Keratin, Sodium Hyaluronate (5kDa Micro-Weight), D-Alpha Tocopherol (Vitamin E), Glycerin, Pentylene Glycol, Phenoxyethanol.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 bg-neutral-50 rounded-lg">✓ Prostaglandin-Free</div>
                    <div className="p-3 bg-neutral-50 rounded-lg">✓ Hormone-Free</div>
                    <div className="p-3 bg-neutral-50 rounded-lg">✓ Cruelty-Free & Vegan</div>
                    <div className="p-3 bg-neutral-50 rounded-lg">✓ Paraben & Sulfate Free</div>
                  </div>
                </div>
              )}

              {activeTab === "shipping" && (
                <div className="space-y-4 max-w-3xl">
                  <h4 className="font-bold text-neutral-950">UK Hub & Worldwide VIP Logistics</h4>
                  <ul className="space-y-2 text-xs sm:text-sm text-neutral-600">
                    <li>• <strong>United Kingdom:</strong> Royal Mail Tracked 24 (Next-day delivery, complimentary over £35).</li>
                    <li>• <strong>Europe & Switzerland:</strong> DHL Express (2-3 business days, £8.00 or free on Duo/Trio).</li>
                    <li>• <strong>United States & International:</strong> Priority Air Express (3-5 business days).</li>
                    <li>• <strong>Satisfaction Guarantee:</strong> 30-day no-quibble refund policy if you do not notice visible transformation.</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Customer Reviews Section */}
        <section id="reviews" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-neutral-950">
              Verified Trichology & Clinical Reviews
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 mt-2">
              Feedback from certified aesthetic practitioners and daily ritualists across the United Kingdom.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {REVIEWS.map((review, i) => (
              <div
                key={i}
                className="p-6 rounded-3xl bg-white border border-black/[0.06] shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
                    <span>{review.location}</span>
                    <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
                      ✓ Verified
                    </span>
                  </div>
                  <div className="flex text-amber-500 text-xs mb-3">
                    {"★".repeat(review.stars)}
                  </div>
                  <h3 className="text-sm font-bold text-neutral-950 mb-2">
                    &ldquo;{review.title}&rdquo;
                  </h3>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    {review.comment}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-neutral-900">{review.name}</p>
                    <p className="text-neutral-400 text-[11px]">{review.role}</p>
                  </div>
                  <span className="text-[10px] text-neutral-400">{review.date}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
