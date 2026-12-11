"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
  Dna,
  Leaf,
  Droplets,
  Heart,
  ArrowUp,
  Award,
} from "lucide-react";

export default function Footer() {
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="relative bg-[#F4F4F7] text-zinc-900 overflow-hidden border-t border-black/[0.06]">
      {/* Subtle Ambient Radial Light Aura */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[250px] bg-gradient-to-b from-white via-transparent to-transparent blur-[80px] pointer-events-none" />

      {/* 4 CLAYMORPHIC & GLASSMORPHIC PILLAR BADGES */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-16 pb-10 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Card 1 */}
          <div className="clay-glass-card p-6 sm:p-7 flex items-start gap-4 group">
            <div className="w-12 h-12 rounded-2xl clay-pill flex items-center justify-center text-zinc-800 shrink-0 group-hover:bg-[#111827] group-hover:text-white transition-all duration-300">
              <Dna className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs uppercase tracking-[0.16em] font-bold text-zinc-900 group-hover:text-[#B27B66] transition-colors">
                Swiss Peptide Tech
              </h4>
              <p className="text-[11px] text-zinc-500 leading-relaxed font-sans">
                Myristoyl Pentapeptide-17 &amp; Biotin keratin synthesis
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="clay-glass-card p-6 sm:p-7 flex items-start gap-4 group">
            <div className="w-12 h-12 rounded-2xl clay-pill flex items-center justify-center text-emerald-700 shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs uppercase tracking-[0.16em] font-bold text-zinc-900 group-hover:text-emerald-700 transition-colors">
                100% Hormone-Free
              </h4>
              <p className="text-[11px] text-zinc-500 leading-relaxed font-sans">
                Zero prostaglandins, zero eyelid darkening, zero eye fat loss
              </p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="clay-glass-card p-6 sm:p-7 flex items-start gap-4 group">
            <div className="w-12 h-12 rounded-2xl clay-pill flex items-center justify-center text-zinc-800 shrink-0 group-hover:bg-[#111827] group-hover:text-white transition-all duration-300">
              <Leaf className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs uppercase tracking-[0.16em] font-bold text-zinc-900 group-hover:text-[#B27B66] transition-colors">
                Botanical Adaptogens
              </h4>
              <p className="text-[11px] text-zinc-500 leading-relaxed font-sans">
                Panax Ginseng Root &amp; Low-Molecular Hyaluronate
              </p>
            </div>
          </div>

          {/* Card 4 */}
          <div className="clay-glass-card p-6 sm:p-7 flex items-start gap-4 group">
            <div className="w-12 h-12 rounded-2xl clay-pill flex items-center justify-center text-zinc-800 shrink-0 group-hover:bg-[#111827] group-hover:text-white transition-all duration-300">
              <Droplets className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs uppercase tracking-[0.16em] font-bold text-zinc-900 group-hover:text-[#B27B66] transition-colors">
                Micro-Precision Tip
              </h4>
              <p className="text-[11px] text-zinc-500 leading-relaxed font-sans">
                Targeted lash root nutrient delivery without eye spillage
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN FOOTER CLAY-GLASS CONTAINER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 pb-16 relative z-10">
        <div className="clay-glass-card p-8 sm:p-12 relative overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 relative z-10">
            {/* BRAND MAISON COLUMN */}
            <div className="md:col-span-5 space-y-6">
              <Link href="/" className="inline-block group">
                <div className="relative h-12 w-40">
                  <Image
                    src="/logo.png"
                    alt="S4 Beauty Maison"
                    fill
                    sizes="180px"
                    className="object-contain object-left transition-opacity group-hover:opacity-90"
                  />
                </div>
              </Link>

              <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed max-w-sm font-sans">
                S4 Beauty embodies the union of high-potency Swiss peptide trichology and rare botanical alchemy. Engineered to cultivate authentic natural lash density, elongation, and structural resilience without hormonal interference.
              </p>

              {/* Status Badge */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full clay-pill text-[11px] font-medium text-zinc-700 tracking-wider uppercase">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Sterile Lab Reserve • 2026</span>
                </div>
                <span className="text-[11px] text-zinc-500 font-serif">
                  3ml / 0.10 fl. oz.
                </span>
              </div>
            </div>

            {/* NAVIGATION LINKS */}
            <div className="md:col-span-2 space-y-4">
              <h5 className="text-[11px] font-bold tracking-[0.22em] uppercase text-zinc-900">
                Experience
              </h5>
              <ul className="space-y-3 text-xs sm:text-sm">
                <li>
                  <Link
                    href="/"
                    className="text-zinc-500 hover:text-zinc-900 transition-colors inline-flex items-center gap-1.5 group"
                  >
                    <span>Home (3D Experience)</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/product"
                    className="text-zinc-500 hover:text-zinc-900 transition-colors inline-flex items-center gap-1.5 group"
                  >
                    <span>Product &amp; Regimens</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/formula"
                    className="text-zinc-500 hover:text-zinc-900 transition-colors inline-flex items-center gap-1.5 group"
                  >
                    <span>Formula &amp; Science</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    className="text-zinc-500 hover:text-zinc-900 transition-colors inline-flex items-center gap-1.5 group"
                  >
                    <span>About Us</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/cart"
                    className="text-zinc-500 hover:text-zinc-900 transition-colors inline-flex items-center gap-1.5 group"
                  >
                    <span>Shopping Bag</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="text-zinc-500 hover:text-zinc-900 transition-colors inline-flex items-center gap-1.5 group"
                  >
                    <span>Contact Concierge</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/track"
                    className="text-zinc-700 hover:text-zinc-950 font-semibold transition-colors inline-flex items-center gap-1.5 group"
                  >
                    <span>Track Order (UK Couriers)</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-950 transition-colors" />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin"
                    className="text-zinc-400 hover:text-zinc-700 transition-colors inline-flex items-center gap-1 text-[11px]"
                  >
                    <span>Management Portal</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* CLINICAL STANDARDS */}
            <div className="md:col-span-2 space-y-4">
              <h5 className="text-[11px] font-bold tracking-[0.22em] uppercase text-zinc-900">
                Standards
              </h5>
              <ul className="space-y-2.5 text-xs text-zinc-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Ophthalmologist Tested</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>100% Prostaglandin-Free</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Extension-Safe Formula</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Zero Animal Testing</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Sterile Micro-Bottled</span>
                </li>
              </ul>
            </div>

            {/* VIP NEWSLETTER CAPSULE */}
            <div className="md:col-span-3 space-y-4">
              <h5 className="text-[11px] font-bold tracking-[0.22em] uppercase text-zinc-900">
                The S4 Reserve
              </h5>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Receive priority batch allocations, trichology research whitepapers, and private clientele privileges.
              </p>

              {subscribed ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Welcome to the S4 Private Reserve.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="space-y-2">
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="client@maison.com"
                      className="w-full px-5 py-3 text-base sm:text-xs rounded-full bg-white border border-zinc-200 text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-900 transition-all pr-24 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.04)]"
                    />
                    <button
                      type="submit"
                      className="absolute right-1.5 top-1.5 bottom-1.5 px-5 rounded-full clay-btn-dark font-semibold text-[10px] tracking-widest uppercase"
                    >
                      Join
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* TRUST BANNER & BACK TO TOP BUTTON */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 py-4 px-6 rounded-2xl clay-pill text-xs text-zinc-600">
          <div className="flex flex-wrap items-center gap-6 text-[11px] font-mono uppercase tracking-wider text-zinc-700">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Swiss Peptide Formulation
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Leaping Bunny Certified
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> 30-Day Guarantee
            </span>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white hover:bg-zinc-100 border border-zinc-200/80 text-[10px] font-mono uppercase tracking-widest text-zinc-800 transition-all shadow-sm active:scale-95 ml-auto"
          >
            <span>Top</span>
            <ArrowUp className="w-3 h-3 text-zinc-600" />
          </button>
        </div>

        {/* OFFICIAL UK COMPANIES HOUSE REGISTRATION CARD */}
        <div className="mt-8 p-5 rounded-2xl bg-white/80 border border-zinc-200/80 text-[11px] text-zinc-600 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-extrabold text-zinc-900 uppercase tracking-wider text-xs">
                S4 HEL BEAUTY SERUMS LTD
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono font-bold text-[10px]">
                Co. Reg #17066118
              </span>
              <span className="text-zinc-400 font-mono text-[10px]">
                (Incorporated in England &amp; Wales)
              </span>
            </div>
            <p className="text-zinc-500 leading-relaxed">
              <span className="font-semibold text-zinc-700">Registered Office:</span> 2nd Floor College House, 17 King Edwards Road, Ruislip, England, HA4 7AE • <span className="font-semibold text-zinc-700">Founder &amp; Director:</span> Sahel Salem
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0 text-[10px] text-zinc-500 font-mono">
            <span>SIC: 47910 (Mail Order &amp; Internet Retail)</span>
            <span>•</span>
            <a href="tel:+447477218671" className="text-zinc-800 font-bold hover:underline">+44 7477 218671</a>
          </div>
        </div>

        {/* BOTTOM LEGAL & COPYRIGHT BAR */}
        <div className="mt-6 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex flex-wrap items-center gap-2">
            <span>© 2026 S4 HEL BEAUTY SERUMS LTD.</span>
            <span>•</span>
            <span>Founder: Sahel Salem</span>
            <span>•</span>
            <span>All Rights Reserved.</span>
          </div>

          <div className="flex items-center gap-6 text-[11px] text-zinc-500">
            <Link href="/contact" className="hover:text-zinc-900 transition-colors">
              Privacy Protocol
            </Link>
            <Link href="/contact" className="hover:text-zinc-900 transition-colors">
              Terms of Acquisition
            </Link>
            <Link href="/contact" className="hover:text-zinc-900 transition-colors">
              Direct Concierge
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
