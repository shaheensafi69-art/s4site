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
  ShieldCheck,
  CheckCircle2,
  Droplets,
  Dna,
  Leaf,
  Check,
} from "lucide-react";

export default function SerumScrollCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Storage for loaded HTMLImageElements & in-flight requests
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const loadingStatusRef = useRef<boolean[]>([]);
  const currentFrameRef = useRef<number>(0);
  const targetFrameRef = useRef<number>(0);

  // 4D Dynamic Motion Physics Refs (Panning, Zoom & Lerp)
  const currentXRef = useRef<number>(0);
  const targetXRef = useRef<number>(0);
  const currentYRef = useRef<number>(0);
  const targetYRef = useRef<number>(0);
  const currentScaleRef = useRef<number>(1);
  const targetScaleRef = useRef<number>(1);

  // Mouse Parallax Ref for zero-rerender smooth 60fps tracking
  const mousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Preloading & UI state
  const [loadedCount, setLoadedCount] = useState<number>(0);
  const [isPreloaderDismissed, setIsPreloaderDismissed] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState<boolean>(false);

  // Mouse tracking for subtle 4D spatial parallax
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 2; // -1 to 1
      const y = (e.clientY / innerHeight - 0.5) * 2;
      mousePosRef.current = { x, y };
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Helper to find closest available loaded frame (guarantees ZERO flicker / blank canvas)
  const getBestAvailableImage = useCallback((targetIndex: number): HTMLImageElement | null => {
    const images = imagesRef.current;
    if (images[targetIndex]) return images[targetIndex];

    for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
      const prev = targetIndex - offset;
      if (prev >= 0 && images[prev]) return images[prev];

      const next = targetIndex + offset;
      if (next < TOTAL_FRAMES && images[next]) return images[next];
    }
    return null;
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

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    },
    [getBestAvailableImage]
  );

  // Resize canvas to match display size * devicePixelRatio
  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 2);
    const rect = canvas.getBoundingClientRect();

    const w = rect.width > 0 ? rect.width : window.innerWidth;
    const h = rect.height > 0 ? rect.height : window.innerHeight;

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    renderFrame(
      currentFrameRef.current,
      currentXRef.current,
      currentYRef.current,
      currentScaleRef.current
    );
  }, [renderFrame]);

  // Load a single frame given its 0-based index
  const loadSingleFrame = useCallback(
    (index: number): Promise<HTMLImageElement | null> => {
      return new Promise((resolve) => {
        if (imagesRef.current[index]) {
          resolve(imagesRef.current[index]);
          return;
        }
        if (loadingStatusRef.current[index]) {
          resolve(null);
          return;
        }
        loadingStatusRef.current[index] = true;

        const img = new window.Image();
        const frameNum = String(index + 1).padStart(4, "0");
        img.src = `${FRAME_CONFIG.framePrefix}${frameNum}${FRAME_CONFIG.frameExtension}`;

        img.onload = () => {
          imagesRef.current[index] = img;
          setLoadedCount((prev) => prev + 1);

          if (index === 0) {
            currentFrameRef.current = 0;
            renderFrame(0, 0, 0, 1);
          }
          resolve(img);
        };

        img.onerror = () => {
          loadingStatusRef.current[index] = false;
          resolve(null);
        };
      });
    },
    [renderFrame]
  );

  // Priority Queue Preloader across all frames
  useEffect(() => {
    imagesRef.current = new Array(TOTAL_FRAMES).fill(null);
    loadingStatusRef.current = new Array(TOTAL_FRAMES).fill(false);

    let isCancelled = false;

    async function preloadAssets() {
      // 1. Immediate Phase: Load Frame 1
      await loadSingleFrame(0);

      // 2. Early Burst: First 30 frames
      const initialBurst: Promise<HTMLImageElement | null>[] = [];
      for (let i = 1; i < Math.min(30, TOTAL_FRAMES); i++) {
        initialBurst.push(loadSingleFrame(i));
      }
      await Promise.all(initialBurst);

      setTimeout(() => {
        if (!isCancelled) setIsPreloaderDismissed(true);
      }, 300);

      // 3. Keyframe anchors: every 10th frame
      const keyframeIndices: number[] = [];
      for (let i = 0; i < TOTAL_FRAMES; i += 10) {
        if (i >= 30) keyframeIndices.push(i);
      }
      if (!keyframeIndices.includes(TOTAL_FRAMES - 1)) {
        keyframeIndices.push(TOTAL_FRAMES - 1);
      }

      // 4. Remaining frames
      const remainingIndices: number[] = [];
      for (let i = 0; i < TOTAL_FRAMES; i++) {
        if (i % 10 !== 0 && i >= 30 && i !== TOTAL_FRAMES - 1) {
          remainingIndices.push(i);
        }
      }

      const allQueue = [...keyframeIndices, ...remainingIndices];
      const CONCURRENCY = 8;
      let currentIndex = 0;

      const worker = async () => {
        while (currentIndex < allQueue.length && !isCancelled) {
          const idx = allQueue[currentIndex++];
          if (idx !== undefined) {
            await loadSingleFrame(idx);
          }
        }
      };

      const workers: Promise<void>[] = [];
      for (let w = 0; w < CONCURRENCY; w++) {
        workers.push(worker());
      }
      await Promise.all(workers);
    }

    preloadAssets();

    return () => {
      isCancelled = true;
    };
  }, [loadSingleFrame]);

  // Safety timer to dismiss preloader
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPreloaderDismissed(true);
    }, 1200);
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
    const isMobile = w < 768 * (window.devicePixelRatio || 1);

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

  // Lerp Animation Loop
  useEffect(() => {
    let animId: number;

    const smoothStep = () => {
      const currentFrame = currentFrameRef.current;
      const targetFrame = targetFrameRef.current;

      if (Math.abs(targetFrame - currentFrame) > 0.02) {
        currentFrameRef.current = currentFrame + (targetFrame - currentFrame) * 0.24;
      }

      const lerpFactor = 0.10;
      currentXRef.current += (targetXRef.current - currentXRef.current) * lerpFactor;
      currentYRef.current += (targetYRef.current - currentYRef.current) * lerpFactor;
      currentScaleRef.current += (targetScaleRef.current - currentScaleRef.current) * lerpFactor;

      renderFrame(
        Math.round(currentFrameRef.current),
        currentXRef.current,
        currentYRef.current,
        currentScaleRef.current
      );

      animId = requestAnimationFrame(smoothStep);
    };

    animId = requestAnimationFrame(smoothStep);
    return () => cancelAnimationFrame(animId);
  }, [renderFrame]);

  // GSAP ScrollTrigger
  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const container = containerRef.current;
    if (!container) return;

    handleResize();

    const st = ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.5,
      onUpdate: (self) => {
        const progress = self.progress;
        setScrollProgress(progress);

        const targetFrame = Math.min(
          Math.floor(progress * (TOTAL_FRAMES - 1)),
          TOTAL_FRAMES - 1
        );
        targetFrameRef.current = targetFrame;
        updateTargetTrajectory(progress);
      },
    });

    return () => {
      st.kill();
    };
  }, [handleResize, updateTargetTrajectory]);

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

  const percentLoaded = Math.min(100, Math.round((loadedCount / TOTAL_FRAMES) * 100));

  return (
    <div
      ref={containerRef}
      className="relative w-full bg-[#F8F8FA] text-zinc-900 selection:bg-zinc-200 h-[800vh] sm:h-[950vh] lg:h-[1100vh]"
    >
      {/* Sleek Minimal Light Preloader */}
      {!isPreloaderDismissed && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F8F8FA] transition-opacity duration-700 ease-out">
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
                  style={{ width: `${Math.max(5, percentLoaded)}%` }}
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
