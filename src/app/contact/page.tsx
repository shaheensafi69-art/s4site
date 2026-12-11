"use client";

import React, { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import OrderModal from "@/components/OrderModal";
import {
  Sparkles,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  Loader2,
  Phone,
  MessageCircle,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Globe,
  ArrowRight,
  ExternalLink,
  Award,
  Layers,
  HeartHandshake,
} from "lucide-react";

export default function ContactPage() {
  // Form States
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [subject, setSubject] = useState("General Concierge Inquiry");
  const [message, setMessage] = useState("");
  const [preferredChannel, setPreferredChannel] = useState<"whatsapp" | "email">("whatsapp");
  const [activeCategory, setActiveCategory] = useState("Order & Priority Shipping");

  // Interaction States
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [inquiryCode, setInquiryCode] = useState("");
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

  // Accordion FAQ State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const categories = [
    { id: "Order & Priority Shipping", label: "Order & Shipping" },
    { id: "Cellular Formula & Safety", label: "Formula & Safety" },
    { id: "Personal Trichology Routine", label: "Trichology Advisory" },
    { id: "VIP Boutique Wholesale", label: "Boutique Wholesale" },
    { id: "Batch Authentication", label: "Batch Verification" },
  ];

  const handleCategorySelect = (catId: string) => {
    setActiveCategory(catId);
    setSubject(catId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const formattedMessage = `[Preferred Channel: ${preferredChannel.toUpperCase()}]\n[Category: ${activeCategory}]\n\n${message.trim()}`;

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          contact: contact.trim(),
          subject: subject.trim() || activeCategory,
          message: formattedMessage,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to transmit message.");
      }

      const generatedCode = `S4-VIP-${Math.floor(100000 + Math.random() * 900000)}`;
      setInquiryCode(generatedCode);
      setSubmitted(true);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const faqs = [
    {
      q: "Is S4 HEL safe for sensitive eyes and contact lens wearers?",
      a: "Yes, unequivocally. Unlike commercial eyelash enhancers that rely on synthetic prostaglandin analogs (bimatoprost/isopropyl cloprostenate) which cause dark circles, hyperpigmentation, and orbital fat loss, S4 HEL is formulated with pure Swiss biomimetic peptides (Myristoyl Pentapeptide-17) buffered to a physiological tear-neutral pH of 7.0.",
    },
    {
      q: "How long does one 3ml bottle last and what is the optimal application routine?",
      a: "Each 3ml bottle contains approximately 60 to 75 daily doses. Apply one micro-drop along the clean upper lash line once nightly before sleep. Noticeable follicular reinforcement begins in 14 days, with maximum density and length reached between days 45 and 60.",
    },
    {
      q: "Can I use S4 HEL if I currently have lash extensions or lash lifts?",
      a: "Absolutely. S4 HEL is 100% oil-free and water-buffered, meaning it will not break down cyanoacrylate eyelash extension adhesives. In fact, professional trichologists recommend it to prevent natural lash shedding caused by heavy lash extensions.",
    },
    {
      q: "What are your international delivery times and shipping guarantee?",
      a: "Orders placed via our concierge or checkout are processed same-day. International air express takes 2 to 4 business days with end-to-end discreet tracking and cold-seal packaging. Every order is backed by our 30-day cellular satisfaction guarantee.",
    },
    {
      q: "How do I verify the authenticity of my S4 HEL bottle?",
      a: "Each genuine S4 HEL presentation box features a serialized holographic micro-seal and engraved batch lot number. You can verify your batch code directly through our concierge team on WhatsApp or via the form above.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F8FA] text-[#1A1A1E] flex flex-col font-sans selection:bg-[#B27B66]/20 selection:text-[#1A1A1E] relative overflow-hidden">
      {/* Ambient Lighting Orbs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[550px] bg-gradient-to-b from-[#B27B66]/10 via-[#F0EBE7]/25 to-transparent rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute top-[800px] -left-40 w-[600px] h-[600px] bg-gradient-to-r from-blue-500/5 to-transparent rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[1400px] -right-40 w-[650px] h-[650px] bg-gradient-to-l from-[#B27B66]/8 to-transparent rounded-full blur-[140px] pointer-events-none" />

      <Header />

      <main className="flex-1 pt-32 sm:pt-40 pb-24 px-4 sm:px-8 max-w-7xl mx-auto w-full relative z-10">
        {/* ========================================================================= */}
        {/* 1. HERO SECTION & FAST ACCESS TILES */}
        {/* ========================================================================= */}
        <div className="text-center space-y-5 max-w-3xl mx-auto mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-black/5 text-[#1A1A1E] text-xs font-semibold tracking-[0.2em] uppercase shadow-sm backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-[#B27B66]" />
            <span>Private Client Concierge • Haute Trichology</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-light tracking-tight text-[#1A1A1E] font-serif leading-[1.15]">
            Private Advisory & <br className="hidden sm:inline" />
            <span className="italic font-normal bg-gradient-to-r from-[#1A1A1E] via-[#5B473E] to-[#B27B66] bg-clip-text text-transparent">
              Bespoke Concierge
            </span>
          </h1>

          <p className="text-sm sm:text-base text-[#555562] leading-relaxed font-light max-w-2xl mx-auto">
            Direct access to our Swiss-trained cellular specialists. Whether requesting customized
            eyelash regimen guidance, priority order tracking, or wholesale allocations, our
            concierge is at your service.
          </p>
        </div>

        {/* 3 Quick-Connect Ceramic Tiles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-16 sm:mb-20">
          {/* Tile 1: WhatsApp VIP */}
          <a
            href="https://wa.me/93798701962?text=Hello%20S4%20Beauty%20Concierge,%20I%20would%20like%20to%20inquire%20about%20S4%20HEL%20Eyelash%20Serum."
            target="_blank"
            rel="noopener noreferrer"
            className="clay-glass-card p-6 sm:p-7 flex flex-col justify-between group cursor-pointer transition-all hover:-translate-y-1"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 shadow-sm group-hover:scale-105 transition-transform">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Online Now</span>
                </div>
              </div>
              <h3 className="text-lg font-medium text-[#1A1A1E] mb-1 group-hover:text-[#B27B66] transition-colors">
                Instant WhatsApp VIP
              </h3>
              <p className="text-xs text-[#666675] leading-relaxed">
                Connect directly with our beauty advisors for fast replies, regimen tips, and phone orders.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-black/5 flex items-center justify-between text-xs font-semibold text-[#1A1A1E]">
              <span>+93 79 870 1962</span>
              <ExternalLink className="w-4 h-4 text-[#8E8E9F] group-hover:text-[#B27B66] transition-colors" />
            </div>
          </a>

          {/* Tile 2: Formulation & Medical Email */}
          <div className="clay-glass-card p-6 sm:p-7 flex flex-col justify-between group transition-all">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-[#B27B66]/10 border border-[#B27B66]/20 flex items-center justify-center text-[#B27B66] shadow-sm">
                  <Mail className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-semibold text-[#8E8E9F] uppercase tracking-wider">
                  Under 2h Avg
                </span>
              </div>
              <h3 className="text-lg font-medium text-[#1A1A1E] mb-1">
                Clinical Inquiries
              </h3>
              <p className="text-xs text-[#666675] leading-relaxed">
                Reach our laboratory chemists for allergy pre-clearance, ingredient dossiers, and press inquiries.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-black/5 flex items-center justify-between text-xs font-semibold text-[#1A1A1E]">
              <span>concierge@s4beauty.com</span>
              <ShieldCheck className="w-4 h-4 text-[#B27B66]" />
            </div>
          </div>

          {/* Tile 3: Global Dispatch Hubs */}
          <div className="clay-glass-card p-6 sm:p-7 flex flex-col justify-between group transition-all">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 shadow-sm">
                  <Globe className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                  Global Hubs
                </span>
              </div>
              <h3 className="text-lg font-medium text-[#1A1A1E] mb-1">
                Dispatch & Boutiques
              </h3>
              <p className="text-xs text-[#666675] leading-relaxed">
                Warehousing and express temperature-monitored distribution centers worldwide.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-black/5 flex items-center justify-between text-xs font-semibold text-[#1A1A1E]">
              <span>Zurich • Paris • Dubai • NY</span>
              <MapPin className="w-4 h-4 text-blue-600" />
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. MAIN 2-COLUMN CONCIERGE & FORM WORKSPACE */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 mb-24 items-start">
          {/* Left Column: Concierge Dossier & Guarantees (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Protocol Card */}
            <div className="clay-glass-card p-7 sm:p-8 space-y-6">
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-[#B27B66] uppercase tracking-[0.2em]">
                  Service Standards
                </div>
                <h2 className="text-2xl font-serif text-[#1A1A1E]">
                  The Concierge Commitment
                </h2>
                <p className="text-xs sm:text-sm text-[#555562] leading-relaxed font-light">
                  Every message is routed directly to our dedicated client liaison team. We uphold
                  strict standards of discretion and clinical precision.
                </p>
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-xl bg-white border border-black/5 flex items-center justify-center text-[#B27B66] shadow-sm shrink-0 mt-0.5">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-[#1A1A1E] uppercase tracking-wider">
                      Guaranteed Turnaround
                    </h4>
                    <p className="text-xs text-[#666675] mt-0.5">
                      Order modifications and shipping inquiries handled in under 2 business hours.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-xl bg-white border border-black/5 flex items-center justify-center text-emerald-600 shadow-sm shrink-0 mt-0.5">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-[#1A1A1E] uppercase tracking-wider">
                      Batch Authentication Guarantee
                    </h4>
                    <p className="text-xs text-[#666675] mt-0.5">
                      Verify any bottle against Swiss laboratory release certificates in real time.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-xl bg-white border border-black/5 flex items-center justify-center text-blue-600 shadow-sm shrink-0 mt-0.5">
                    <HeartHandshake className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-[#1A1A1E] uppercase tracking-wider">
                      Personal Trichology Guidance
                    </h4>
                    <p className="text-xs text-[#666675] mt-0.5">
                      Custom tailored advice for sensitive eyes, sparse brow recovery, or post-chemo care.
                    </p>
                  </div>
                </div>
              </div>

              {/* Atelier Clocks / Coordinates */}
              <div className="pt-6 border-t border-black/5">
                <div className="text-[11px] font-semibold text-[#8E8E9F] uppercase tracking-wider mb-3">
                  Atelier Hours & Hubs
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-white/80 border border-black/5 space-y-1">
                    <span className="block font-bold text-[#1A1A1E]">Official UK Headquarters</span>
                    <span className="text-[11px] text-[#444452] block font-medium">S4 HEL BEAUTY SERUMS LTD</span>
                    <span className="text-[10px] text-[#666675] block leading-tight">
                      2nd Floor College House, 17 King Edwards Rd, Ruislip, England, HA4 7AE
                    </span>
                    <span className="text-[10px] text-emerald-800 font-mono font-bold block pt-1">
                      Co. Reg: 17066118 • Founder: Sahel Salem
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/80 border border-black/5 space-y-1">
                    <span className="block font-bold text-[#1A1A1E]">Direct UK Concierge Line</span>
                    <span className="text-[11px] text-[#444452] block font-medium">Mon–Sat • 09:00–19:00 GMT</span>
                    <a href="tel:+447477218671" className="text-xs font-mono font-bold text-amber-800 hover:underline block pt-1">
                      +44 7477 218671
                    </a>
                    <a href="mailto:concierge@s4beauty.co.uk" className="text-[11px] text-zinc-600 hover:underline block">
                      concierge@s4beauty.co.uk
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct WhatsApp Callout Pill Card */}
            <div className="clay-glass-card p-6 bg-gradient-to-br from-emerald-500/10 via-white/80 to-white/90 border border-emerald-500/20 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-emerald-800">
                  Prefer Direct Live Chat?
                </div>
                <div className="text-[11px] text-[#555562]">
                  Chat on WhatsApp with an S4 beauty advisor right now.
                </div>
              </div>
              <a
                href="https://wa.me/93798701962?text=Hello%20S4%20Beauty%20Concierge,%20I%20have%20a%20question%20regarding%20the%20S4%20HEL%20Serum."
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium tracking-wide shadow-md transition-all flex items-center gap-1.5 shrink-0"
              >
                <span>WhatsApp</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Right Column: Haute Interactive Form Console (7 Cols) */}
          <div className="lg:col-span-7">
            <div className="clay-glass-card p-7 sm:p-10 relative">
              {submitted ? (
                /* Success State Screen */
                <div className="py-12 px-4 flex flex-col items-center text-center space-y-5 animate-in fade-in duration-500">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 shadow-md">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div className="space-y-2">
                    <div className="inline-block px-3 py-1 rounded-full bg-black/5 text-xs font-mono font-medium text-[#1A1A1E]">
                      REF: {inquiryCode}
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-serif text-[#1A1A1E]">
                      Inquiry Successfully Transmitted
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555562] max-w-md mx-auto leading-relaxed">
                      Thank you, <span className="font-semibold text-[#1A1A1E]">{name}</span>. Your
                      transmission has been logged into our concierge dispatch system. A senior
                      beauty advisor will contact you via your preferred channel{" "}
                      <span className="font-semibold uppercase text-[#1A1A1E]">
                        ({preferredChannel})
                      </span>{" "}
                      within 2 hours.
                    </p>
                  </div>

                  <div className="pt-4 flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={() => {
                        setSubmitted(false);
                        setName("");
                        setContact("");
                        setMessage("");
                      }}
                      className="clay-btn-light px-6 py-3 rounded-full text-xs font-medium uppercase tracking-wider"
                    >
                      Send Another Inquiry
                    </button>
                    <button
                      onClick={() => setIsOrderModalOpen(true)}
                      className="clay-btn-dark px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2"
                    >
                      <span>Acquire S4 HEL Reserve</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                /* Active Contact Form */
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <div className="text-[11px] font-semibold text-[#B27B66] uppercase tracking-[0.2em] mb-1">
                      Direct Transmission Console
                    </div>
                    <h2 className="text-2xl font-serif text-[#1A1A1E]">
                      Compose Your Inquiry
                    </h2>
                    <p className="text-xs text-[#666675] mt-1 font-light">
                      Please select the nature of your request to route directly to the responsible team.
                    </p>
                  </div>

                  {/* Category Pills Selector */}
                  <div className="space-y-2">
                    <label className="block text-[11px] uppercase tracking-wider text-[#1A1A1E] font-semibold">
                      Topic Classification
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleCategorySelect(cat.id)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                            activeCategory === cat.id
                              ? "bg-[#1A1A1E] text-white shadow-md scale-[1.02]"
                              : "bg-white/80 hover:bg-white text-[#555562] border border-black/5 shadow-sm"
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dual Grid: Name & Contact */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#1A1A1E] font-semibold mb-1.5">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Lady Vivienne Claire"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl bg-white/85 border border-black/10 text-[#1A1A1E] placeholder-[#9E9EA8] text-sm focus:outline-none focus:border-[#B27B66] focus:bg-white focus:ring-4 focus:ring-[#B27B66]/10 transition-all shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.03)]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#1A1A1E] font-semibold mb-1.5">
                        WhatsApp / Phone or Email *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="+93 79... or name@example.com"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl bg-white/85 border border-black/10 text-[#1A1A1E] placeholder-[#9E9EA8] text-sm focus:outline-none focus:border-[#B27B66] focus:bg-white focus:ring-4 focus:ring-[#B27B66]/10 transition-all shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.03)]"
                      />
                    </div>
                  </div>

                  {/* Preferred Response Channel Toggle */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] uppercase tracking-wider text-[#1A1A1E] font-semibold">
                      Preferred Communication Channel
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setPreferredChannel("whatsapp")}
                        className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-medium transition-all ${
                          preferredChannel === "whatsapp"
                            ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-800 shadow-sm"
                            : "bg-white/70 border-black/5 text-[#555562] hover:bg-white"
                        }`}
                      >
                        <MessageCircle className="w-4 h-4 text-emerald-600" />
                        <span>WhatsApp (Fastest)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPreferredChannel("email")}
                        className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-medium transition-all ${
                          preferredChannel === "email"
                            ? "bg-blue-500/10 border-blue-500/40 text-blue-800 shadow-sm"
                            : "bg-white/70 border-black/5 text-[#555562] hover:bg-white"
                        }`}
                      >
                        <Mail className="w-4 h-4 text-blue-600" />
                        <span>Formal Email</span>
                      </button>
                    </div>
                  </div>

                  {/* Subject */}
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#1A1A1E] font-semibold mb-1.5">
                      Subject Line
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Inquiring about peptide concentration and shipment to Dubai"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-white/85 border border-black/10 text-[#1A1A1E] placeholder-[#9E9EA8] text-sm focus:outline-none focus:border-[#B27B66] focus:bg-white focus:ring-4 focus:ring-[#B27B66]/10 transition-all shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.03)]"
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[11px] uppercase tracking-wider text-[#1A1A1E] font-semibold">
                        Detailed Inquiry *
                      </label>
                      <span className="text-[10px] text-[#8E8E9F]">
                        {message.length} characters
                      </span>
                    </div>
                    <textarea
                      rows={5}
                      required
                      placeholder="Please elaborate on your inquiry or instructions. For order tracking, kindly include your order ID."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-white/85 border border-black/10 text-[#1A1A1E] placeholder-[#9E9EA8] text-sm focus:outline-none focus:border-[#B27B66] focus:bg-white focus:ring-4 focus:ring-[#B27B66]/10 transition-all shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.03)] resize-none"
                    />
                  </div>

                  {errorMsg && (
                    <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-700 text-xs flex items-center gap-2">
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 rounded-full text-xs uppercase tracking-[0.2em] font-semibold clay-btn-dark flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-lg"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>Transmitting to Concierge Desk...</span>
                      </>
                    ) : (
                      <>
                        <span>Transmit Inquiry</span>
                        <Send className="w-3.5 h-3.5 text-white/90" />
                      </>
                    )}
                  </button>

                  <div className="text-center">
                    <p className="text-[11px] text-[#8E8E9F]">
                      Your private information is encrypted and never shared. We maintain strict Swiss medical confidentiality.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 3. IMMEDIATE ANSWERS & CLINICAL FAQ ACCORDION */}
        {/* ========================================================================= */}
        <div className="max-w-4xl mx-auto mb-24">
          <div className="text-center space-y-3 mb-10">
            <div className="text-[11px] font-semibold text-[#B27B66] uppercase tracking-[0.2em]">
              Instant Clinical Guidance
            </div>
            <h2 className="text-3xl font-serif text-[#1A1A1E]">
              Frequently Addressed Consultations
            </h2>
            <p className="text-xs sm:text-sm text-[#666675] font-light max-w-xl mx-auto">
              Clear, transparent answers verified by our cellular biologists and regulatory team.
            </p>
          </div>

          <div className="space-y-3.5">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="clay-glass-card rounded-2xl overflow-hidden transition-all duration-300 border border-black/5"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 group cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-medium text-[#1A1A1E] group-hover:text-[#B27B66] transition-colors">
                      {faq.q}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center shrink-0 text-[#1A1A1E] group-hover:bg-[#B27B66]/10 group-hover:text-[#B27B66] transition-colors">
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </div>
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-[#555562] leading-relaxed border-t border-black/5 animate-in fade-in duration-300">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 4. FAST-TRACK ACQUISITION BANNER */}
        {/* ========================================================================= */}
        <div className="clay-glass-card p-8 sm:p-12 relative overflow-hidden text-center max-w-5xl mx-auto bg-gradient-to-br from-white via-white/95 to-[#F3ECE8]/60">
          <div className="max-w-2xl mx-auto space-y-4 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B27B66]/10 text-[#B27B66] text-[11px] font-semibold uppercase tracking-wider">
              <Award className="w-3.5 h-3.5" />
              <span>Available For Worldwide Immediate Dispatch</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif text-[#1A1A1E]">
              Ready to Begin Your Cellular Lash Renaissance?
            </h2>
            <p className="text-xs sm:text-sm text-[#666675] font-light leading-relaxed">
              Order directly from our master batch reserve with complimentary tracked shipping and our 30-day ocular satisfaction guarantee.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => setIsOrderModalOpen(true)}
                className="w-full sm:w-auto px-8 py-4 rounded-full clay-btn-dark text-xs uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-xl hover:scale-105 transition-transform"
              >
                <span>Acquire S4 HEL Reserve ($48)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="https://wa.me/93798701962?text=Hello%20S4%20Beauty%20Concierge,%20I%20would%20like%20to%20order%20the%20S4%20HEL%20Serum."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-8 py-4 rounded-full clay-btn-light text-xs uppercase tracking-[0.2em] font-medium flex items-center justify-center gap-2 cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>Order via WhatsApp Phone</span>
              </a>
            </div>
          </div>
        </div>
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
