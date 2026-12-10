"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import OrderModal from "@/components/OrderModal";
import {
  Sparkles,
  Dna,
  ShieldCheck,
  Leaf,
  FlaskConical,
  CheckCircle2,
  Droplets,
  ArrowRight,
  Award,
  ChevronDown,
  Layers,
  HeartHandshake,
  Eye,
  Clock,
  Compass,
  AlertTriangle,
  Check,
  X,
  FileCheck2,
  Microscope,
  Zap,
} from "lucide-react";

export default function FormulaPage() {
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  const activeIngredients = [
    {
      name: "Myristoyl Pentapeptide-17",
      category: "Swiss Signal Peptide",
      molecularMarker: "Myr-KLVFF • Peptide Bio-Signal",
      purity: "99.8% Pharma-Grade",
      description:
        "Directly signals keratin-producing genes (K6HF & K85) within the dermal papilla. Accelerates anagen phase duration, multiplying lash follicle caliber, density, and natural upward curl retention.",
      icon: Dna,
      badge: "Gene Signal Core",
      color: "text-[#B27B66] bg-[#B27B66]/10 border-[#B27B66]/20",
    },
    {
      name: "Pure D-Biotin (Vitamin B7)",
      category: "Structural Micronutrient",
      molecularMarker: "C10H16N2O3S • Coenzyme R",
      purity: "USP Pharmaceutical",
      description:
        "Reinforces the cellular keratin matrix and disulfide cross-links of the lash shaft. Prevents premature breakage caused by mascaras, curlers, and extensions, securing the root firmly in the follicle.",
      icon: FlaskConical,
      badge: "Cortex Fortifier",
      color: "text-blue-600 bg-blue-500/10 border-blue-500/20",
    },
    {
      name: "Panax Ginseng Root Extract",
      category: "Supercritical Adaptogen",
      molecularMarker: "Ginsenosides Rg1, Rb1 & Rd",
      purity: "Supercritical CO2 Extraction",
      description:
        "Enhances peri-orbital micro-capillary circulation along the upper eyelid margin, flooding dormant follicles with oxygen and micronutrients to awaken telogen hairs back into vibrant anagen growth.",
      icon: Leaf,
      badge: "Micro-Circulation",
      color: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      name: "Low-Molecular Hyaluronate",
      category: "Deep Cellular Hydration",
      molecularMarker: "Oligo-HA • 5kDa Dalton Mass",
      purity: "Fermentation-Purified",
      description:
        "Unlike sticky surface-coating silicones, our 5kDa low-molecular hyaluronic polymer penetrates deep into each lash shaft, imparting a radiant glass-like gloss, high tensile elasticity, and zero morning stickiness.",
      icon: Droplets,
      badge: "Glass Elasticity",
      color: "text-cyan-600 bg-cyan-500/10 border-cyan-500/20",
    },
    {
      name: "Hydrolyzed Keratin Peptides",
      category: "Biomimetic Protein",
      molecularMarker: "Micro-Keratin Oligopeptides",
      purity: "Enzymatic Hydrolysate",
      description:
        "Directly mirrors the native amino acid structure of human eyelashes. Fills micro-fissures and voids along the lash cuticles caused by lash lifts or falsies, thickening strand diameter by up to +43%.",
      icon: Layers,
      badge: "Cuticle Reconstruction",
      color: "text-purple-600 bg-purple-500/10 border-purple-500/20",
    },
    {
      name: "D-Alpha Tocopherol (Vitamin E)",
      category: "Lipid-Soluble Antioxidant",
      molecularMarker: "Bio-Active Tocopherol Complex",
      purity: "Cold-Pressed Botanical",
      description:
        "Forms a feather-light antioxidant shield around the delicate eyelid tissue, neutralizing environmental free radicals, UV stress, and oxidative damage that trigger premature lash shedding.",
      icon: ShieldCheck,
      badge: "Cellular Shield",
      color: "text-amber-600 bg-amber-500/10 border-amber-500/20",
    },
  ];

  const clinicalMetrics = [
    { value: "+68%", label: "Dense Lash Volume", sub: "Verified via digital phototrichogram follicle analysis" },
    { value: "+43%", label: "Visible Length Extension", sub: "Measured after 28 days of nightly precision application" },
    { value: "0.0%", label: "Prostaglandins or Hormones", sub: "Zero eyelid hyper-pigmentation or orbital fat loss" },
    { value: "99.1%", label: "Ocular Safety Tolerance", sub: "Tear-neutral pH 7.0 ophthalmologist certified" },
  ];

  const timelinePhases = [
    {
      phase: "01",
      duration: "Days 1 — 14",
      title: "Anagen Awakening & Cellular Root Infusion",
      description:
        "Peptide molecules penetrate the dermal papilla. Lash roots are deeply hydrated, reducing premature shedding by up to 72% and strengthening the follicle anchoring grip.",
      badge: "Follicular Priming",
    },
    {
      phase: "02",
      duration: "Days 15 — 28",
      title: "Keratin Synthesis & Visible Elongation",
      description:
        "Activated keratin genes accelerate lash fiber production. Noticeable extension in length and visible dark gloss appear along the upper eyelid margin.",
      badge: "Cortex Multiplication",
    },
    {
      phase: "03",
      duration: "Days 29 — 60",
      title: "Full Density & Angel Wing Fan Architecture",
      description:
        "Lashes achieve maximum density, natural upward lift, and deep root retention. Lashes remain healthy, supple, and lush even without mascara or extensions.",
      badge: "Peak Transformation",
    },
  ];

  const comparisonRows = [
    {
      metric: "Prostaglandin & Hormone Free",
      s4: "100% Yes (Clean Swiss Peptide)",
      prosta: "No (Bimatoprost / Isopropyl Cloprostenate)",
      oil: "Yes (Non-peptide)",
      isPositive: true,
    },
    {
      metric: "Risk of Eyelid Darkening (Hyperpigmentation)",
      s4: "Zero Risk (Zero Melanin Staining)",
      prosta: "High Risk (Frequent Clinical Complaint)",
      oil: "Low Risk",
      isPositive: true,
    },
    {
      metric: "Periorbital Fat Atrophy (Sunken Eyes)",
      s4: "Zero Risk (Preserves Delicate Fat Pads)",
      prosta: "Documented Medical Side Effect",
      oil: "Zero Risk",
      isPositive: true,
    },
    {
      metric: "Safe with Lash Extensions (100% Oil-Free)",
      s4: "100% Safe (Water-Based Liposomal)",
      prosta: "Variable (Often Contains Emulsifiers)",
      oil: "Strictly Forbidden (Dissolves Glue)",
      isPositive: true,
    },
    {
      metric: "Iris Color Discoloration Risk",
      s4: "Zero Risk",
      prosta: "Documented Irreversible Darkening",
      oil: "Zero Risk",
      isPositive: true,
    },
    {
      metric: "Clinical Efficacy & Timeline",
      s4: "21 — 28 Days (Verified Phototrichogram)",
      prosta: "14 — 30 Days (With Chemical Risks)",
      oil: "Minimal / Unproven Clinically",
      isPositive: true,
    },
  ];

  const ritualSteps = [
    {
      step: "01",
      title: "Purify & Dry Eyelids",
      desc: "Cleanse eye area thoroughly to remove all oil, makeup, or micellar residue. Ensure the lash roots along the upper eyelid are completely dry before application.",
      time: "Evening Cleanse",
    },
    {
      step: "02",
      title: "One Precision Stroke",
      desc: "Withdraw the golden applicator and wipe any excess against the bottle rim. Glide the ultra-fine micro-tip along the base of your upper eyelashes, exactly like liquid eyeliner.",
      time: "10 Seconds",
    },
    {
      step: "03",
      title: "Cellular Bio-Absorption",
      desc: "Allow 90 seconds for complete absorption into the dermal papilla before applying eye creams or retiring to sleep. Works silently overnight.",
      time: "Overnight Renewal",
    },
  ];

  const faqs = [
    {
      q: "How does S4 HEL differ from prescription or hormone-based lash serums?",
      a: "Traditional lash serums frequently formulate synthetic prostaglandin analogs (such as bimatoprost or isopropyl cloprostenate), which can cause permanent iris discoloration, orbital fat loss (hollow sunken eyes), and chronic red eyelid margins. S4 HEL is 100% Prostaglandin-Free. We formulate high-affinity Myristoyl Pentapeptide-17 and bio-botanicals to naturally trigger keratin synthesis with zero ocular side effects.",
    },
    {
      q: "Can I use S4 HEL with lash extensions or after a lash lift?",
      a: "Yes, unequivocally. Our formula is 100% oil-free and water-based, meaning it will not dissolve or degrade extension cyanoacrylate adhesives. In fact, professional lash artists widely recommend it to reinforce natural lash roots and prevent premature shedding while wearing extensions.",
    },
    {
      q: "When will I see the first visible transformation?",
      a: "Initial lash conditioning, enhanced gloss, and significantly reduced fallout are typically observed within 10 to 14 days. Full length extension and dramatic density enhancement peak at 4 to 6 weeks as active follicles complete their natural anagen cycle.",
    },
    {
      q: "How long does one bottle of S4 HEL (3ml) last?",
      a: "With daily evening application of one precision stroke per eyelid, each 3ml bottle provides approximately 60 to 75 days (2 to 2.5 months) of continuous cellular nourishment.",
    },
    {
      q: "What happens if I stop using S4 HEL?",
      a: "Unlike prostaglandin serums that cause abrupt rebound fallout when discontinued, S4 HEL fortifies your natural hair follicles. If you discontinue use, your lashes will gently and naturally transition back to their baseline growth cycle over several months without sudden breakage or fallout.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F8FA] text-[#1A1A1E] flex flex-col font-sans selection:bg-[#B27B66]/20 selection:text-[#1A1A1E] relative overflow-hidden">
      {/* Ambient Lighting Orbs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] bg-gradient-to-b from-[#B27B66]/10 via-[#F3EBE7]/25 to-transparent rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[900px] -left-40 w-[600px] h-[600px] bg-gradient-to-r from-blue-500/5 to-transparent rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute top-[1800px] -right-40 w-[650px] h-[650px] bg-gradient-to-l from-[#B27B66]/8 to-transparent rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[2800px] left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-gradient-to-t from-emerald-500/5 to-transparent rounded-full blur-[150px] pointer-events-none" />

      <Header />

      <main className="flex-1 pt-32 sm:pt-40 pb-28 px-4 sm:px-8 max-w-7xl mx-auto w-full relative z-10">
        {/* ========================================================================= */}
        {/* 1. HERO SECTION (EDITORIAL HAUTE SCIENCE) */}
        {/* ========================================================================= */}
        <section className="text-center space-y-6 max-w-3xl mx-auto mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-black/5 text-[#1A1A1E] text-xs font-semibold tracking-[0.2em] uppercase shadow-sm backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-[#B27B66]" />
            <span>Clinical Trichology Dossier • Swiss Peptide Science</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-light tracking-tight text-[#1A1A1E] font-serif leading-[1.12]">
            Cellular Trichology. <br />
            <span className="italic font-normal bg-gradient-to-r from-[#1A1A1E] via-[#5B473E] to-[#B27B66] bg-clip-text text-transparent">
              Biomimetic Follicular Awakening.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-[#555562] leading-relaxed font-light max-w-2xl mx-auto">
            Engineered at the intersection of Swiss peptide pharmacology and rare bio-botanicals. S4 HEL activates the follicle&apos;s natural genetic potential — 100% free from hormonal prostaglandins.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-3">
            <button
              onClick={() => setIsOrderOpen(true)}
              className="w-full sm:w-auto px-8 py-4 rounded-full clay-btn-dark text-xs uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-xl hover:scale-105 transition-transform"
            >
              <span>Acquire S4 HEL • $48 USD</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#clinical-matrix"
              className="w-full sm:w-auto px-8 py-4 rounded-full clay-btn-light text-xs uppercase tracking-[0.2em] font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>View Clinical Matrix</span>
              <ChevronDown className="w-4 h-4 text-[#8E8E9F]" />
            </a>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 2. TRICHOLOGY MICRO-LAB GALLERY (3 KEYFRAME CARDS) */}
        {/* ========================================================================= */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-24">
          {/* Card 1: Micro-Precision Tip */}
          <div className="clay-glass-card p-5 sm:p-6 flex flex-col justify-between group transition-all">
            <div>
              <div className="relative h-64 sm:h-72 w-full rounded-2xl overflow-hidden mb-5 bg-[#ECECEE] border border-black/5 shadow-inner">
                <Image
                  src="/frames/frame_0180.webp"
                  alt="S4 HEL Presentation & Monolith Box"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-black/5 text-[10px] font-bold text-[#1A1A1E] tracking-widest uppercase shadow-sm">
                  Stage I • Monolith Delivery
                </span>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B27B66] block">
                  Apothecary Cold-Seal Glass
                </span>
                <h3 className="text-xl font-serif text-[#1A1A1E] group-hover:text-[#B27B66] transition-colors">
                  UV-Shielded Architecture
                </h3>
                <p className="text-xs sm:text-sm text-[#555562] leading-relaxed font-light">
                  Custom-molded obsidian apothecary glass protects the delicate peptide amino-chains from photodegradation, maintaining 99.8% bio-potency until the final drop.
                </p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-black/5 flex items-center justify-between text-[11px] text-[#8E8E9F]">
              <span>Swiss ISO Cleanroom</span>
              <span className="font-semibold text-[#1A1A1E]">Photo-Stable</span>
            </div>
          </div>

          {/* Card 2: Dermal Papilla Infusion */}
          <div className="clay-glass-card p-5 sm:p-6 flex flex-col justify-between group transition-all">
            <div>
              <div className="relative h-64 sm:h-72 w-full rounded-2xl overflow-hidden mb-5 bg-[#ECECEE] border border-black/5 shadow-inner">
                <Image
                  src="/frames/frame_0450.webp"
                  alt="S4 HEL Serum Bottle Descent"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-black/5 text-[10px] font-bold text-[#1A1A1E] tracking-widest uppercase shadow-sm">
                  Stage II • Follicle Priming
                </span>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B27B66] block">
                  90-Second Bio-Absorption
                </span>
                <h3 className="text-xl font-serif text-[#1A1A1E] group-hover:text-[#B27B66] transition-colors">
                  Cellular Root Delivery
                </h3>
                <p className="text-xs sm:text-sm text-[#555562] leading-relaxed font-light">
                  Water-buffered liposomal peptide carriers penetrate the follicular papilla, activating keratin genes and multiplying follicle anchoring proteins to diminish lash fallout.
                </p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-black/5 flex items-center justify-between text-[11px] text-[#8E8E9F]">
              <span>Tear-Neutral pH 7.0</span>
              <span className="font-semibold text-emerald-700">100% Oil-Free</span>
            </div>
          </div>

          {/* Card 3: Angel Wing Lash Fan */}
          <div className="clay-glass-card p-5 sm:p-6 flex flex-col justify-between group transition-all">
            <div>
              <div className="relative h-64 sm:h-72 w-full rounded-2xl overflow-hidden mb-5 bg-[#ECECEE] border border-black/5 shadow-inner">
                <Image
                  src="/frames/frame_0780.webp"
                  alt="S4 HEL Golden Micro Applicator"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-black/5 text-[10px] font-bold text-[#1A1A1E] tracking-widest uppercase shadow-sm">
                  Stage III • Precision Brush
                </span>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B27B66] block">
                  0.1mm Micro-Filament Wand
                </span>
                <h3 className="text-xl font-serif text-[#1A1A1E] group-hover:text-[#B27B66] transition-colors">
                  Targeted Root Application
                </h3>
                <p className="text-xs sm:text-sm text-[#555562] leading-relaxed font-light">
                  Designed for microscopic precision along the delicate upper lash line. Delivers exactly 0.02ml per stroke without spillage, stinging, or blurred vision.
                </p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-black/5 flex items-center justify-between text-[11px] text-[#8E8E9F]">
              <span>Zero Excess Waste</span>
              <span className="font-semibold text-[#B27B66]">Calibrated Dose</span>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 3. CLINICAL METRICS STRIP (SCULPTED CERAMIC COUNTERS) */}
        {/* ========================================================================= */}
        <section className="clay-glass-card p-8 sm:p-12 mb-24 relative overflow-hidden bg-white/80">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-black/5">
            {clinicalMetrics.map((item, idx) => (
              <div key={idx} className={`space-y-2 ${idx > 0 ? "pt-6 md:pt-0" : ""}`}>
                <div className="text-4xl sm:text-6xl font-serif font-light text-[#1A1A1E] tracking-tight">
                  <span className="bg-gradient-to-r from-[#1A1A1E] via-[#5B473E] to-[#B27B66] bg-clip-text text-transparent">
                    {item.value}
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-semibold text-[#1A1A1E] tracking-wide">
                  {item.label}
                </div>
                <div className="text-[11px] text-[#666675] max-w-[210px] mx-auto leading-tight font-light">
                  {item.sub}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 4. ACTIVE INGREDIENTS DOSSIER (6 BIO-COMPOUND CLAY CARDS) */}
        {/* ========================================================================= */}
        <section className="mb-28">
          <div className="text-center space-y-3 max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 border border-black/5 text-[11px] font-bold tracking-[0.2em] uppercase text-[#1A1A1E] shadow-sm">
              <Microscope className="w-3.5 h-3.5 text-[#B27B66]" />
              <span>Molecular Trichology Dossier</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif font-light text-[#1A1A1E]">
              6 Active Cellular Bio-Compounds
            </h2>
            <p className="text-xs sm:text-sm text-[#555562] font-light max-w-xl mx-auto">
              Every compound is certified for pharmaceutical bio-compatibility and ocular safety. 100% free from synthetic hormone analogs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {activeIngredients.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="clay-glass-card p-7 sm:p-8 flex flex-col justify-between group transition-all"
                >
                  <div>
                    {/* Header icon and badge */}
                    <div className="flex items-center justify-between mb-6">
                      <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform ${item.color}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-black/5 text-[#1A1A1E]">
                        {item.badge}
                      </span>
                    </div>

                    <div className="space-y-1.5 mb-3">
                      <span className="text-[10px] font-bold tracking-[0.18em] uppercase text-[#8E8E9F] block">
                        {item.category} • {item.purity}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-serif text-[#1A1A1E] group-hover:text-[#B27B66] transition-colors">
                        {item.name}
                      </h3>
                      <span className="text-[10px] font-mono text-[#B27B66] block">
                        {item.molecularMarker}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-[#555562] leading-relaxed mb-6 font-light">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-black/5 flex items-center gap-2 text-[11px] text-[#1A1A1E] font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Pure Cellular Grade Extraction</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 5. 3-PHASE TRANSFORMATION TIMELINE (STEP CARDS) */}
        {/* ========================================================================= */}
        <section className="mb-28">
          <div className="text-center space-y-3 max-w-2xl mx-auto mb-16">
            <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#B27B66]">
              Biological Progression
            </span>
            <h2 className="text-3xl sm:text-5xl font-serif font-light text-[#1A1A1E]">
              The 3-Phase Follicular Cycle
            </h2>
            <p className="text-xs sm:text-sm text-[#555562] font-light">
              How S4 HEL syncs with the natural 60-day biological lifecycle of your eyelash follicles.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7">
            {timelinePhases.map((phase, idx) => (
              <div
                key={idx}
                className="clay-glass-card p-8 group relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-4xl sm:text-5xl font-serif text-black/20 font-light group-hover:text-[#B27B66] transition-colors">
                      {phase.phase}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-black/5 text-[10px] font-bold uppercase tracking-wider text-[#1A1A1E]">
                      {phase.badge}
                    </span>
                  </div>

                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#B27B66] mb-2">
                    {phase.duration}
                  </div>

                  <h3 className="text-xl font-serif text-[#1A1A1E] mb-3 group-hover:text-[#B27B66] transition-colors">
                    {phase.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#555562] leading-relaxed font-light">
                    {phase.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-black/5 flex items-center justify-between text-[11px] text-[#8E8E9F]">
                  <span>Follicle Renewal</span>
                  <span className="text-emerald-700 font-medium">Active Regeneration</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 6. CLINICAL COMPARISON MATRIX (CLEARMORPHIC LUXURY TABLE) */}
        {/* ========================================================================= */}
        <section id="clinical-matrix" className="max-w-5xl mx-auto mb-28 scroll-mt-32">
          <div className="clay-glass-card p-6 sm:p-12 relative overflow-hidden">
            <div className="text-center space-y-2 mb-10">
              <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#B27B66]">
                Clinical Integrity
              </span>
              <h3 className="text-2xl sm:text-4xl font-serif text-[#1A1A1E]">
                How S4 HEL Outperforms
              </h3>
              <p className="text-xs text-[#555562] max-w-lg mx-auto font-light">
                Comparing non-hormonal Swiss peptide trichology with prescription prostaglandin analogs and traditional oils.
              </p>
            </div>

            {/* Mobile Swipe Hint */}
            <div className="sm:hidden flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-full bg-black/5 text-[10px] text-[#1A1A1E] uppercase tracking-wider font-medium mb-4 mx-auto w-fit">
              <span>← Swipe table horizontally to compare →</span>
            </div>

            <div className="overflow-x-auto -mx-2 px-2 pb-2">
              <table className="w-full min-w-[580px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-black/10 text-[#8E8E9F]">
                    <th className="pb-4 font-semibold uppercase tracking-wider">Evaluation Factor</th>
                    <th className="pb-4 font-bold text-[#1A1A1E] uppercase tracking-wider">
                      S4 HEL Serum
                    </th>
                    <th className="pb-4 font-medium uppercase tracking-wider text-[#8E8E9F]">
                      Prostaglandin Serums
                    </th>
                    <th className="pb-4 font-medium uppercase tracking-wider text-[#8E8E9F]">
                      Generic Castor Oils
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {comparisonRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-black/[0.015] transition-colors">
                      <td className="py-4 font-medium text-[#1A1A1E] pr-4">{row.metric}</td>
                      <td className="py-4 text-emerald-800 font-semibold pr-4">
                        <span className="inline-flex items-center gap-1.5">
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span>{row.s4}</span>
                        </span>
                      </td>
                      <td className="py-4 text-rose-600 pr-4">
                        <span className="inline-flex items-center gap-1.5">
                          <X className="w-4 h-4 text-rose-600 shrink-0" />
                          <span>{row.prosta}</span>
                        </span>
                      </td>
                      <td className="py-4 text-[#666675]">{row.oil}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 7. APPLICATION RITUAL (STEP CARDS) */}
        {/* ========================================================================= */}
        <section className="mb-28">
          <div className="text-center space-y-2 mb-14">
            <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#B27B66]">
              Optimal Protocol
            </span>
            <h2 className="text-3xl sm:text-5xl font-serif text-[#1A1A1E]">
              The Evening Application Ritual
            </h2>
            <p className="text-xs sm:text-sm text-[#555562] font-light">
              One precision stroke every evening is all your lash follicles require.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7">
            {ritualSteps.map((step, idx) => (
              <div
                key={idx}
                className="clay-glass-card p-8 group flex flex-col justify-between"
              >
                <div>
                  <div className="text-4xl sm:text-5xl font-serif text-black/20 font-light mb-4 group-hover:text-[#B27B66] transition-colors">
                    {step.step}
                  </div>
                  <div className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1E] mb-2 px-3 py-1 rounded-full bg-black/5">
                    {step.time}
                  </div>
                  <h3 className="text-xl font-serif text-[#1A1A1E] mb-2 group-hover:text-[#B27B66] transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#555562] leading-relaxed font-light">{step.desc}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-black/5 flex items-center gap-1.5 text-xs text-[#8E8E9F]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Trichologist Approved</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 8. CERTIFICATIONS & ETHICAL PURITY BANNER */}
        {/* ========================================================================= */}
        <section className="max-w-5xl mx-auto mb-28">
          <div className="clay-glass-card p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#B27B66]">
                <Award className="w-4 h-4" />
                <span>Purity Standards</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-serif text-[#1A1A1E]">
                Dermatologically &amp; Ophthalmologically Evaluated
              </h3>
              <p className="text-xs sm:text-sm text-[#555562] max-w-xl leading-relaxed font-light">
                Formulated to pharmaceutical purity in Swiss certified cleanrooms. Safe for contact lens wearers, post-lash extension recovery, and sensitive eyelids.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
              {[
                { label: "100% Vegan Certified", icon: Leaf },
                { label: "Zero Animal Testing", icon: HeartHandshake },
                { label: "100% Prostaglandin-Free", icon: ShieldCheck },
              ].map((badge, i) => {
                const Icon = badge.icon;
                return (
                  <div
                    key={i}
                    className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/90 border border-black/5 text-xs font-medium text-[#1A1A1E] shadow-sm"
                  >
                    <Icon className="w-4 h-4 text-[#B27B66]" />
                    <span>{badge.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 9. FAQ ACCORDION (EXPANDABLE PANELS) */}
        {/* ========================================================================= */}
        <section className="max-w-4xl mx-auto mb-24">
          <div className="text-center space-y-2 mb-12">
            <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#B27B66]">
              Clinical Clarity &amp; Answers
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif text-[#1A1A1E]">
              Frequently Addressed Inquiries
            </h2>
          </div>

          <div className="space-y-3.5">
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div
                  key={idx}
                  className="clay-glass-card rounded-2xl overflow-hidden transition-all duration-300 border border-black/5"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 group cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-medium text-[#1A1A1E] group-hover:text-[#B27B66] transition-colors">
                      {faq.q}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center shrink-0 text-[#1A1A1E] group-hover:bg-[#B27B66]/10 group-hover:text-[#B27B66] transition-colors">
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-[#555562] leading-relaxed border-t border-black/5 animate-in fade-in duration-300 font-light">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 10. FINAL ACQUISITION VAULT (GRAND PORCELAIN FINALE) */}
        {/* ========================================================================= */}
        <section className="max-w-5xl mx-auto text-center">
          <div className="clay-glass-card p-10 sm:p-16 space-y-7 relative overflow-hidden bg-gradient-to-br from-white via-white/95 to-[#F3ECE8]/60 shadow-xl">
            <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#B27B66] block">
              Experience S4 HEL
            </span>

            <h2 className="text-3xl sm:text-5xl font-serif font-light text-[#1A1A1E] leading-tight">
              Begin Your 28-Day Lash Transformation
            </h2>

            <p className="text-xs sm:text-sm text-[#555562] max-w-xl mx-auto leading-relaxed font-light">
              Every 3ml bottle is sterile-packaged in small batches under Swiss cleanroom standards. Includes complimentary express tracked shipping and our 30-day ocular satisfaction guarantee.
            </p>

            <div className="pt-2">
              <button
                onClick={() => setIsOrderOpen(true)}
                className="px-10 py-4 rounded-full clay-btn-dark text-xs font-semibold tracking-widest uppercase inline-flex items-center gap-3 cursor-pointer shadow-xl hover:scale-105 transition-transform"
              >
                <span>Order S4 HEL Serum • $48 USD</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-3 text-[11px] text-[#8E8E9F] pt-2">
              <span>3ml / 0.10 fl. oz.</span>
              <span>•</span>
              <span>60–75 Daily Treatments</span>
              <span>•</span>
              <span>Discreet Worldwide Dispatch</span>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Global Order Modal */}
      <OrderModal isOpen={isOrderOpen} onClose={() => setIsOrderOpen(false)} defaultQuantity={1} />
    </div>
  );
}
