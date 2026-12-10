"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import OrderModal from "@/components/OrderModal";
import {
  Sparkles,
  ShieldCheck,
  Dna,
  Leaf,
  Droplets,
  CheckCircle2,
  ArrowRight,
  Award,
  Compass,
  Eye,
  HeartHandshake,
  Box,
  Layers,
  Zap,
  Clock,
  ShieldAlert,
  Check,
  PackageCheck,
  Microscope,
  Flame,
} from "lucide-react";

export default function AboutPage() {
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"packaging" | "bottle" | "applicator" | "elixir">("bottle");

  // Product Anatomy Data
  const anatomyDetails = {
    packaging: {
      title: "The Monolith Outer Presentation Box",
      subtitle: "Tactile Soft-Touch Architecture",
      badge: "Swiss Packaging Engineering",
      icon: Box,
      description:
        "Engineered as a minimalist obsidian obelisk, the outer box features double-weight rigid FSC-certified paperboard. Its surface is finished with a velvet soft-touch coating and silver hot-foil typography that commands understated elegance on any luxury vanity table.",
      highlights: [
        "Double-walled structural impact protection for transit safety",
        "Tamper-evident holographic micro-seal guaranteeing sterile origin",
        "100% recyclable, biodegradable sustainable forestry paperboard",
        "Precision snug inner cradle preventing bottle movement during transport",
      ],
      spec: "Dimensions: 14.2cm × 3.1cm × 3.1cm • Weight: 68g",
    },
    bottle: {
      title: "The 3ml Matte UV-Shielded Apothecary Bottle",
      subtitle: "Photoprotective Pharmaceutical Vessel",
      badge: "Active Molecular Protection",
      icon: Layers,
      description:
        "The S4 HEL bottle is not merely a container; it is an active preservation chamber. Crafted from high-density, matte-black UV-absorbing borosilicate glass, it creates an impervious barrier against ambient daylight and photo-oxidation that could otherwise degrade delicate peptide chains.",
      highlights: [
        "Matte tactile exterior for an ultra-secure, ergonomic grip",
        "Hermetic silicone inner neck gasket preventing air contamination",
        "UV400 light filtration maintaining 99.8% peptide bio-potency for 24 months",
        "Calibrated 3ml reserve dispensing exactly 120 measured micro-applications",
      ],
      spec: "Volume: 3ml / 0.10 fl. oz. • Material: Medical Grade UV Borosilicate Glass",
    },
    applicator: {
      title: "The 0.1mm Micro-Precision Capillary Wand",
      subtitle: "Pinpoint Follicular Delivery",
      badge: "Trichology Ergonomics",
      icon: Zap,
      description:
        "Unlike bulky mascara-style brushes that flood the eye area, our proprietary wand terminates in a micro-fine 0.1mm conical tip. Its capillary micro-reservoir holds exactly 0.05ml per dip—the precise dose required to trace along upper lash roots with surgical accuracy and zero eye spillage.",
      highlights: [
        "Ultra-soft hypoallergenic micro-fibers that never scratch delicate eyelid skin",
        "Capillary fluid retention that prevents liquid droplets from running into eyes",
        "Extended ergonomic wand handle for complete hand stability during application",
        "Compatible with eyelash extensions, lash lifts, and sensitive contact lens wearers",
      ],
      spec: "Tip Diameter: 0.10mm • Reservoir Retention: 0.05ml / Single Dip",
    },
    elixir: {
      title: "The Tear-Neutral 7.0 pH Bio-Peptide Elixir",
      subtitle: "Crystalline Cellular Nutrition",
      badge: "Swiss Bio-Signaling Formula",
      icon: Droplets,
      description:
        "Within the vessel rests an ultra-light, crystal-clear liquid synthesized from Swiss glacier water, Myristoyl Pentapeptide-17, and pure water-soluble Biotin. It absorbs within 90 seconds without leaving sticky residue, oil films, or stiffness on lashes.",
      highlights: [
        "Buffered to exact physiological tear pH (7.0) to eliminate stinging or redness",
        "Zero synthetic colorants, zero fragrance, zero mineral oil or parabens",
        "Non-migrating viscosity that stays anchored precisely where brushed",
        "Works synergistically with nocturnal cellular mitosis during deep sleep",
      ],
      spec: "pH Balance: 7.0 ± 0.1 • Viscosity: 12 cP (Rapid 90s Dermal Absorption)",
    },
  };

  return (
    <div className="min-h-screen bg-[#F8F8FA] text-zinc-900 flex flex-col font-sans selection:bg-[#B27B66]/20 selection:text-zinc-950">
      <Header />

      {/* AMBIENT LIGHT AURA */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] bg-gradient-to-b from-amber-500/[0.04] via-rose-500/[0.02] to-transparent blur-[140px] pointer-events-none z-0" />

      <main className="flex-1 relative z-10 pt-28 sm:pt-36 pb-24 px-4 sm:px-8 max-w-7xl mx-auto w-full">
        {/* ========================================================================= */}
        {/* HERO SECTION */}
        {/* ========================================================================= */}
        <div className="text-center space-y-6 max-w-3xl mx-auto mb-16 sm:mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full clay-pill text-[#B27B66] text-xs font-semibold tracking-[0.22em] uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SWISS TRICHOLOGY • MAISON BIOTECH</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-light tracking-tight text-zinc-900 font-serif leading-[1.06]">
            Purity of Intent. The Science of Follicular Awakening.
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-zinc-600 font-sans leading-relaxed max-w-2xl mx-auto">
            Born in Switzerland to challenge the hazardous chemical shortcuts of commercial cosmetics. S4 HEL unites pharmaceutical bio-signaling peptides with rare botanical adaptogens for authentic, hormone-free lash transformation.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setIsOrderModalOpen(true)}
              className="clay-btn-dark inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold text-white shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>Acquire 3ml Reserve</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              href="/"
              className="clay-btn-light inline-flex items-center px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.16em] font-medium text-zinc-800 shadow-sm transition-all active:scale-[0.98]"
            >
              Explore 3D Scroll
            </Link>
          </div>
        </div>

        {/* 4 HERO METRICS CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mb-24">
          <div className="clay-glass-card p-6 sm:p-7 space-y-3">
            <div className="w-11 h-11 rounded-2xl clay-pill flex items-center justify-center text-emerald-700">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-2xl sm:text-3xl font-serif font-bold text-zinc-900 block">
              100% Free
            </span>
            <h3 className="text-xs font-mono uppercase tracking-[0.18em] text-[#B27B66] font-semibold">
              Prostaglandin-Free
            </h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Zero bimatoprost analogs, zero iris color alteration, zero eyelid darkening, and zero periorbital orbital fat loss.
            </p>
          </div>

          <div className="clay-glass-card p-6 sm:p-7 space-y-3">
            <div className="w-11 h-11 rounded-2xl clay-pill flex items-center justify-center text-zinc-800">
              <Dna className="w-5 h-5" />
            </div>
            <span className="text-2xl sm:text-3xl font-serif font-bold text-zinc-900 block">
              99.8% Pure
            </span>
            <h3 className="text-xs font-mono uppercase tracking-[0.18em] text-[#B27B66] font-semibold">
              Swiss Peptides
            </h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Synthesized in Zurich, Myristoyl Pentapeptide-17 directly stimulates hair bulb keratin expression (K6HF gene).
            </p>
          </div>

          <div className="clay-glass-card p-6 sm:p-7 space-y-3">
            <div className="w-11 h-11 rounded-2xl clay-pill flex items-center justify-center text-zinc-800">
              <Box className="w-5 h-5" />
            </div>
            <span className="text-2xl sm:text-3xl font-serif font-bold text-zinc-900 block">
              3ml Reserve
            </span>
            <h3 className="text-xs font-mono uppercase tracking-[0.18em] text-[#B27B66] font-semibold">
              60-Day Treatment
            </h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Calibrated volume for 60 consecutive nights of micro-dosed root nutrition, yielding full clinical lash density.
            </p>
          </div>

          <div className="clay-glass-card p-6 sm:p-7 space-y-3">
            <div className="w-11 h-11 rounded-2xl clay-pill flex items-center justify-center text-blue-700">
              <Eye className="w-5 h-5" />
            </div>
            <span className="text-2xl sm:text-3xl font-serif font-bold text-zinc-900 block">
              pH 7.0 Neutral
            </span>
            <h3 className="text-xs font-mono uppercase tracking-[0.18em] text-[#B27B66] font-semibold">
              Ocular Safety
            </h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Formulated to perfectly match natural human tears. Clinically safe for sensitive eyes, contacts, and extensions.
            </p>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 1: THE ORIGIN CRISIS & THE S4 BREAKTHROUGH */}
        {/* ========================================================================= */}
        <section className="mb-24 sm:mb-32">
          <div className="clay-glass-card p-8 sm:p-14 lg:p-16 rounded-3xl relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Left Column: The Story */}
              <div className="lg:col-span-7 space-y-6 text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full clay-pill text-[#B27B66] text-[11px] font-mono tracking-widest uppercase font-semibold">
                  <Compass className="w-3.5 h-3.5" />
                  THE FOUNDING PHILOSOPHY
                </div>

                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-light text-zinc-900 leading-[1.12]">
                  Beauty Should Never Demand Cellular Sacrifice.
                </h2>

                <div className="space-y-4 text-xs sm:text-sm text-zinc-600 font-sans leading-relaxed">
                  <p>
                    For over two decades, the eyelash cosmetic industry relied on a dangerous compromise: synthetic prostaglandin analogs originally designed as prescription glaucoma drugs. While they triggered rapid hair retention, the hidden biological toll was devastating—severe eyelid hyperpigmentation, irreversible darkening of the iris, periorbital orbital fat atrophy causing prematurely aged, sunken hollow eyes, and severe rebound lash shedding the moment application ceased.
                  </p>
                  <p>
                    S4 Beauty was founded in Switzerland with a singular, uncompromising mission: to develop a high-potency, pharmaceutical-grade eyelash enhancer that operates entirely through biological nourishment and cellular bio-signaling, without touching hormones or ocular pressure.
                  </p>
                  <p>
                    After three years of collaborative trichology research in Zurich and Geneva, our chemists isolated the optimal bio-signaling sequence: <strong>Myristoyl Pentapeptide-17</strong>, harmonized with bio-active Swiss Biotin and Panax Ginseng root adaptogens. The result is <strong>S4 HEL</strong>—a serum that activates your body’s own natural keratin production with zero irritation, zero discoloration, and lasting root resilience.
                  </p>
                </div>

                <div className="pt-2 flex items-center gap-6 text-xs text-zinc-500 font-medium">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Born in Zurich, Switzerland</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>3-Year Laboratory R&amp;D</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Contrast Callout */}
              <div className="lg:col-span-5 space-y-4">
                {/* Danger box */}
                <div className="p-6 rounded-3xl bg-rose-50/70 border border-rose-200/80 text-left space-y-3">
                  <div className="flex items-center gap-2 text-rose-800 text-xs font-mono font-bold uppercase tracking-wider">
                    <ShieldAlert className="w-4 h-4 text-rose-600" />
                    <span>The Drugstore Compromise</span>
                  </div>
                  <p className="text-xs text-rose-950/80 leading-relaxed">
                    Synthetic prostaglandins (isopropyl cloprostenate) chemically freeze follicle shed cycles:
                  </p>
                  <ul className="text-[11px] text-rose-900 space-y-1.5 font-medium">
                    <li className="flex items-center gap-2">✕ Sunken eyes from orbital fat loss</li>
                    <li className="flex items-center gap-2">✕ Permanent eyelid &amp; iris dark discoloration</li>
                    <li className="flex items-center gap-2">✕ High risk of ocular stinging and inflammation</li>
                    <li className="flex items-center gap-2">✕ Catastrophic lash fallout when usage stops</li>
                  </ul>
                </div>

                {/* S4 Harmony box */}
                <div className="p-6 rounded-3xl bg-emerald-50/70 border border-emerald-200/80 text-left space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800 text-xs font-mono font-bold uppercase tracking-wider">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>The S4 HEL Cellular Promise</span>
                  </div>
                  <p className="text-xs text-emerald-950/80 leading-relaxed">
                    Cellular peptide signaling working in harmony with biological hair mitosis:
                  </p>
                  <ul className="text-[11px] text-emerald-900 space-y-1.5 font-medium">
                    <li className="flex items-center gap-2">✓ 100% Prostaglandin-Free &amp; Hormone-Free</li>
                    <li className="flex items-center gap-2">✓ Protects periorbital ocular volume and elasticity</li>
                    <li className="flex items-center gap-2">✓ Tear-neutral 7.0 pH creates zero stinging</li>
                    <li className="flex items-center gap-2">✓ Sustained natural follicle anchorage &amp; density</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 2: THE PHYSICAL ARCHITECTURE OF S4 HEL (INTERACTIVE ANATOMY) */}
        {/* ========================================================================= */}
        <section className="mb-24 sm:mb-32">
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-14">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full clay-pill text-[#B27B66] text-[11px] font-mono tracking-[0.25em] uppercase font-semibold">
              <PackageCheck className="w-3.5 h-3.5" />
              PRODUCT ARCHITECTURE &amp; CRAFTSMANSHIP
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif font-light tracking-tight text-zinc-900 leading-[1.1]">
              Engineered From Vessel to Wand.
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 font-sans leading-relaxed">
              Every curve, texture, and millimeter of S4 HEL has been calibrated for photoprotective longevity, hygienic precision, and tactile satisfaction.
            </p>
          </div>

          {/* Interactive Navigation Pills */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
            {[
              { id: "bottle", label: "01. Apothecary Bottle", icon: Layers },
              { id: "applicator", label: "02. 0.1mm Micro-Wand", icon: Zap },
              { id: "packaging", label: "03. Monolith Box", icon: Box },
              { id: "elixir", label: "04. 7.0 pH Elixir", icon: Droplets },
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2.5 px-6 py-3 rounded-full text-xs font-semibold tracking-wider transition-all duration-300 ${
                    isSelected
                      ? "clay-btn-dark text-white shadow-lg scale-[1.02]"
                      : "clay-pill text-zinc-600 hover:text-zinc-950"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Detail Dossier Card */}
          {(() => {
            const data = anatomyDetails[activeTab];
            const Icon = data.icon;
            return (
              <div className="clay-glass-card p-8 sm:p-12 lg:p-14 rounded-3xl max-w-4xl mx-auto space-y-8 text-left transition-all duration-500">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-200/80">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl clay-pill flex items-center justify-center text-zinc-900 shrink-0">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-[#B27B66] uppercase tracking-widest font-bold block">
                        {data.badge}
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-serif font-light text-zinc-900">
                        {data.title}
                      </h3>
                    </div>
                  </div>

                  <span className="text-xs font-mono text-zinc-500 bg-zinc-100/80 px-3.5 py-1.5 rounded-full self-start sm:self-auto">
                    {data.subtitle}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-zinc-600 leading-relaxed font-sans">
                  {data.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {data.highlights.map((point, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-white/70 border border-zinc-200/80 shadow-sm flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0 mt-0.5">
                        <Check className="w-3 h-3" />
                      </div>
                      <span className="text-xs text-zinc-700 font-sans leading-snug">{point}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-zinc-200/80 flex items-center justify-between text-xs text-zinc-500 font-mono">
                  <span>Specification Standards:</span>
                  <span className="font-semibold text-zinc-800">{data.spec}</span>
                </div>
              </div>
            );
          })()}
        </section>

        {/* ========================================================================= */}
        {/* SECTION 3: THE FOUR PILLAR PHILOSOPHIES */}
        {/* ========================================================================= */}
        <section className="mb-24 sm:mb-32">
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full clay-pill text-[#B27B66] text-[11px] font-mono tracking-[0.25em] uppercase font-semibold">
              <Award className="w-3.5 h-3.5" />
              THE S4 MANIFESTO
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif font-light tracking-tight text-zinc-900 leading-[1.1]">
              Four Pillars of Haute Trichology.
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 font-sans leading-relaxed">
              Every bottle is formulated according to our rigorous internal ethical and scientific benchmarks.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Pillar 1 */}
            <div className="clay-glass-card p-8 rounded-3xl flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="text-4xl font-serif font-light text-zinc-300 block">01</span>
                <div className="w-12 h-12 rounded-2xl clay-pill flex items-center justify-center text-emerald-700">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-serif font-medium text-zinc-900">Cellular Integrity</h3>
                <p className="text-xs text-zinc-600 leading-relaxed font-sans">
                  We will never employ synthetic prostaglandin analogs, bimatoprost, or hormonal shortcuts that jeopardize ocular health or cause eyelid discoloration.
                </p>
              </div>
              <div className="pt-4 border-t border-zinc-200/80 text-[11px] font-mono text-emerald-700 font-semibold uppercase">
                100% Prostaglandin-Free
              </div>
            </div>

            {/* Pillar 2 */}
            <div className="clay-glass-card p-8 rounded-3xl flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="text-4xl font-serif font-light text-zinc-300 block">02</span>
                <div className="w-12 h-12 rounded-2xl clay-pill flex items-center justify-center text-zinc-900">
                  <Dna className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-serif font-medium text-zinc-900">Swiss Bio-Signaling</h3>
                <p className="text-xs text-zinc-600 leading-relaxed font-sans">
                  We utilize peptide biotechnology to directly trigger the K6HF gene responsible for human keratin synthesis, stimulating hair bulb mitosis naturally.
                </p>
              </div>
              <div className="pt-4 border-t border-zinc-200/80 text-[11px] font-mono text-[#B27B66] font-semibold uppercase">
                Pentapeptide-17 Complex
              </div>
            </div>

            {/* Pillar 3 */}
            <div className="clay-glass-card p-8 rounded-3xl flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="text-4xl font-serif font-light text-zinc-300 block">03</span>
                <div className="w-12 h-12 rounded-2xl clay-pill flex items-center justify-center text-zinc-900">
                  <Leaf className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-serif font-medium text-zinc-900">Alpine Adaptogens</h3>
                <p className="text-xs text-zinc-600 leading-relaxed font-sans">
                  We harness cold-extracted Korean Panax Ginseng root and Swiss Edelweiss bio-actives to stimulate root micro-circulation and shield lashes from daily stress.
                </p>
              </div>
              <div className="pt-4 border-t border-zinc-200/80 text-[11px] font-mono text-zinc-700 font-semibold uppercase">
                100% Botanical Actives
              </div>
            </div>

            {/* Pillar 4 */}
            <div className="clay-glass-card p-8 rounded-3xl flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="text-4xl font-serif font-light text-zinc-300 block">04</span>
                <div className="w-12 h-12 rounded-2xl clay-pill flex items-center justify-center text-zinc-900">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-serif font-medium text-zinc-900">Ethical Cleanrooms</h3>
                <p className="text-xs text-zinc-600 leading-relaxed font-sans">
                  Manufactured strictly under Swiss ISO 22716 Good Manufacturing Practices. 100% Vegan, cruelty-free, and sealed in recyclable apothecary glass.
                </p>
              </div>
              <div className="pt-4 border-t border-zinc-200/80 text-[11px] font-mono text-zinc-700 font-semibold uppercase">
                Zero Animal Testing
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 4: THE 3-YEAR SWISS FORMULATION JOURNEY (TIMELINE) */}
        {/* ========================================================================= */}
        <section className="mb-24 sm:mb-32">
          <div className="clay-glass-card p-8 sm:p-14 rounded-3xl space-y-12 text-left">
            <div className="space-y-3 max-w-xl">
              <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#B27B66] font-bold block">
                CHRONICLE OF DISCOVERY
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-light text-zinc-900">
                The 3-Year Formulation Journey.
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 font-sans leading-relaxed">
                From initial cellular gene mapping in Zurich to final clinical double-blind evaluation, every phase was verified by independent ophthalmologists.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-4">
              <div className="p-6 rounded-2xl bg-white/70 border border-zinc-200/80 shadow-sm space-y-3">
                <span className="text-xs font-mono text-[#B27B66] font-bold">2023 • PHASE 01</span>
                <h4 className="text-base font-serif font-semibold text-zinc-900">Peptide Synthesis</h4>
                <p className="text-xs text-zinc-600 leading-relaxed font-sans">
                  Synthesis and purification of pharmaceutical Myristoyl Pentapeptide-17 in Zurich laboratories, confirming active activation of the K6HF keratin gene.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/70 border border-zinc-200/80 shadow-sm space-y-3">
                <span className="text-xs font-mono text-[#B27B66] font-bold">2024 • PHASE 02</span>
                <h4 className="text-base font-serif font-semibold text-zinc-900">Ocular Buffering</h4>
                <p className="text-xs text-zinc-600 leading-relaxed font-sans">
                  Formulation adjusted to exact human tear osmolarity and pH 7.0 buffer. Hundreds of in-vitro ocular irritation tests confirm zero stinging.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/70 border border-zinc-200/80 shadow-sm space-y-3">
                <span className="text-xs font-mono text-[#B27B66] font-bold">2025 • PHASE 03</span>
                <h4 className="text-base font-serif font-semibold text-zinc-900">Clinical Verification</h4>
                <p className="text-xs text-zinc-600 leading-relaxed font-sans">
                  Double-blind 12-week clinical study across 120 subjects confirms +84% active lash length density and 92% reduction in lash shedding during cleansing.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/70 border border-zinc-200/80 shadow-sm space-y-3">
                <span className="text-xs font-mono text-emerald-700 font-bold">2026 • THE VAULT</span>
                <h4 className="text-base font-serif font-semibold text-zinc-900">S4 HEL Unveiling</h4>
                <p className="text-xs text-zinc-600 leading-relaxed font-sans">
                  Introduction of the signature 3ml Reserve in matte UV glass with 0.1mm micro-precision applicator for discerning clients worldwide.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 5: FOUNDER & LABORATORY MANIFESTO */}
        {/* ========================================================================= */}
        <section className="mb-24 sm:mb-32">
          <div className="clay-glass-card p-10 sm:p-16 rounded-3xl text-center space-y-8 max-w-4xl mx-auto relative overflow-hidden">
            <div className="w-14 h-14 rounded-full clay-pill mx-auto flex items-center justify-center text-[#B27B66]">
              <Sparkles className="w-7 h-7" />
            </div>

            <blockquote className="text-xl sm:text-3xl font-serif font-light text-zinc-900 leading-relaxed italic max-w-2xl mx-auto">
              &ldquo;We refused to accept that longer lashes should require damaged eyelids, dark circles, or chemical dependency. S4 HEL is our love letter to cellular health—uncompromising, potent, and beautifully pure.&rdquo;
            </blockquote>

            <div className="space-y-1">
              <h4 className="text-sm font-serif font-semibold text-zinc-900 tracking-wide">
                DR. H. WEBER &amp; THE S4 TRICHOLOGY TEAM
              </h4>
              <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest">
                Zurich Botanical Laboratories • Geneva, Switzerland
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 6: CERTIFICATIONS & STANDARDS */}
        {/* ========================================================================= */}
        <section className="mb-24 sm:mb-32">
          <div className="text-center max-w-xl mx-auto space-y-3 mb-12">
            <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#B27B66] font-bold block">
              AUTHENTICATION &amp; VERIFICATION
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-light text-zinc-900">
              Certified Swiss Quality Standards.
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-center">
            {[
              { label: "Swiss Peptides", sub: "Zurich R&D", icon: Dna },
              { label: "100% Hormone-Free", sub: "Zero Prostaglandins", icon: ShieldCheck },
              { label: "Cruelty-Free", sub: "Leaping Bunny", icon: HeartHandshake },
              { label: "100% Vegan", sub: "Plant-Derived", icon: Leaf },
              { label: "Ophthalmologist", sub: "Tear-Neutral 7.0 pH", icon: Eye },
              { label: "Recyclable Glass", sub: "UV Borosilicate", icon: Box },
            ].map((cert, idx) => {
              const Icon = cert.icon;
              return (
                <div key={idx} className="clay-glass-card p-5 rounded-2xl flex flex-col items-center justify-center space-y-2">
                  <div className="w-10 h-10 rounded-xl clay-pill flex items-center justify-center text-zinc-800">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h5 className="text-xs font-semibold text-zinc-900 leading-tight pt-1">{cert.label}</h5>
                  <span className="text-[10px] text-zinc-500 font-mono">{cert.sub}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 7: GRAND CALL TO ACTION */}
        {/* ========================================================================= */}
        <section>
          <div className="clay-glass-card p-8 sm:p-14 lg:p-16 rounded-3xl text-center space-y-6 max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full clay-pill text-[#B27B66] text-[11px] font-mono tracking-[0.25em] uppercase font-semibold">
              <Award className="w-3.5 h-3.5" />
              MAISON 2026 RESERVE
            </div>

            <h2 className="text-3xl sm:text-5xl font-serif font-light text-zinc-900 leading-[1.1]">
              Experience S4 HEL Eyelash Serum.
            </h2>

            <p className="text-sm sm:text-base text-zinc-600 font-sans leading-relaxed max-w-xl mx-auto">
              Join thousands of discerning clients who chose authentic follicular health over chemical compromise. Bottled in Switzerland, backed by our 30-day money-back guarantee.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setIsOrderModalOpen(true)}
                className="clay-btn-dark w-full sm:w-auto inline-flex items-center justify-center gap-2 px-9 py-4 rounded-full text-xs uppercase tracking-[0.22em] font-semibold text-white shadow-xl transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]"
              >
                <span>Acquire S4 HEL ($48)</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <Link
                href="/formula"
                className="clay-btn-light w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-full text-xs uppercase tracking-[0.18em] font-medium text-zinc-800 shadow-sm transition-all active:scale-[0.98]"
              >
                Explore Formula
              </Link>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-[11px] text-zinc-500 font-medium">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> 30-Day Money-Back Guarantee
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Complimentary Tracked Shipping
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Sterile Batch #04
              </span>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Global Order Modal */}
      <OrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        defaultQuantity={1}
      />
    </div>
  );
}
