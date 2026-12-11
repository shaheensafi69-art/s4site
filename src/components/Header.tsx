"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import OrderModal from "@/components/OrderModal";
import { useCart } from "@/context/CartContext";
import { Menu, X, Sparkles, ArrowRight, ShoppingBag } from "lucide-react";

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const pathname = usePathname();
  const { totalPacksCount } = useCart();

  useEffect(() => {
    let lastScrolled = false;
    const handleScroll = () => {
      const isPast = window.scrollY > 30;
      if (isPast !== lastScrolled) {
        lastScrolled = isPast;
        setIsScrolled(isPast);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Product", href: "/product" },
    { label: "Formula", href: "/formula" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Track", href: "/track" },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[60] transition-all duration-500 ease-out ${
          isScrolled
            ? "py-2.5 px-3 sm:py-3 sm:px-8"
            : "py-3.5 px-3 sm:py-5 sm:px-8"
        }`}
      >
        <div
          className={`mx-auto max-w-7xl rounded-full transition-all duration-500 ${
            isScrolled
              ? "glass-clay-header px-4 sm:px-7 py-2 sm:py-2.5 shadow-[0_16px_40px_-8px_rgba(0,0,0,0.07)]"
              : "glass-clay-header px-4 sm:px-7 py-2.5 sm:py-3.5 shadow-[0_8px_30px_-6px_rgba(0,0,0,0.04)]"
          }`}
        >
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-2 group transition-transform duration-300 hover:scale-[1.02] shrink-0"
            >
              <div className="relative h-8 w-24 sm:h-10 sm:w-32 flex items-center shrink-0">
                <Image
                  src="/logo.png"
                  alt="S4 Beauty Logo"
                  fill
                  sizes="130px"
                  priority
                  className="object-contain object-left transition-opacity duration-300 group-hover:opacity-90"
                />
              </div>
            </Link>

            {/* Desktop Navigation with Tactile Clay-Glass Links */}
            <nav className="hidden md:flex items-center gap-1 lg:gap-2">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative px-4 py-2 rounded-full text-xs lg:text-[13px] tracking-[0.14em] uppercase transition-all duration-300 ${
                      isActive
                        ? "clay-btn-light font-semibold text-zinc-950 scale-[1.02]"
                        : "text-zinc-600 hover:text-zinc-950 hover:bg-white/60 font-medium"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Action CTA & Cart Trigger */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Subtle Batch Reserve Pill */}
              <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-full clay-pill text-[10px] font-mono tracking-wider text-zinc-600 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Batch #04 • London Hub</span>
              </div>

              {/* Shopping Bag Icon with Live Badge */}
              <Link
                href="/cart"
                className="relative p-2.5 rounded-full bg-white/80 hover:bg-white border border-black/[0.08] shadow-xs text-neutral-800 transition-all active:scale-95 flex items-center justify-center"
                aria-label="View Shopping Bag"
              >
                <ShoppingBag className="w-4 h-4 text-neutral-800" />
                {totalPacksCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-neutral-950 text-white text-[10px] font-bold flex items-center justify-center shadow-xs animate-scale-in">
                    {totalPacksCount}
                  </span>
                )}
              </Link>

              {/* Instant Acquire Button */}
              <Link
                href="/product"
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold clay-btn-dark group"
              >
                <span>Acquire</span>
                <Sparkles className="w-3.5 h-3.5 text-zinc-300 group-hover:rotate-12 transition-transform duration-300" />
              </Link>

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-full clay-pill text-zinc-700 hover:text-black transition-colors"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? (
                  <X className="w-4 h-4 text-zinc-900" />
                ) : (
                  <Menu className="w-4 h-4 text-zinc-900" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Ultra-Luxury Mobile Drawer Menu with Light Clearmorphism */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-white/95 backdrop-blur-3xl flex flex-col justify-between pt-24 pb-8 px-6 transition-all duration-500 overflow-y-auto border-b border-black/[0.06]">
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-200/80">
              <div className="text-[10px] tracking-[0.25em] text-zinc-800 uppercase font-semibold flex items-center gap-2">
                <Sparkles className="w-3 h-3 text-zinc-500" />
                <span>Maison S4 London</span>
              </div>
              <span className="text-[10px] text-zinc-400 tracking-wider">3ml Reserve</span>
            </div>

            <nav className="flex flex-col space-y-2">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`text-base font-serif tracking-wide py-3 px-4 rounded-2xl flex items-center justify-between transition-all ${
                      isActive
                        ? "text-zinc-950 bg-black/[0.05] border border-black/[0.08] shadow-sm font-medium"
                        : "text-zinc-600 hover:text-zinc-950 hover:bg-black/[0.02]"
                    }`}
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-4 h-4 text-zinc-400" />
                  </Link>
                );
              })}

              <Link
                href="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-serif tracking-wide py-3 px-4 rounded-2xl flex items-center justify-between bg-neutral-100/70 text-neutral-900 font-semibold"
              >
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4" />
                  <span>Shopping Bag</span>
                </div>
                <span className="text-xs bg-neutral-900 text-white px-2 py-0.5 rounded-full font-mono">
                  {totalPacksCount}
                </span>
              </Link>
            </nav>
          </div>

          <div className="space-y-3 pt-6 border-t border-zinc-200/80">
            <Link
              href="/product"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold bg-[#111827] text-white shadow-md active:scale-95"
            >
              <span>Explore S4 HEL (3ml)</span>
              <Sparkles className="w-4 h-4 text-zinc-300" />
            </Link>
            <p className="text-center text-[10px] text-zinc-400 uppercase tracking-widest">
              Natural Approach • Botanical Potency • London 2026
            </p>
          </div>
        </div>
      )}

      {/* Global Order Modal */}
      <OrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
      />
    </>
  );
}
