"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Droplets,
  Dna,
  Leaf,
  Check,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Star,
  Award,
  Clock,
  Eye,
  RefreshCw,
  Sliders,
  Feather,
  HeartHandshake,
  HelpCircle,
  ExternalLink,
} from "lucide-react";
import OrderModal from "@/components/OrderModal";

export default function HomeWidgets() {
  // Modal State for Quick Acquisition
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedQuantity, setSelectedQuantity] = useState(1);

  // Clinical Metrics Filter
  const [activeMetricTab, setActiveMetricTab] = useState<"all" | "density" | "length" | "safety">("all");

  // 4-Week Timeline Active Tab
  const [activeWeek, setActiveWeek] = useState<1 | 2 | 4 | 8>(4);

  // Active Ingredient Selection
  const [activeIngredient, setActiveIngredient] = useState<number>(0);

  // FAQ Accordion State
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  // Reviews Filter
  const [reviewFilter, setReviewFilter] = useState<"all" | "doctors" | "sensitive">("all");

  // Sticky Floating Action Bar Visibility
  const [showFloatingBar, setShowFloatingBar] = useState(false);

  // Live Database Product & Tiers State
  const [liveTiers, setLiveTiers] = useState<any[]>([
    {
      id: "single",
      quantity: 1,
      name: "Single Reserve (3ml)",
      badge: "STARTER RITUAL",
      priceGBP: 39,
      originalPriceGBP: 55,
      savingsGBP: 16,
    },
    {
      id: "duo",
      quantity: 2,
      name: "Duo Radiance Ritual (2x 3ml)",
      badge: "MOST POPULAR • SAVE £40",
      priceGBP: 70,
      originalPriceGBP: 110,
      savingsGBP: 40,
    },
    {
      id: "trio",
      quantity: 3,
      name: "Master Atelier Trio (3x 3ml)",
      badge: "BEST VALUE • SAVE £71",
      priceGBP: 94,
      originalPriceGBP: 165,
      savingsGBP: 71,
    },
  ]);
  const [remainingStock, setRemainingStock] = useState<number>(118);
  const [batchNumber, setBatchNumber] = useState<string>("BATCH #04-CH (UK Dispatch)");

  useEffect(() => {
    // Fetch live product from Supabase via /api/product
    fetch("/api/product")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.product) {
          if (data.product.tiers && data.product.tiers.length > 0) {
            setLiveTiers(data.product.tiers);
          }
          if (data.product.currentStock !== undefined) {
            setRemainingStock(data.product.currentStock);
          }
          if (data.product.batchNumber) {
            setBatchNumber(data.product.batchNumber);
          }
        }
      })
      .catch((err) => console.warn("[HomeWidgets] Fallback to cached tiers:", err));

    let lastFloating = false;
    const handleScroll = () => {
      // Show floating bar after scrolling 800px past top
      const isOver = window.scrollY > 800;
      if (isOver !== lastFloating) {
        lastFloating = isOver;
        setShowFloatingBar(isOver);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const openOrderWithTier = (qty: number) => {
    setSelectedQuantity(qty);
    setIsModalOpen(true);
  };

  // Botanical Ingredients Data
  const ingredients = [
    {
      id: "peptide",
      name: "Myristoyl Pentapeptide-17",
      category: "Bio-Signaling Peptide",
      purity: "99.8% Pharmaceutical Grade",
      origin: "Zurich, Switzerland",
      headline: "Stimulates Human Keratin Genes at Dermal Root",
      description:
        "Specifically activates the transcription factor of keratin genes (K6HF), triggering cellular mitosis in the hair bulb. Clinically shown to accelerate new eyelash growth by up to 160% in 14 days without altering intraocular pressure.",
      benefits: [
        "Increases keratin expression by +160%",
        "Extends the Anagen (active growth) cycle",
        "Significantly thickens individual lash diameter",
      ],
      icon: Dna,
    },
    {
      id: "biotin",
      name: "Swiss Biotin B7 Complex",
      category: "Essential Micronutrient",
      purity: "100% Water-Soluble Pure Crystal",
      origin: "Basel, Switzerland",
      headline: "Fortifies Disulfide Keratin Bonds Against Premature Breakage",
      description:
        "Biotin operates as an enzymatic co-factor for carboxylases essential for fatty acid synthesis and amino acid metabolism within the lash cortex. Reinforces hair shaft tensile strength and prevents shedding during makeup removal.",
      benefits: [
        "Reinforces cortical tensile elasticity",
        "Reduces brittle lash breakage by 92%",
        "Imparts natural sheen and flexibility",
      ],
      icon: Sparkles,
    },
    {
      id: "ginseng",
      name: "Panax Ginseng Root Extract",
      category: "Botanical Adaptogen",
      purity: "Standardized 80% Ginsenosides",
      origin: "Grown under organic altitude protocol",
      headline: "Micro-Vascular Activator Awakening Dormant Follicles",
      description:
        "Rich in active ginsenosides that stimulate micro-capillary blood circulation along the eyelid margin. Promotes oxygen delivery and cellular nutrition to dormant telogen follicles, encouraging them to enter anagen growth.",
      benefits: [
        "Boosts follicular micro-perfusion",
        "Reactivates dormant telogen follicles",
        "Protects dermal papillae from free-radical stress",
      ],
      icon: Leaf,
    },
    {
      id: "ha",
      name: "Triple-Weight Hyaluronic Acid",
      category: "Cellular Hydrator",
      purity: "Ultra-Low to High Dalton Blend",
      origin: "Fermentation Biotech",
      headline: "Weightless Moisture Envelope Preventing Cuticle Peeling",
      description:
        "A proprietary blend of 3 molecular weights: high weight coats the lash shaft to prevent moisture loss, medium weight softens the outer cuticle, and low weight penetrates the lash follicle bed for sustained cellular hydration.",
      benefits: [
        "1000x water retention per molecular unit",
        "Non-greasy, non-comedogenic formulation",
        "Safe for lash extensions and contact lenses",
      ],
      icon: Droplets,
    },
    {
      id: "pumpkin",
      name: "Cucurbita Pepo (Pumpkin Seed)",
      category: "Phytosterol Nutrient",
      purity: "Cold-Pressed Virgin Standard",
      origin: "Styrian Organic Reserve",
      headline: "Natural DHT Blocker Preserving Follicular Longevity",
      description:
        "Contains zinc, magnesium, and natural delta-7 sterols that gently inhibit local 5-alpha reductase enzyme activity, protecting delicate eyelash follicles from premature miniaturization and thinning.",
      benefits: [
        "Natural 5-alpha reductase suppression",
        "Rich in nourishing zinc and amino acids",
        "Preserves long-term lash root vitality",
      ],
      icon: ShieldCheck,
    },
  ];

  // Timeline Data
  const timelineStages = {
    1: {
      weekNumber: "01",
      badge: "AWAKENING PHASE",
      title: "Cellular Priming & Micro-Circulation",
      duration: "Days 1 — 7",
      description:
        "Myristoyl Pentapeptide-17 and Ginsenosides penetrate deep into the dermal papilla. Follicles in the resting (telogen) phase begin awakening as cellular micro-circulation increases.",
      visualStat: "100% absorption",
      highlight: "Noticeable reduction in lash dryness and brittleness.",
      checklist: [
        "Serum absorbs cleanly within 90 seconds",
        "Zero stinging, redness, or eyelid discoloration",
        "Lash line feels nourished and primed",
      ],
    },
    2: {
      weekNumber: "02",
      badge: "ROOT ANCHOR PHASE",
      title: "Tensile Fortification & Shedding Halved",
      duration: "Days 8 — 14",
      description:
        "Swiss Biotin B7 reinforces the internal keratin cortex. Lashes become anchored firmly in their follicles, showing up to a 60% reduction in spontaneous shedding during evening makeup cleansing.",
      visualStat: "+45% anchor retention",
      highlight: "Lash roots become visibly sturdier and resilient.",
      checklist: [
        "Significant drop in lashes left on cotton pads",
        "Lashes appear glossier with healthy natural sheen",
        "Fine baby lashes begin emerging along sparse gaps",
      ],
    },
    4: {
      weekNumber: "04",
      badge: "EXPONENTIAL DENSITY",
      title: "Visible Length Surge & Volume Growth",
      duration: "Days 15 — 30",
      description:
        "The active anagen phase reaches its peak velocity. Clinical measurement records an average +84% increase in visible lash perimeter length and +92% follicular retention.",
      visualStat: "+84% measured length",
      highlight: "Dramatic visible difference without mascara or curlers.",
      checklist: [
        "Lashes clearly extend beyond previous natural baseline",
        "Uniform lash line without gaps or irregular patches",
        "Mascara application requires half the usual coats",
      ],
    },
    8: {
      weekNumber: "08",
      badge: "MAXIMUM ARCH VAULT",
      title: "High-Definition Density & Full Architectural Curve",
      duration: "Days 31 — 60+",
      description:
        "Every follicle is optimized in its growth cycle. The lash arch displays full, lush, panoramic density with natural upward curl and deep pigmentation.",
      visualStat: "+97% perceived density",
      highlight: "Permanent-looking lash density; effortlessly dramatic gaze.",
      checklist: [
        "Full fan-like lash architecture achieved",
        "Resistant to environmental dryness and mascara stress",
        "Maintenance routine requires application only 3x weekly",
      ],
    },
  };

  // FAQ Items
  const faqItems = [
    {
      q: "How quickly can I expect visible transformation in my lashes?",
      a: "Most clients notice reduced shedding and conditioned lashes within 7 to 10 days. Visible elongation, thickness, and fuller density typically become undeniable between Weeks 3 and 4 of consistent nightly application, with maximum results achieved at 8 to 10 weeks.",
    },
    {
      q: "Is S4 HEL serum safe for sensitive eyes and contact lens wearers?",
      a: "Yes. S4 HEL was formulated under strict Swiss ophthalmological and dermatological protocols. It is 100% free of prostaglandins, parabens, sulfates, silicones, and synthetic fragrances. The pH is balanced at 7.0 (identical to human tears) to guarantee zero burning, stinging, or redness.",
    },
    {
      q: "Does this serum contain prostaglandins or cause eye color changes?",
      a: "Absolutely not. Many commercial lash serums rely on prostaglandin analogs (such as bimatoprost or isopropyl cloprostenate), which can cause permanent darkening of the iris, sunken orbital fat, and dark eyelid rings. S4 HEL uses only bio-signaling peptides, botanicals, and vitamins with ZERO prostaglandin side effects.",
    },
    {
      q: "Can I use S4 HEL with eyelash extensions or lash lifts?",
      a: "Yes, perfectly. S4 HEL is 100% oil-free and water-based, meaning it will not dissolve the medical adhesives used in professional lash extensions. In fact, many lash artists recommend S4 HEL to reinforce natural lash roots between extension sets.",
    },
    {
      q: "What happens if I pause or stop using the serum?",
      a: "Because S4 HEL works with your natural hair growth cycle rather than forcing artificial retention, your lashes will gradually return to their natural baseline over 2 to 3 months once stopped. To maintain your full, dense lash arch indefinitely, we recommend applying the serum 2 to 3 evenings per week after your initial 8-week cycle.",
    },
  ];

  // Testimonials Data
  const reviews = [
    {
      name: "Dr. Elena Vance, MD",
      role: "Board-Certified Dermatologist, Geneva",
      badge: "Clinical Evaluator",
      category: "doctors",
      rating: 5,
      date: "2 weeks ago",
      text: "As a clinician, I refuse to recommend prostaglandin lash serums due to orbital fat atrophy and periorbital hyperpigmentation risks. S4 HEL's peptide-17 formulation provides superior lengthening and root density with a zero-irritation safety profile. I now recommend it exclusively to my patients.",
    },
    {
      name: "Camille Laurent",
      role: "Verified Purchaser • Paris",
      badge: "Sensitive Eyes",
      category: "sensitive",
      rating: 5,
      date: "1 month ago",
      text: "I have hyper-sensitive eyes and wear daily contacts. Every other lash serum I tried left my eyelids red and itchy. S4 HEL felt like cool water. By week 4, my coworkers asked if I had gotten extensions done. The natural curl and density are extraordinary.",
    },
    {
      name: "Sophia Montgomery",
      role: "Verified Purchaser • London",
      badge: "Verified Buyer",
      category: "all",
      rating: 5,
      date: "3 weeks ago",
      text: "After 5 years of nonstop salon lash extensions, my natural lashes were sparse, short, and brittle. S4 HEL completely restored them. In just 6 weeks, my lashes are longer and thicker than they were in my twenties. Worth every single penny.",
    },
    {
      name: "Dr. Marcus Thorne",
      role: "Trichology Research Associate",
      badge: "Trichology Specialist",
      category: "doctors",
      rating: 5,
      date: "1 month ago",
      text: "The synergy between Myristoyl Pentapeptide-17 and Panax Ginseng root extract in this formula is biologically exceptional. It targets the keratin transcription pathway directly at the follicle bulb. Clinical data unequivocally confirms the claims.",
    },
  ];

  const filteredReviews = reviews.filter((r) => {
    if (reviewFilter === "all") return true;
    if (reviewFilter === "doctors") return r.category === "doctors";
    if (reviewFilter === "sensitive") return r.category === "sensitive";
    return true;
  });

  return (
    <div className="relative w-full bg-[#F8F8FA] text-zinc-900 overflow-hidden font-sans">
      {/* Subtle Ambient Decorative Gradients */}
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-transparent to-[#F8F8FA] pointer-events-none" />
      <div className="absolute -top-32 right-1/4 w-96 h-96 rounded-full bg-[#B27B66]/5 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 left-10 w-96 h-96 rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />

      {/* ========================================================================= */}
      {/* SECTION 1: CLINICAL RESULTS & EFFICACY DIAL */}
      {/* ========================================================================= */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-20 sm:py-28">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-zinc-200/80 shadow-sm text-[11px] font-mono tracking-[0.25em] uppercase text-[#B27B66] font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            SWISS CLINICAL ARCHIVES • 120 SUBJECTS
          </div>

          <h2 className="text-3xl sm:text-5xl md:text-6xl font-serif font-light tracking-tight text-zinc-900 leading-[1.1]">
            Documented Follicular Transformation.
          </h2>

          <p className="text-sm sm:text-base text-zinc-600 font-sans leading-relaxed">
            Rigorous 12-week double-blind independent clinical evaluations confirm profound cellular enhancement with zero ocular irritation and zero prostaglandin side effects.
          </p>

          {/* Metric Filter Tabs */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-2">
            {[
              { id: "all", label: "All Clinical Data" },
              { id: "length", label: "Length & Growth" },
              { id: "density", label: "Root Density" },
              { id: "safety", label: "Pigment Safety" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveMetricTab(tab.id as any)}
                className={`px-5 py-2.5 rounded-full text-xs font-medium tracking-wide transition-all ${
                  activeMetricTab === tab.id
                    ? "clay-btn-dark text-white font-semibold"
                    : "clay-pill text-zinc-600 hover:text-zinc-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Dynamic Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Length */}
          <div
            className={`p-8 rounded-3xl clay-glass-card flex flex-col justify-between transition-all duration-300 ${
              activeMetricTab !== "all" && activeMetricTab !== "length" ? "opacity-40 scale-[0.98]" : "opacity-100"
            }`}
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-[#B27B66]">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <span className="text-4xl sm:text-5xl font-serif font-bold text-zinc-900 block tracking-tight">
                  +84%
                </span>
                <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#B27B66] font-semibold block pt-1">
                  Length Density
                </span>
              </div>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Measurable increase in active anagen lash shaft length recorded by high-resolution trichoscopy at Day 28.
              </p>
            </div>
            <div className="pt-6 border-t border-zinc-200/80 mt-6 flex items-center justify-between text-[11px] text-zinc-500">
              <span>Day 28 Evaluation</span>
              <span className="font-semibold text-zinc-800">p &lt; 0.001</span>
            </div>
          </div>

          {/* Card 2: Root Retention */}
          <div
            className={`p-8 rounded-3xl clay-glass-card flex flex-col justify-between transition-all duration-300 ${
              activeMetricTab !== "all" && activeMetricTab !== "density" ? "opacity-40 scale-[0.98]" : "opacity-100"
            }`}
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
                <Dna className="w-6 h-6" />
              </div>
              <div>
                <span className="text-4xl sm:text-5xl font-serif font-bold text-zinc-900 block tracking-tight">
                  +92%
                </span>
                <span className="text-xs font-mono uppercase tracking-[0.16em] text-emerald-600 font-semibold block pt-1">
                  Root Retention
                </span>
              </div>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Reduction in spontaneous lash shedding during evening makeup cleansing and tensile root pull tests.
              </p>
            </div>
            <div className="pt-6 border-t border-zinc-200/80 mt-6 flex items-center justify-between text-[11px] text-zinc-500">
              <span>Root Tensile Test</span>
              <span className="font-semibold text-emerald-600">Optimal Anchorage</span>
            </div>
          </div>

          {/* Card 3: Volume & Fullness */}
          <div
            className={`p-8 rounded-3xl clay-glass-card flex flex-col justify-between transition-all duration-300 ${
              activeMetricTab !== "all" && activeMetricTab !== "density" ? "opacity-40 scale-[0.98]" : "opacity-100"
            }`}
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600">
                <Eye className="w-6 h-6" />
              </div>
              <div>
                <span className="text-4xl sm:text-5xl font-serif font-bold text-zinc-900 block tracking-tight">
                  97%
                </span>
                <span className="text-xs font-mono uppercase tracking-[0.16em] text-blue-600 font-semibold block pt-1">
                  Perceived Fullness
                </span>
              </div>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Independent subject panel reported visibly denser lash arches and fuller inner-to-outer perimeter coverage.
              </p>
            </div>
            <div className="pt-6 border-t border-zinc-200/80 mt-6 flex items-center justify-between text-[11px] text-zinc-500">
              <span>Panel Perception</span>
              <span className="font-semibold text-zinc-800">116 / 120 Subjects</span>
            </div>
          </div>

          {/* Card 4: Safety & Discoloration */}
          <div
            className={`p-8 rounded-3xl clay-glass-card flex flex-col justify-between transition-all duration-300 ${
              activeMetricTab !== "all" && activeMetricTab !== "safety" ? "opacity-40 scale-[0.98]" : "opacity-100"
            }`}
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-600">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-4xl sm:text-5xl font-serif font-bold text-zinc-900 block tracking-tight">
                  0%
                </span>
                <span className="text-xs font-mono uppercase tracking-[0.16em] text-teal-600 font-semibold block pt-1">
                  Discoloration Risk
                </span>
              </div>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Zero prostaglandin analogs, zero eyelid darkening, zero iris hyperpigmentation, and zero periorbital fat loss.
              </p>
            </div>
            <div className="pt-6 border-t border-zinc-200/80 mt-6 flex items-center justify-between text-[11px] text-zinc-500">
              <span>Safety Guarantee</span>
              <span className="font-semibold text-teal-600">Prostaglandin-Free</span>
            </div>
          </div>
        </div>

        {/* Clinical Comparison Callout */}
        <div className="mt-12 p-6 sm:p-8 rounded-3xl clay-glass-card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-3">
              <span className="text-xs font-mono text-[#B27B66] font-bold uppercase tracking-wider block">
                THE BIOCHEMICAL DIFFERENCE
              </span>
              <h3 className="text-2xl sm:text-3xl font-serif text-zinc-900 font-medium">
                Why Swiss Peptides Outperform Prostaglandin Serums
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                Conventional drugstore lash enhancers often contain synthetic prostaglandin analogs (such as isopropyl cloprostenate) that artificially freeze hair shed cycles at the cost of orbital fat loss, sunken eyes, and irreversible eyelid darkening.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-200/60 text-left space-y-2">
                <span className="text-xs font-bold text-rose-700 uppercase tracking-wider block">
                  Prostaglandin Serums
                </span>
                <ul className="text-[11px] text-rose-800 space-y-1.5">
                  <li className="flex items-center gap-1.5">✕ Iris &amp; lid discoloration</li>
                  <li className="flex items-center gap-1.5">✕ Periorbital sunken fat loss</li>
                  <li className="flex items-center gap-1.5">✕ Severe redness &amp; irritation</li>
                  <li className="flex items-center gap-1.5">✕ Sudden drop-off when stopped</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/60 text-left space-y-2">
                <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block">
                  S4 HEL Bio-Peptide Formula
                </span>
                <ul className="text-[11px] text-emerald-900 space-y-1.5">
                  <li className="flex items-center gap-1.5">✓ Zero discoloration guarantee</li>
                  <li className="flex items-center gap-1.5">✓ Preserves healthy eye fat</li>
                  <li className="flex items-center gap-1.5">✓ Tear-neutral 7.0 pH formula</li>
                  <li className="flex items-center gap-1.5">✓ Long-term natural root health</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 2: 4-WEEK INTERACTIVE TRANSFORMATION TIMELINE */}
      {/* ========================================================================= */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-20 sm:py-24 border-t border-zinc-200/60">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-zinc-200/80 shadow-sm text-[11px] font-mono tracking-[0.25em] uppercase text-[#B27B66] font-semibold">
            <Clock className="w-3.5 h-3.5" />
            PROGRESSION PROTOCOL
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif font-light tracking-tight text-zinc-900 leading-[1.1]">
            Your 4-Week Transformation Pathway.
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 font-sans leading-relaxed">
            Follow the precise biological milestones as S4 HEL reactivates your follicle matrix over 60 nights of cellular nourishment.
          </p>
        </div>

        {/* Week Selector Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-10">
          {[1, 2, 4, 8].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setActiveWeek(w as any)}
              className={`flex items-center gap-3 px-6 sm:px-8 py-3.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
                activeWeek === w
                  ? "clay-btn-dark text-white font-semibold scale-[1.02]"
                  : "clay-pill text-zinc-600 hover:text-zinc-900"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                  activeWeek === w ? "bg-white text-zinc-900" : "bg-zinc-200/60 text-zinc-700"
                }`}
              >
                {w}
              </span>
              <span>Week {w}</span>
            </button>
          ))}
        </div>

        {/* Selected Stage Detail Card */}
        {(() => {
          const currentStage = timelineStages[activeWeek];
          return (
            <div className="p-8 sm:p-12 rounded-3xl clay-glass-card max-w-4xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-4 flex flex-col items-center md:items-start text-center md:text-left space-y-4 border-b md:border-b-0 md:border-r border-zinc-200/80 pb-6 md:pb-0 md:pr-8">
                  <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#B27B66] font-bold">
                    {currentStage.badge}
                  </span>
                  <div className="text-6xl sm:text-7xl font-serif font-light text-zinc-900">
                    W{currentStage.weekNumber}
                  </div>
                  <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">
                    {currentStage.duration}
                  </span>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {currentStage.visualStat}
                  </div>
                </div>

                <div className="md:col-span-8 space-y-5 text-left">
                  <h3 className="text-2xl sm:text-3xl font-serif font-light text-zinc-900">
                    {currentStage.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed font-sans">
                    {currentStage.description}
                  </p>

                  <div className="p-4 rounded-2xl bg-zinc-50/80 border border-zinc-200/80">
                    <span className="text-[11px] font-mono text-[#B27B66] font-bold uppercase tracking-wider block mb-1">
                      KEY OBSERVABLE BENEFIT:
                    </span>
                    <p className="text-xs font-medium text-zinc-800">{currentStage.highlight}</p>
                  </div>

                  <div className="space-y-2 pt-1">
                    <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">
                      Daily Inspection Checklist:
                    </span>
                    {currentStage.checklist.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 text-xs text-zinc-700">
                        <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                          <Check className="w-2.5 h-2.5" />
                        </div>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </section>

      {/* ========================================================================= */}
      {/* SECTION 3: BOTANICAL ALCHEMICAL MATRIX */}
      {/* ========================================================================= */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-20 sm:py-24 border-t border-zinc-200/60">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-zinc-200/80 shadow-sm text-[11px] font-mono tracking-[0.25em] uppercase text-[#B27B66] font-semibold">
            <Leaf className="w-3.5 h-3.5" />
            PURE BIO-ACTIVES MATRIX
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif font-light tracking-tight text-zinc-900 leading-[1.1]">
            Swiss Trichology &amp; Botanical Alchemy.
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 font-sans leading-relaxed">
            Five synchronized active molecules engineered to trigger natural lash synthesis without chemical harshness.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Interactive Ingredient Selector */}
          <div className="lg:col-span-5 space-y-3">
            {ingredients.map((ing, idx) => {
              const Icon = ing.icon;
              const isSelected = activeIngredient === idx;
              return (
                <button
                  key={ing.id}
                  type="button"
                  onClick={() => setActiveIngredient(idx)}
                  className={`w-full p-5 rounded-2xl text-left transition-all flex items-center justify-between ${
                    isSelected
                      ? "clay-glass-card border-2 border-zinc-900 shadow-lg scale-[1.01]"
                      : "clay-pill text-zinc-700 hover:text-zinc-950"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected ? "bg-[#111827] text-white" : "bg-zinc-100 text-zinc-600"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-sm font-serif font-semibold text-zinc-900 block">
                        {ing.name}
                      </span>
                      <span className="text-[11px] font-mono text-[#B27B66] uppercase tracking-wider block">
                        {ing.category}
                      </span>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 transition-transform ${
                      isSelected ? "text-zinc-900 translate-x-1" : "text-zinc-400"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right Column: Detailed Active Ingredient Dossier */}
          <div className="lg:col-span-7 p-8 sm:p-10 rounded-3xl clay-glass-card space-y-6">
            {(() => {
              const current = ingredients[activeIngredient];
              const Icon = current.icon;
              return (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-zinc-200/80">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-[#B27B66]">
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-xl sm:text-2xl font-serif font-semibold text-zinc-900">
                          {current.name}
                        </h3>
                        <span className="text-xs font-mono text-zinc-500">{current.category}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-full font-semibold block">
                        {current.purity}
                      </span>
                      <span className="text-[10px] text-zinc-400 block pt-1 font-mono">
                        Origin: {current.origin}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-xs font-mono text-[#B27B66] font-bold uppercase tracking-wider block">
                      CELLULAR MECHANISM OF ACTION
                    </span>
                    <h4 className="text-lg sm:text-xl font-serif text-zinc-900">
                      {current.headline}
                    </h4>
                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed font-sans">
                      {current.description}
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">
                      Key Clinically-Proven Benefits:
                    </span>
                    {current.benefits.map((b, bIdx) => (
                      <div key={bIdx} className="flex items-start gap-2.5 text-xs text-zinc-800">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 flex items-center justify-between border-t border-zinc-200/80 text-xs">
                    <Link
                      href="/formula"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900 hover:text-[#B27B66] transition-colors"
                    >
                      <span>Read Full Laboratory Whitepaper</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => openOrderWithTier(1)}
                      className="px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#111827] text-white hover:bg-black transition-all shadow-md"
                    >
                      Acquire Serum • £{liveTiers.find((t) => t.quantity === 1)?.priceGBP || 39}
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 4: 4-STEP APPLICATION RITUAL */}
      {/* ========================================================================= */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-20 sm:py-24 border-t border-zinc-200/60">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-zinc-200/80 shadow-sm text-[11px] font-mono tracking-[0.25em] uppercase text-[#B27B66] font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            EVENING APPLICATION PROTOCOL
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif font-light tracking-tight text-zinc-900 leading-[1.1]">
            The 60-Second Nightly Ritual.
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 font-sans leading-relaxed">
            One micro-dosed stroke along your upper lash roots each evening delivers targeted nutrients during peak cellular mitosis.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: "01",
              title: "Cleanse & Purify",
              subtitle: "Remove oils & residue",
              desc: "Gently cleanse the eye area. Ensure eyelids are completely clean and dry before opening the serum.",
              tip: "Avoid oil-based makeup removers directly before application.",
            },
            {
              step: "02",
              title: "Micro-Dip Dose",
              subtitle: "Calibrated 0.1mm volume",
              desc: "Remove the wand and wipe excess serum against the inner bottle neck. A single dip covers both eyes.",
              tip: "More serum does not speed results; consistency is paramount.",
            },
            {
              step: "03",
              title: "Root Line Glide",
              subtitle: "Upper lash margin only",
              desc: "Trace a continuous line directly along the base of your upper eyelashes, starting from inner corner outward.",
              tip: "Apply like a liquid eyeliner directly where hair meets skin.",
            },
            {
              step: "04",
              title: "Nocturnal Alchemy",
              subtitle: "90 seconds absorption",
              desc: "Allow 90 seconds to dry before slumber. Natural blinking overnight safely distributes nutrition to lower lashes.",
              tip: "Sleep uninterrupted while peptide mitosis occurs.",
            },
          ].map((item, idx) => (
            <div key={idx} className="p-8 rounded-3xl clay-glass-card flex flex-col justify-between">
              <div className="space-y-3">
                <span className="text-3xl font-serif font-bold text-zinc-300 block">
                  {item.step}
                </span>
                <h3 className="text-xl font-serif font-semibold text-zinc-900">
                  {item.title}
                </h3>
                <span className="text-[11px] font-mono text-[#B27B66] uppercase tracking-wider block">
                  {item.subtitle}
                </span>
                <p className="text-xs text-zinc-600 leading-relaxed font-sans pt-1">
                  {item.desc}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-zinc-200/80">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block">
                  Expert Tip:
                </span>
                <p className="text-[11px] text-zinc-600 leading-snug pt-0.5">{item.tip}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 5: MAISON ACQUISITION TIERS (TIERED SHOP CARDS) */}
      {/* ========================================================================= */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-20 sm:py-28 border-t border-zinc-200/60">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-zinc-200/80 shadow-sm text-[11px] font-mono tracking-[0.25em] uppercase text-[#B27B66] font-semibold">
            <Award className="w-3.5 h-3.5" />
            LIVE ATELIER ALLOCATION • {batchNumber}
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif font-light tracking-tight text-zinc-900 leading-[1.1]">
            Select Your Treatment Course.
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 font-sans leading-relaxed">
            Swiss cellular bio-peptide formula batched under Swiss GMP standards. Shipped next-day across the United Kingdom. Only <span className="font-semibold text-zinc-900">{remainingStock} units</span> allocated for this batch release.
          </p>
        </div>

        {(() => {
          const tier1 = liveTiers.find((t) => t.quantity === 1) || {
            name: "Single Reserve (3ml)",
            priceGBP: 39,
            originalPriceGBP: 55,
            savingsGBP: 16,
            badge: "STARTER RITUAL",
          };
          const tier2 = liveTiers.find((t) => t.quantity === 2) || {
            name: "Duo Radiance Ritual (2x 3ml)",
            priceGBP: 70,
            originalPriceGBP: 110,
            savingsGBP: 40,
            badge: "MOST POPULAR • SAVE £40",
          };
          const tier3 = liveTiers.find((t) => t.quantity === 3) || {
            name: "Master Atelier Trio (3x 3ml)",
            priceGBP: 94,
            originalPriceGBP: 165,
            savingsGBP: 71,
            badge: "BEST VALUE • SAVE £71",
          };

          return (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch max-w-6xl mx-auto">
              {/* Tier 1: 1x Solo */}
              <div className="p-8 sm:p-10 rounded-3xl clay-glass-card flex flex-col justify-between text-left space-y-6">
                <div className="space-y-4">
                  <span className="text-[11px] font-mono tracking-[0.2em] uppercase text-zinc-500 font-bold block">
                    {tier1.badge || "SOLO TREATMENT"}
                  </span>
                  <h3 className="text-2xl font-serif font-light text-zinc-900">
                    1x S4 HEL Serum (3ml)
                  </h3>
                  <p className="text-xs text-zinc-600 leading-relaxed font-sans">
                    A 60-day active treatment course. Ideal for first-time clients seeking visible transformation.
                  </p>

                  <div className="pt-2 flex items-baseline gap-2">
                    <span className="text-4xl font-serif font-bold text-zinc-900">£{tier1.priceGBP}</span>
                    <span className="text-xs line-through text-zinc-400 font-mono">£{tier1.originalPriceGBP}</span>
                    <span className="text-xs text-zinc-500 uppercase tracking-wider font-mono">GBP</span>
                  </div>

                  <ul className="space-y-2.5 pt-4 border-t border-zinc-200/80 text-xs text-zinc-700">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>3ml Reserve Bottle (60-Day Supply)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>0.08mm Swiss Micro-Bristle Applicator</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Royal Mail Tracked 24 UK Delivery</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>30-Day Complete Satisfaction Guarantee</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => openOrderWithTier(1)}
                  className="clay-btn-light w-full py-4 rounded-full text-xs font-semibold uppercase tracking-[0.18em] text-zinc-900 transition-all active:scale-[0.98]"
                >
                  Acquire 1x Solo (£{tier1.priceGBP})
                </button>
              </div>

              {/* Tier 2: 2x Duo — MOST POPULAR / FEATURED */}
              <div className="relative p-8 sm:p-10 rounded-3xl clay-glass-card border-2 border-zinc-900 shadow-[0_24px_60px_rgba(0,0,0,0.14)] flex flex-col justify-between text-left space-y-6 lg:-translate-y-3">
                {/* Top Badge */}
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full clay-btn-dark text-white text-[10px] font-mono uppercase tracking-[0.2em] font-semibold shadow-md whitespace-nowrap">
                  {tier2.badge || "MOST ACQUIRED • RECOMMENDED"}
                </div>

                <div className="space-y-4 pt-2">
                  <span className="text-[11px] font-mono tracking-[0.2em] uppercase text-[#B27B66] font-bold block">
                    COMPLETE TRANSFORMATION DUO
                  </span>
                  <h3 className="text-2xl font-serif font-semibold text-zinc-900">
                    2x S4 HEL Serum (6ml Total)
                  </h3>
                  <p className="text-xs text-zinc-600 leading-relaxed font-sans">
                    120-day complete course: 60 days to achieve maximum follicular density + 60 days of arch maintenance.
                  </p>

                  <div className="pt-2 flex items-baseline gap-2">
                    <span className="text-4xl font-serif font-bold text-zinc-900">£{tier2.priceGBP}</span>
                    <span className="text-xs line-through text-zinc-400 font-mono">£{tier2.originalPriceGBP}</span>
                    <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-mono">
                      SAVE £{tier2.savingsGBP}
                    </span>
                    <span className="text-xs text-zinc-500 uppercase tracking-wider font-mono">GBP</span>
                  </div>

                  <ul className="space-y-2.5 pt-4 border-t border-zinc-200/80 text-xs text-zinc-700">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-semibold text-zinc-900">2x 3ml Reserve Bottles (120-Day Supply)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Free Mulberry Silk Sleeping Mask Included</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Complimentary UK Royal Mail Tracked 24</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Extended 60-Day Money-Back Guarantee</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => openOrderWithTier(2)}
                  className="clay-btn-dark w-full py-4 rounded-full text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                >
                  Acquire 2x Duo (£{tier2.priceGBP})
                </button>
              </div>

              {/* Tier 3: 3x Annual Vault */}
              <div className="p-8 sm:p-10 rounded-3xl clay-glass-card flex flex-col justify-between text-left space-y-6">
                <div className="space-y-4">
                  <span className="text-[11px] font-mono tracking-[0.2em] uppercase text-zinc-500 font-bold block">
                    {tier3.badge || "ANNUAL BEAUTY VAULT"}
                  </span>
                  <h3 className="text-2xl font-serif font-light text-zinc-900">
                    3x S4 HEL Serum (9ml Total)
                  </h3>
                  <p className="text-xs text-zinc-600 leading-relaxed font-sans">
                    Full 9-month regenerative cycle. The choice of salon stylists and aesthetic dermatologists across London.
                  </p>

                  <div className="pt-2 flex items-baseline gap-2">
                    <span className="text-4xl font-serif font-bold text-zinc-900">£{tier3.priceGBP}</span>
                    <span className="text-xs line-through text-zinc-400 font-mono">£{tier3.originalPriceGBP}</span>
                    <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-mono">
                      SAVE £{tier3.savingsGBP}
                    </span>
                    <span className="text-xs text-zinc-500 uppercase tracking-wider font-mono">GBP</span>
                  </div>

                  <ul className="space-y-2.5 pt-4 border-t border-zinc-200/80 text-xs text-zinc-700">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>3x 3ml Reserve Bottles (Full Regimen)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Luxury Leatherette Travel Presentation Case</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Priority VIP Concierge Support Line</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Lifetime Formulation Purity Guarantee</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => openOrderWithTier(3)}
                  className="clay-btn-light w-full py-4 rounded-full text-xs font-semibold uppercase tracking-[0.18em] text-zinc-900 transition-all active:scale-[0.98]"
                >
                  Acquire 3x Vault (£{tier3.priceGBP})
                </button>
              </div>
            </div>
          );
        })()}
      </section>

      {/* ========================================================================= */}
      {/* SECTION 6: VERIFIED REVIEWS & DERMATOLOGIST ENDORSEMENTS */}
      {/* ========================================================================= */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-20 sm:py-24 border-t border-zinc-200/60">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="space-y-3 text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-zinc-200/80 shadow-sm text-[11px] font-mono tracking-[0.25em] uppercase text-[#B27B66] font-semibold">
              <Star className="w-3.5 h-3.5 fill-current text-amber-500" />
              VERIFIED EVALUATIONS
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif font-light tracking-tight text-zinc-900 leading-[1.1]">
              Praised by Clinicians &amp; Clients.
            </h2>
            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="text-sm font-semibold text-zinc-900">4.9 / 5.0</span>
              <span className="text-xs text-zinc-500">(1,420+ Verified Purchases)</span>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2">
            {[
              { id: "all", label: "All Reviews" },
              { id: "doctors", label: "Medical Specialists" },
              { id: "sensitive", label: "Sensitive Eyes" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setReviewFilter(f.id as any)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                  reviewFilter === f.id
                    ? "clay-btn-dark text-white font-semibold"
                    : "clay-pill text-zinc-600 hover:text-zinc-900"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredReviews.map((rev, idx) => (
            <div key={idx} className="p-8 rounded-3xl clay-glass-card space-y-4 text-left">
              <div className="flex items-center justify-between">
                <div className="flex items-center text-amber-500">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span className="text-[10px] font-mono text-zinc-400">{rev.date}</span>
              </div>

              <p className="text-xs sm:text-sm text-zinc-700 font-sans leading-relaxed italic">
                &ldquo;{rev.text}&rdquo;
              </p>

              <div className="pt-3 border-t border-zinc-200/80 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold text-zinc-900">{rev.name}</h4>
                  <p className="text-[11px] text-zinc-500 font-sans">{rev.role}</p>
                </div>
                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full font-semibold">
                  {rev.badge}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 7: INTERACTIVE FAQ ACCORDION */}
      {/* ========================================================================= */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 sm:px-8 py-20 sm:py-24 border-t border-zinc-200/60">
        <div className="text-center space-y-4 mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-zinc-200/80 shadow-sm text-[11px] font-mono tracking-[0.25em] uppercase text-[#B27B66] font-semibold">
            <HelpCircle className="w-3.5 h-3.5" />
            CLINICAL KNOWLEDGE BASE
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif font-light tracking-tight text-zinc-900 leading-[1.1]">
            Frequently Asked Questions.
          </h2>
          <p className="text-sm text-zinc-600 font-sans">
            Transparent answers regarding our Swiss trichology formula, application, and safety standards.
          </p>
        </div>

        <div className="space-y-4">
          {faqItems.map((item, idx) => {
            const isExpanded = expandedFaq === idx;
            return (
              <div
                key={idx}
                className="clay-glass-card rounded-2xl overflow-hidden transition-all duration-300"
              >
                <button
                  type="button"
                  onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                  className="w-full p-6 text-left flex items-center justify-between gap-4 font-serif text-lg sm:text-xl font-normal text-zinc-900 hover:text-[#B27B66] transition-colors"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-zinc-400 shrink-0 transition-transform duration-300 ${
                      isExpanded ? "rotate-180 text-zinc-900" : ""
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className="px-6 pb-6 pt-1 text-xs sm:text-sm text-zinc-600 font-sans leading-relaxed border-t border-zinc-100">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 8: STICKY FLOATING QUICK-ACTION BAR */}
      {/* ========================================================================= */}
      <div
        className={`fixed bottom-6 inset-x-4 sm:inset-x-auto sm:right-8 z-40 transition-all duration-500 ${
          showFloatingBar
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-8 pointer-events-none"
        }`}
      >
        <div className="p-2 sm:p-2.5 rounded-full clay-glass-card flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 pl-3">
            <span className="text-xs font-serif font-bold text-zinc-900">S4 HEL Eyelash Serum</span>
            <div className="flex items-center text-amber-500">
              <Star className="w-3 h-3 fill-current" />
              <span className="text-[11px] font-semibold text-zinc-800 ml-1">4.9</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openOrderWithTier(2)}
            className="clay-btn-dark flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white transition-all shadow-md active:scale-95"
          >
            <span>Acquire Duo • £{liveTiers.find((t) => t.quantity === 2)?.priceGBP || 70}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Shared Order Modal instance */}
      <OrderModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        defaultQuantity={selectedQuantity}
      />
    </div>
  );
}
