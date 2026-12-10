"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

interface TrackingStage {
  id: string;
  title: string;
  description: string;
  timestamp: string | null;
  status: "completed" | "current" | "pending";
}

interface TrackingResult {
  orderId: string;
  orderRef: string;
  status: "pending" | "confirmed" | "dispatched" | "delivered" | "cancelled";
  customerName: string;
  destinationCity: string;
  product: string;
  quantity: number;
  totalPrice: string;
  carrier: string;
  trackingId: string | null;
  courierExternalUrl: string | null;
  createdAt: string;
  dispatchedAt: string | null;
  batchNumber: string;
  stages: TrackingStage[];
}

function TrackingContent() {
  const searchParams = useSearchParams();
  const initialQuery =
    searchParams.get("consignment") ||
    searchParams.get("tracking") ||
    searchParams.get("id") ||
    searchParams.get("q") ||
    searchParams.get("ref") ||
    "";

  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackingResult | null>(null);

  const fetchTracking = async (searchTarget: string) => {
    if (!searchTarget.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/track?q=${encodeURIComponent(searchTarget.trim())}`);
      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "No consignment found matching this ID.");
      }

      setResult(data.trackingData);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error querying consignment";
      setError(msg);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      fetchTracking(initialQuery);
    }
  }, [initialQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      fetchTracking(query.trim());
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-32 pb-24">
      {/* Header Banner */}
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/[0.04] border border-black/[0.06] text-xs font-semibold tracking-wider uppercase text-neutral-600">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          UK Royal Mail & Courier Live Portal
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-neutral-950 tracking-tight">
          Track Your S4 HEL Consignment
        </h1>
        <p className="text-sm text-neutral-500 leading-relaxed">
          Enter your Royal Mail Tracking Number, S4 Order Reference, or registered phone number for real-time dispatch and delivery telemetry.
        </p>
      </div>

      {/* Search Input Box */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 border border-black/[0.06] shadow-xl shadow-black/[0.02] mb-10">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-400">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. RM789234112GB, S4-UK-382910, or +447..."
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm font-medium text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-950 focus:bg-white transition-all font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="px-8 py-3.5 rounded-2xl bg-neutral-950 hover:bg-neutral-800 disabled:opacity-50 text-white font-semibold text-sm transition-all shadow-md flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                <span>Locating...</span>
              </>
            ) : (
              <>
                <span>Track Order</span>
                <span>→</span>
              </>
            )}
          </button>
        </form>

        {/* Quick sample tips */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-neutral-400">
          <span>Search formats supported:</span>
          <button
            type="button"
            onClick={() => {
              setQuery("RM789234112GB");
              fetchTracking("RM789234112GB");
            }}
            className="text-neutral-700 hover:underline font-mono bg-neutral-100 px-2 py-0.5 rounded-md"
          >
            Royal Mail Barcode
          </button>
          <span>•</span>
          <span className="text-neutral-600 font-mono">Order Reference (S4-UK-...)</span>
          <span>•</span>
          <span className="text-neutral-600 font-mono">Mobile Contact</span>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-5 mb-10 text-center space-y-2">
          <div className="text-amber-800 font-bold text-sm">Consignment Lookup Notice</div>
          <p className="text-xs text-amber-700 leading-relaxed max-w-lg mx-auto">{error}</p>
          <div className="pt-2">
            <a
              href="https://wa.me/447477218671?text=Hi%20S4%20Beauty%20London%2C%20I%20need%20help%20tracking%20my%20order"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:underline"
            >
              💬 Contact London Concierge via WhatsApp for instant check
            </a>
          </div>
        </div>
      )}

      {/* Tracking Card Result */}
      {result && (
        <div className="space-y-6 animate-fadeIn">
          {/* Main Status Header Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-black/[0.06] shadow-xl shadow-black/[0.02] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-100">
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-neutral-100 text-neutral-800">
                    {result.orderRef}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                      result.status === "delivered"
                        ? "bg-emerald-100 text-emerald-800"
                        : result.status === "dispatched"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    ● {result.status}
                  </span>
                </div>
                <h2 className="text-xl font-serif font-bold text-neutral-950">
                  {result.status === "delivered"
                    ? "Successfully Delivered"
                    : result.status === "dispatched"
                    ? "En Route with UK Courier"
                    : "Preparing in London Atelier"}
                </h2>
              </div>

              {result.trackingId && (
                <div className="text-left sm:text-right">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-0.5">
                    Carrier Tracking ID
                  </span>
                  <span className="text-base font-mono font-bold text-neutral-900 block">
                    {result.trackingId}
                  </span>
                  <span className="text-xs text-neutral-500 font-medium">
                    {result.carrier}
                  </span>
                </div>
              )}
            </div>

            {/* Quick Metadata Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-neutral-50/80 border border-neutral-100 text-xs">
              <div>
                <span className="text-neutral-400 block text-[10px] uppercase font-bold">
                  Recipient
                </span>
                <span className="font-semibold text-neutral-900 truncate block">
                  {result.customerName}
                </span>
              </div>
              <div>
                <span className="text-neutral-400 block text-[10px] uppercase font-bold">
                  Destination
                </span>
                <span className="font-semibold text-neutral-900 truncate block">
                  {result.destinationCity}
                </span>
              </div>
              <div>
                <span className="text-neutral-400 block text-[10px] uppercase font-bold">
                  Bottles
                </span>
                <span className="font-semibold text-neutral-900">
                  {result.quantity}x Bottles ({result.batchNumber})
                </span>
              </div>
              <div>
                <span className="text-neutral-400 block text-[10px] uppercase font-bold">
                  Dispatch Date
                </span>
                <span className="font-semibold text-neutral-900">
                  {result.dispatchedAt
                    ? new Date(result.dispatchedAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "Pending Lab Release"}
                </span>
              </div>
            </div>

            {/* Visual Milestones Timeline */}
            <div className="pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-6">
                Consignment Milestones
              </h3>

              <div className="space-y-6 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-neutral-200">
                {result.stages.map((stage) => {
                  const isDone = stage.status === "completed";
                  const isCur = stage.status === "current";

                  return (
                    <div key={stage.id} className="relative flex items-start gap-4 pl-1">
                      {/* Circle Indicator */}
                      <div
                        className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold transition-all ${
                          isDone
                            ? "bg-emerald-600 text-white shadow-xs"
                            : isCur
                            ? "bg-blue-600 text-white ring-4 ring-blue-100 animate-pulse"
                            : "bg-neutral-200 text-neutral-500"
                        }`}
                      >
                        {isDone ? "✓" : isCur ? "●" : "○"}
                      </div>

                      {/* Content */}
                      <div className="flex-1 bg-white p-4 rounded-2xl border border-neutral-100 shadow-xs">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                          <h4
                            className={`text-sm font-bold ${
                              isDone || isCur ? "text-neutral-950" : "text-neutral-400"
                            }`}
                          >
                            {stage.title}
                          </h4>
                          {stage.timestamp && (
                            <span className="text-[11px] text-neutral-400 font-mono">
                              {new Date(stage.timestamp).toLocaleString("en-GB", {
                                day: "2-digit",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-neutral-500 leading-relaxed">
                          {stage.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Courier External Link Button */}
            {result.courierExternalUrl && (
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-neutral-100">
                <div className="text-xs text-neutral-500">
                  Tracking live via official courier network:{" "}
                  <strong className="text-neutral-800">{result.carrier}</strong>
                </div>
                <a
                  href={result.courierExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-2.5 rounded-xl bg-neutral-900 hover:bg-black text-white text-xs font-semibold transition-colors flex items-center gap-2"
                >
                  <span>Open {result.carrier} Portal</span>
                  <span>↗</span>
                </a>
              </div>
            )}
          </div>

          {/* Help & Concierge Box */}
          <div className="bg-neutral-50 rounded-2xl p-6 border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-neutral-900">
                Need Priority Courier Assistance?
              </h4>
              <p className="text-xs text-neutral-500 mt-0.5">
                Our London Concierge is available Monday–Saturday to assist with safe-place instructions or delivery rescheduling.
              </p>
            </div>
            <a
              href="https://wa.me/447477218671?text=Hello%20S4%20Beauty%20London%2C%20I%20have%20an%20inquiry%20regarding%20my%20consignment"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors shrink-0 flex items-center gap-1.5"
            >
              <span>💬 WhatsApp Concierge (+44 7477 218671)</span>
            </a>
          </div>
        </div>
      )}

      {/* Footer Navigation Back to Store */}
      <div className="mt-12 text-center">
        <Link
          href="/"
          className="text-xs font-semibold text-neutral-500 hover:text-neutral-950 transition-colors"
        >
          ← Return to S4 London Atelier Storefront
        </Link>
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <div className="min-h-screen bg-[#F8F8FA] text-[#1D1D1F] flex flex-col font-sans">
      <Header />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="min-h-[50vh] flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin" />
            </div>
          }
        >
          <TrackingContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
