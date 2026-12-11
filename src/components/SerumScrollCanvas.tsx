"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TOTAL_FRAMES, FRAME_CONFIG } from "@/config/frames";
import OrderModal from "@/components/OrderModal";
import {
  Sparkles,
  ArrowRight,
  ChevronDown,
  CheckCircle2,
} from "lucide-react";

// Memory cap: Maximum decoded frames in RAM at any time
// On mobile 25-30 frames is ~15-20MB RAM vs 1.5GB+ when uncapped
const MAX_CACHED_FRAMES = 32;

export default function SerumScrollCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Sliding window frame cache: index -> HTMLImageElement
  const frameCache = useRef<Map<number, HTMLImageElement>>(new Map());
  const inFlightRequests = useRef<Set<number>>(new Set());

  const currentFrameRef = useRef<number>(0);
  const targetFrameRef = useRef<number>(0);

  // 4D Dynamic Motion Physics Refs (Panning, Zoom & Lerp)
  const currentXRef = useRef<number>(0);
  const targetXRef = useRef<number>(0);
  const currentYRef = useRef<number>(0);
  const targetYRef = useRef<number>(0);
  const currentScaleRef = useRef<number>(1);
  const targetScaleRef = useRef<number>(1);

  // Animation Loop State
  const isAnimatingRef = useRef<boolean>(false);

  // UI state
  const [loadedCount, setLoadedCount] = useState<number>(0);
  const [isPreloaderDismissed, setIsPreloaderDismissed] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState<boolean>(false);

  // Helper to find closest available loaded frame (guarantees ZERO flicker / blank canvas)
  const getBestAvailableImage = useCallback((targetIndex: number): HTMLImageElement | null => {
    const cache = frameCache.current;
    if (cache.has(targetIndex)) return cache.get(targetIndex)!;

    // Search outwards for nearest cached frame
    for (let offset = 1; offset < 35; offset++) {
      const prev = targetIndex - offset;
      if (prev >= 0 && cache.has(prev)) return cache.get(prev)!;

      const next = targetIndex + offset;
      if (next < TOTAL_FRAMES && cache.has(next)) return cache.get(next)!;
    }
    // Fallback to permanent anchor Frame 0
    return cache.get(0) || null;
  }, []);

  // Center & draw frame with FULL-BLEED COVER SIZING, HiDPI support and cinematic panning
  const renderFrame = useCallback(
    (index: number, posX: number, posY: number, dynamicScale: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;

      const img = getBestAvailableImage(index);
      if (!img) {
        ctx.fillStyle = "#424446";
        ctx.fillRect(0, 0, width, height);
        return;
      }

      // TRUE OBJECT-FIT COVER SIZING
      const wRatio = width / img.naturalWidth;
      const hRatio = height / img.naturalHeight;
      const coverBase = Math.max(wRatio, hRatio);

      const finalScale = coverBase * (1.04 * dynamicScale);
      const drawW = img.naturalWidth * finalScale;
      const drawH = img.naturalHeight * finalScale;

      // Center + dynamic 4D camera pan offset
      const drawX = (width - drawW) / 2 + posX;
      const drawY = (height - drawH) / 2 + posY;

      const isMobile = width < 768;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = isMobile ? "medium" : "high";
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    },
    [getBestAvailableImage]
  );

  // Load a single frame by index with memory eviction
  const loadSingleFrame = useCallback(
    (index: number): Promise<HTMLImageElement | null> => {
      if (frameCache.current.has(index)) {
        return Promise.resolve(frameCache.current.get(index)!);
      }
      if (inFlightRequests.current.has(index)) {
        return Promise.resolve(null);
      }

      inFlightRequests.current.add(index);
      return new Promise((resolve) => {
        const img = new window.Image();
        const frameNum = String(index + 1).padStart(4, "0");
        img.src = `${FRAME_CONFIG.framePrefix}${frameNum}${FRAME_CONFIG.frameExtension}`;

        img.onload = () => {
          inFlightRequests.current.delete(index);
          frameCache.current.set(index, img);

          // Evict furthest non-zero frame if cache size exceeds limit
          if (frameCache.current.size > MAX_CACHED_FRAMES) {
            let furthestKey: number | null = null;
            let maxDist = -1;
            const currentF = Math.round(currentFrameRef.current);

            for (const key of frameCache.current.keys()) {
              if (key === 0) continue; // Keep initial anchor frame pinned
              const dist = Math.abs(key - currentF);
              if (dist > maxDist) {
                maxDist = dist;
                furthestKey = key;
              }
            }

            if (furthestKey !== null && maxDist > 12) {
              const oldImg = frameCache.current.get(furthestKey);
              if (oldImg) {
                oldImg.src = ""; // Force GC on GPU texture
              }
              frameCache.current.delete(furthestKey);
            }
          }

          setLoadedCount((prev) => prev + 1);

          if (index === 0) {
            currentFrameRef.current = 0;
            renderFrame(0, 0, 0, 1);
          } else if (Math.abs(index - Math.round(currentFrameRef.current)) <= 1) {
            // Immediate redraw if this is the active frame
            renderFrame(
              Math.round(currentFrameRef.current),
              currentXRef.current,
              currentYRef.current,
              currentScaleRef.current
            );
          }
          resolve(img);
        };

        img.onerror = () => {
          inFlightRequests.current.delete(index);
          resolve(null);
        };
      });
    },
    [renderFrame]
  );

  // Sliding window loader around the current active frame
  const requestFramesAround = useCallback(
    (centerIndex: number) => {
      const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
      const windowRadius = isMobile ? 3 : 5;
      const step = isMobile ? 2 : 1;

      for (let offset = -windowRadius; offset <= windowRadius; offset++) {
        const idx = centerIndex + offset * step;
        if (idx >= 0 && idx < TOTAL_FRAMES) {
          if (!frameCache.current.has(idx) && !inFlightRequests.current.has(idx)) {
            loadSingleFrame(idx);
          }
        }
      }
    },
    [loadSingleFrame]
  );

  // Resize canvas: 1.0 DPR on mobile (4x speed boost), max 1.5 on desktop
  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isMobile = window.innerWidth < 768;
    const dpr = isMobile ? 1.0 : Math.min(window.devicePixelRatio || 1, 1.5);
    const rect = canvas.getBoundingClientRect();

    const w = rect.width > 0 ? rect.width : window.innerWidth;
    const h = rect.height > 0 ? rect.height : window.innerHeight;

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    renderFrame(
      Math.round(currentFrameRef.current),
      currentXRef.current,
      currentYRef.current,
      currentScaleRef.current
    );
  }, [renderFrame]);

  // Initial asset initialization: Instant Frame 0 + Sparse Anchors
  useEffect(() => {
    let isCancelled = false;

    async function initAssets() {
      // 1. Load initial frame immediately
      await loadSingleFrame(0);
      if (isCancelled) return;

      // Dismiss preloader immediately once Frame 0 is rendered
      setIsPreloaderDismissed(true);

      // 2. Preload immediate next few frames
      for (let i = 1; i <= 6; i++) {
        if (isCancelled) return;
        await loadSingleFrame(i);
      }

      // 3. Load sparse keyframe anchors (every 25th frame)
      // so rapid scrolling always has a crisp reference frame available
      const anchors: number[] = [];
      for (let k = 25; k < TOTAL_FRAMES; k += 25) {
        anchors.push(k);
      }

      for (const idx of anchors) {
        if (isCancelled) return;
        loadSingleFrame(idx);
      }
    }

    initAssets();

    return () => {
      isCancelled = true;
    };
  }, [loadSingleFrame]);

  // Safety timer to dismiss preloader
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPreloaderDismissed(true);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  // Resize listener
  useEffect(() => {
    handleResize();
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, [handleResize]);

  // Calculate Target 4D Camera Trajectory
  const updateTargetTrajectory = useCallback((progress: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const w = canvas.width;
    const h = canvas.height;
    const isMobile = w < 768;

    if (isMobile) {
      if (progress <= 0.20) {
        targetXRef.current = 0;
        targetYRef.current = h * 0.04;
        targetScaleRef.current = 1.0;
      } else if (progress <= 0.40) {
        const p = (progress - 0.20) / 0.20;
        targetXRef.current = 0;
        targetYRef.current = h * 0.04 - p * (h * 0.14);
        targetScaleRef.current = 1.02;
      } else if (progress <= 0.60) {
        const p = (progress - 0.40) / 0.20;
        targetXRef.current = 0;
        targetYRef.current = -h * 0.08 + p * (h * 0.04);
        targetScaleRef.current = 1.04 + p * 0.06;
      } else if (progress <= 0.78) {
        targetXRef.current = 0;
        targetYRef.current = 0;
        targetScaleRef.current = 1.06;
      } else {
        targetXRef.current = 0;
        targetYRef.current = -h * 0.12;
        targetScaleRef.current = 1.02;
      }
    } else {
      if (progress <= 0.18) {
        const p = progress / 0.18;
        targetXRef.current = 0;
        targetYRef.current = Math.sin(p * Math.PI) * (h * 0.015);
        targetScaleRef.current = 1.0;
      } else if (progress <= 0.24) {
        const p = (progress - 0.18) / 0.06;
        const ease = p * p * (3 - 2 * p);
        targetXRef.current = ease * (w * 0.15);
        targetYRef.current = -ease * (h * 0.02);
        targetScaleRef.current = 1.0 + ease * 0.03;
      } else if (progress <= 0.38) {
        const p = (progress - 0.24) / 0.14;
        targetXRef.current = w * 0.15 + Math.sin(p * Math.PI * 2) * (w * 0.006);
        targetYRef.current = -h * 0.02;
        targetScaleRef.current = 1.03;
      } else if (progress <= 0.44) {
        const p = (progress - 0.38) / 0.06;
        const ease = p * p * (3 - 2 * p);
        targetXRef.current = w * 0.15 - ease * (w * 0.30);
        targetYRef.current = -h * 0.02 + Math.sin(p * Math.PI) * (h * 0.03);
        targetScaleRef.current = 1.03 + ease * 0.07;
      } else if (progress <= 0.58) {
        const p = (progress - 0.44) / 0.14;
        targetXRef.current = -w * 0.15 + Math.sin(p * Math.PI * 2) * (w * 0.005);
        targetYRef.current = 0;
        targetScaleRef.current = 1.10;
      } else if (progress <= 0.64) {
        const p = (progress - 0.58) / 0.06;
        const ease = p * p * (3 - 2 * p);
        targetXRef.current = -w * 0.15 * (1 - ease) + ease * (w * 0.08);
        targetYRef.current = ease * (h * 0.02);
        targetScaleRef.current = 1.10 - ease * 0.03;
      } else if (progress <= 0.76) {
        targetXRef.current = w * 0.08;
        targetYRef.current = h * 0.02;
        targetScaleRef.current = 1.07;
      } else if (progress <= 0.82) {
        const p = (progress - 0.76) / 0.06;
        const ease = p * p * (3 - 2 * p);
        targetXRef.current = w * 0.08 * (1 - ease);
        targetYRef.current = h * 0.02 - ease * (h * 0.08);
        targetScaleRef.current = 1.07 - ease * 0.05;
      } else {
        const p = (progress - 0.82) / 0.18;
        targetXRef.current = Math.sin(p * Math.PI * 2) * (w * 0.005);
        targetYRef.current = -h * 0.08 + Math.cos(p * Math.PI * 2) * (h * 0.008);
        targetScaleRef.current = 1.02;
      }
    }
  }, []);

  // Zero-Lag Idle Animation Loop: Runs during motion, sleeps when settled (0% CPU/GPU at rest)
  const startAnimationLoop = useCallback(() => {
    if (isAnimatingRef.current) return;
    isAnimatingRef.current = true;

    const tick = () => {
      const currentFrame = currentFrameRef.current;
      const targetFrame = targetFrameRef.current;

      const frameDiff = targetFrame - currentFrame;
      if (Math.abs(frameDiff) > 0.04) {
        currentFrameRef.current = currentFrame + frameDiff * 0.28;
      } else {
        currentFrameRef.current = targetFrame;
      }

      const lerpFactor = 0.14;
      const dx = targetXRef.current - currentXRef.current;
      const dy = targetYRef.current - currentYRef.current;
      const ds = targetScaleRef.current - currentScaleRef.current;

      currentXRef.current += dx * lerpFactor;
      currentYRef.current += dy * lerpFactor;
      currentScaleRef.current += ds * lerpFactor;

      renderFrame(
        Math.round(currentFrameRef.current),
        currentXRef.current,
        currentYRef.current,
        currentScaleRef.current
      );

      const isSettled =
        Math.abs(targetFrame - currentFrameRef.current) < 0.05 &&
        Math.abs(dx) < 0.3 &&
        Math.abs(dy) < 0.3 &&
        Math.abs(ds) < 0.001;

      if (!isSettled) {
        requestAnimationFrame(tick);
      } else {
        // Snap to exact target and sleep cleanly
        currentFrameRef.current = targetFrame;
        currentXRef.current = targetXRef.current;
        currentYRef.current = targetYRef.current;
        currentScaleRef.current = targetScaleRef.current;
        renderFrame(
          targetFrame,
          targetXRef.current,
          targetYRef.current,
          targetScaleRef.current
        );
        isAnimatingRef.current = false;
      }
    };

    requestAnimationFrame(tick);
  }, [renderFrame]);

  // GSAP ScrollTrigger with rAF-throttled React state update
  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const container = containerRef.current;
    if (!container) return;

    handleResize();

    let rafProgressId: number | null = null;
    let latestProgress = 0;

    const st = ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.3,
      onUpdate: (self) => {
        const progress = self.progress;
        latestProgress = progress;

        // Throttles React re-renders to at most once per animation frame
        if (rafProgressId === null) {
          rafProgressId = requestAnimationFrame(() => {
            setScrollProgress(latestProgress);
            rafProgressId = null;
          });
        }

        const targetFrame = Math.min(
          Math.floor(progress * (TOTAL_FRAMES - 1)),
          TOTAL_FRAMES - 1
        );
        targetFrameRef.current = targetFrame;
        updateTargetTrajectory(progress);
        requestFramesAround(targetFrame);
        startAnimationLoop();
      },
    });

    return () => {
      if (rafProgressId !== null) cancelAnimationFrame(rafProgressId);
      st.kill();
    };
  }, [handleResize, updateTargetTrajectory, requestFramesAround, startAnimationLoop]);

  // Opacity curves for 5 Stages
  const getPhaseOpacity = (
    progress: number,
    start: number,
    peakIn: number,
    peakOut: number,
    end: number
  ) => {
    if (progress < start || progress > end) return 0;
    if (progress < peakIn) return (progress - start) / (peakIn - start);
    if (progress <= peakOut) return 1;
    return 1 - (progress - peakOut) / (end - peakOut);
  };

  const opacity1 = getPhaseOpacity(scrollProgress, 0.0, 0.02, 0.16, 0.20);
  const opacity2 = getPhaseOpacity(scrollProgress, 0.22, 0.26, 0.36, 0.40);
  const opacity3 = getPhaseOpacity(scrollProgress, 0.42, 0.46, 0.56, 0.60);
  const opacity4 = getPhaseOpacity(scrollProgress, 0.62, 0.66, 0.74, 0.78);
  const opacity5 = getPhaseOpacity(scrollProgress, 0.80, 0.84, 0.92, 0.95);

  const percentLoaded = Math.min(100, Math.round((loadedCount / 10) * 100));

  return (
    <div
      ref={containerRef}
      className="relative w-full bg-[#F8F8FA] text-zinc-900 selection:bg-zinc-200 h-[500vh] sm:h-[750vh] lg:h-[950vh]"
    >
      {/* Sleek Minimal Light Preloader */}
      {!isPreloaderDismissed && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F8F8FA] transition-opacity duration-500 ease-out">
          <div className="absolute w-80 h-80 rounded-full bg-zinc-200/50 blur-[90px] pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center gap-6 px-6 text-center max-w-sm">
            <div className="relative w-36 h-12 flex items-center justify-center">
              <Image
                src="/logo.png"
                alt="S4 Beauty Haute Botanical Lab"
                fill
                sizes="150px"
                priority
                className="object-contain"
              />
            </div>

            <div className="space-y-2 w-full">
              <div className="flex items-center justify-between text-[11px] font-sans tracking-[0.2em] uppercase text-zinc-500">
                <span className="text-zinc-800 font-medium flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#B27B66] animate-spin" />
                  Loading 3D Experience
                </span>
                <span className="font-mono text-zinc-800 font-semibold">{percentLoaded}%</span>
              </div>

              <div className="w-full h-[2px] bg-zinc-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-zinc-900 transition-all duration-300 ease-out"
                  style={{ width: `${Math.max(10, percentLoaded)}%` }}
                />
              </div>

              <p className="text-[10px] text-zinc-400 tracking-[0.16em] uppercase pt-1">
                Swiss Peptide Trichology • 3ml Reserve
              </p>
            </div>
          </div>
        </div>
      )}

      {/* STICKY FULL-SCREEN 4D STAGE VIEWPORT */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center bg-[#F8F8FA] p-0 sm:p-3 lg:p-5">
        {/* Architectural 3D Stage Capsule with subtle shadow and rounded framing */}
        <div className="relative w-full h-full sm:rounded-3xl lg:rounded-[36px] overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.09)] sm:border sm:border-black/[0.04] bg-[#424446]">
          {/* Layer 1: Synchronized Scroll Canvas */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full object-cover block cursor-grab active:cursor-grabbing z-0"
            style={{
              touchAction: "pan-y",
              willChange: "transform",
            }}
          />

          {/* LAYER 3: EDITORIAL LIGHT CLEARMORPHIC OVERLAYS */}

          {/* PHASE 1: 0% – 20% (The Unveiling - Left-Aligned Editorial) */}
          <div
            style={{
              opacity: opacity1,
              transform: `translateY(${(1 - opacity1) * 20}px)`,
              pointerEvents: opacity1 > 0.3 ? "auto" : "none",
            }}
            className="absolute inset-x-6 sm:inset-x-12 lg:inset-x-20 top-24 sm:top-36 z-20 flex flex-col items-start transition-transform duration-300 ease-out max-w-7xl mx-auto"
          >
            <div className="max-w-xl p-6 sm:p-8 rounded-3xl clay-glass-card text-left space-y-3 sm:space-y-4">
              <span className="clay-pill text-[10px] sm:text-xs font-mono tracking-[0.25em] uppercase text-[#B27B66] font-bold flex items-center gap-2">
                <span>—</span> S4 BEAUTY PRESENTS • 3 ML RESERVE
              </span>

              <h1 className="text-3xl sm:text-5xl md:text-6xl font-light tracking-tight text-zinc-900 font-serif leading-[1.08]">
                S4 HEL Eyelash Serum
              </h1>

              <p className="text-xs sm:text-base text-zinc-600 font-sans tracking-wide leading-relaxed max-w-lg">
                Natural Approach For Longer &amp; Thicker Eyelashes. Engineered with Swiss trichology for profound follicular density and cellular rejuvenation.
              </p>

              <div className="pt-2 sm:pt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsOrderModalOpen(true)}
                  className="clay-btn-dark inline-flex items-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full text-xs uppercase tracking-[0.2em] font-semibold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>Acquire Serum</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <Link
                  href="/formula"
                  className="clay-btn-light inline-flex items-center px-6 sm:px-7 py-3.5 sm:py-4 rounded-full text-xs uppercase tracking-[0.16em] font-medium text-zinc-800 transition-all shadow-sm active:scale-[0.98]"
                >
                  Clinical Formula
                </Link>
              </div>
            </div>
          </div>

          {/* PHASE 2: 23% – 42% (Clinical Botanical Potency) */}
          <div
            style={{
              opacity: opacity2,
              transform: `translateY(${(1 - opacity2) * 20}px)`,
              pointerEvents: opacity2 > 0.3 ? "auto" : "none",
            }}
            className="absolute inset-x-6 sm:inset-x-12 lg:inset-x-20 top-24 sm:top-36 z-20 flex flex-col items-start transition-transform duration-300 ease-out max-w-7xl mx-auto"
          >
            <div className="max-w-xl p-6 sm:p-8 rounded-3xl clay-glass-card text-left space-y-3 sm:space-y-4">
              <span className="clay-pill text-[10px] sm:text-xs font-mono tracking-[0.25em] uppercase text-[#B27B66] font-bold flex items-center gap-2">
                <span>—</span> HAUTE BOTANICAL LAB
              </span>

              <h2 className="text-3xl sm:text-5xl md:text-6xl font-light tracking-tight text-zinc-900 font-serif leading-[1.08]">
                Clinical Botanical Potency
              </h2>

              <p className="text-xs sm:text-base text-zinc-600 font-sans tracking-wide leading-relaxed max-w-lg">
                Formulated with Myristoyl Pentapeptide-17, Biotin &amp; Panax Ginseng. Awakens dormant follicles, reinforcing root anchor points for sustained density.
              </p>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 text-left">
                <div className="p-3.5 rounded-2xl clay-pill shadow-sm">
                  <span className="text-[10px] font-mono text-[#B27B66] font-bold uppercase block">Peptide-17</span>
                  <p className="text-[11px] text-zinc-600 leading-snug pt-1">
                    Stimulates lash keratin synthesis at dermal root.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl clay-pill shadow-sm">
                  <span className="text-[10px] font-mono text-[#B27B66] font-bold uppercase block">Pure Biotin</span>
                  <p className="text-[11px] text-zinc-600 leading-snug pt-1">
                    Reinforces lash shaft elasticity and prevents breakage.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl clay-pill shadow-sm">
                  <span className="text-[10px] font-mono text-[#B27B66] font-bold uppercase block">Panax Ginseng</span>
                  <p className="text-[11px] text-zinc-600 leading-snug pt-1">
                    Stimulates follicle micro-circulation along lash line.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* PHASE 3: 47% – 66% (Micro-Precision Applicator) */}
          <div
            style={{
              opacity: opacity3,
              transform: `translateY(${(1 - opacity3) * 20}px)`,
              pointerEvents: opacity3 > 0.3 ? "auto" : "none",
            }}
            className="absolute inset-x-6 sm:inset-x-12 lg:inset-x-20 top-24 sm:top-36 z-20 flex flex-col items-end transition-transform duration-300 ease-out max-w-7xl mx-auto"
          >
            <div className="max-w-xl p-6 sm:p-8 rounded-3xl clay-glass-card text-right space-y-3 sm:space-y-4">
              <span className="clay-pill text-[10px] sm:text-xs font-mono tracking-[0.25em] uppercase text-[#B27B66] font-bold inline-flex items-center justify-end gap-2">
                <span>—</span> PRECISION ENGINEERING
              </span>

              <h2 className="text-3xl sm:text-5xl md:text-6xl font-light tracking-tight text-zinc-900 font-serif leading-[1.08]">
                Micro-Precision Applicator
              </h2>

              <p className="text-xs sm:text-base text-zinc-600 font-sans tracking-wide leading-relaxed max-w-lg ml-auto">
                Ultra-fine micro brush designed for targeted root delivery. Delivers micro-dosed botanical nutrition directly along the lash line with zero waste.
              </p>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 text-left">
                <div className="p-3.5 rounded-2xl clay-pill shadow-sm">
                  <span className="text-[10px] font-mono text-[#B27B66] font-bold uppercase block">0.1mm Tip</span>
                  <p className="text-[11px] text-zinc-600 leading-snug pt-1">
                    Micro bristles for pinpoint root delivery.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl clay-pill shadow-sm">
                  <span className="text-[10px] font-mono text-[#B27B66] font-bold uppercase block">Zero Waste</span>
                  <p className="text-[11px] text-zinc-600 leading-snug pt-1">
                    Capillary reservoir prevents overflow into eye.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl clay-pill shadow-sm">
                  <span className="text-[10px] font-mono text-[#B27B66] font-bold uppercase block">Hypoallergenic</span>
                  <p className="text-[11px] text-zinc-600 leading-snug pt-1">
                    Safe for sensitive eyes &amp; contact lenses.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* PHASE 4: 62% – 78% (One Drop. Visible Transformation) */}
          <div
            style={{
              opacity: opacity4,
              transform: `translateY(${(1 - opacity4) * 20}px)`,
              pointerEvents: opacity4 > 0.3 ? "auto" : "none",
            }}
            className="absolute inset-x-6 sm:inset-x-12 lg:inset-x-20 top-20 sm:top-32 z-20 flex flex-col items-start transition-transform duration-300 ease-out max-w-7xl mx-auto"
          >
            <div className="max-w-xl p-6 sm:p-8 rounded-3xl clay-glass-card space-y-3 sm:space-y-4 text-left">
              <span className="clay-pill text-[10px] sm:text-xs font-mono tracking-[0.25em] uppercase text-[#B27B66] font-bold inline-flex items-center gap-2">
                <span>—</span> CLINICAL TRANSFORMATION
              </span>

              <h2 className="text-3xl sm:text-5xl md:text-6xl font-light tracking-tight text-zinc-900 font-serif leading-[1.08]">
                One Drop. Visible Transformation.
              </h2>

              <p className="text-xs sm:text-sm text-zinc-600 font-sans tracking-wide leading-relaxed max-w-lg">
                Vegan • Cruelty-Free • 3ml / 0.1 fl.oz reserve. Clinical enhancement observed across 4 to 6 weeks of nightly application:
              </p>

              <div className="pt-2 grid grid-cols-3 gap-2.5 sm:gap-3 text-center">
                <div className="p-3.5 sm:p-4 rounded-2xl clay-pill shadow-sm">
                  <span className="text-xl sm:text-3xl font-serif text-zinc-900 font-semibold block">+84%</span>
                  <span className="text-[9px] sm:text-[10px] text-zinc-500 uppercase tracking-wider block pt-1">
                    Length Density
                  </span>
                </div>
                <div className="p-3.5 sm:p-4 rounded-2xl clay-pill shadow-sm">
                  <span className="text-xl sm:text-3xl font-serif text-zinc-900 font-semibold block">+92%</span>
                  <span className="text-[9px] sm:text-[10px] text-zinc-500 uppercase tracking-wider block pt-1">
                    Root Retention
                  </span>
                </div>
                <div className="p-3.5 sm:p-4 rounded-2xl clay-pill shadow-sm">
                  <span className="text-xl sm:text-3xl font-serif text-emerald-600 font-semibold block">0%</span>
                  <span className="text-[9px] sm:text-[10px] text-zinc-500 uppercase tracking-wider block pt-1">
                    Discoloration
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* PHASE 5: 80% – 95% (The Grand Haute Finale) */}
          <div
            style={{
              opacity: opacity5,
              transform: `translateY(${(1 - opacity5) * 20}px)`,
              pointerEvents: opacity5 > 0.3 ? "auto" : "none",
            }}
            className="absolute inset-x-4 sm:inset-x-8 bottom-6 sm:bottom-12 z-20 flex flex-col items-center justify-center text-center transition-transform duration-300 ease-out max-w-3xl mx-auto"
          >
            <div className="p-6 sm:p-8 rounded-3xl clay-glass-card space-y-4 w-full text-center">
              <span className="clay-pill text-[10px] sm:text-xs font-mono tracking-[0.25em] uppercase text-[#B27B66] font-bold inline-block">
                THE 2026 MAISON RESERVE • 3ML
              </span>

              <h2 className="text-3xl sm:text-5xl md:text-6xl font-light tracking-tight text-zinc-900 font-serif leading-[1.08]">
                Elevate Your Gaze.
              </h2>

              <p className="text-xs sm:text-sm text-zinc-600 font-sans tracking-wide leading-relaxed max-w-xl mx-auto">
                A solitary nightly ritual for permanent lash fullness. Bottled in Switzerland, delivered worldwide in luxury presentation.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full">
                <button
                  type="button"
                  onClick={() => setIsOrderModalOpen(true)}
                  className="clay-btn-dark w-full sm:w-auto inline-flex items-center justify-center gap-2 px-9 py-4 rounded-full text-xs uppercase tracking-[0.22em] font-semibold text-white shadow-xl transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]"
                >
                  <span>Acquire 3ml Reserve</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <Link
                  href="/formula"
                  className="clay-btn-light w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-full text-xs uppercase tracking-[0.18em] font-medium text-zinc-800 shadow-sm transition-all active:scale-[0.98]"
                >
                  Explore Formula
                </Link>
              </div>

              <div className="pt-1 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-[10px] sm:text-xs text-zinc-500 font-medium">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> 30-Day Guarantee
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Free Express Delivery
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Concierge Support
                </span>
              </div>
            </div>
          </div>

          {/* Minimalist Editorial "SCROLL ↓" Indicator */}
          <div
            style={{ opacity: Math.max(0, 1 - scrollProgress * 15) }}
            className="absolute bottom-8 left-6 sm:left-12 z-20 flex items-center gap-3 text-zinc-500 pointer-events-none transition-opacity duration-300"
          >
            <span className="text-[10px] sm:text-[11px] font-mono tracking-[0.3em] uppercase text-[#B27B66] font-bold">
              SCROLL
            </span>
            <div className="w-8 h-[1px] bg-zinc-400" />
            <ChevronDown className="w-3.5 h-3.5 text-zinc-600 animate-bounce" />
          </div>
        </div>
      </div>

      {/* Global Order Modal Triggered from CTA */}
      <OrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
      />
    </div>
  );
}
