"use client";

import {
  ArrowRight,
  CheckCircle2,
  Flame,
  LogIn,
  Sparkles,
  Target,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BADGE_LABEL } from "@/components/belajar/belajar-progress";
import { ComicTrophyArt } from "@/components/belajar/comic-illustrations";
import { Button } from "@/components/ui/button";
import { BADGE_FOR_MODULE } from "@/lib/progress";

export interface CelebrationNextModule {
  no: number;
  nama: string;
  ready: boolean;
}

interface ModuleCelebrationProps {
  open: boolean;
  onClose: () => void;
  moduleNo: number;
  moduleName?: string;
  quizScore: number;
  quizTotal: number;
  authenticated: boolean;
  completedCount: number;
  totalModules: number;
  scenarioId: string | null;
  nextModule?: CelebrationNextModule | null;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  color: string;
  rotation: number;
  spin: number;
  wobble: number;
  wobbleSpeed: number;
  shape: "rect" | "circle";
}

const CONFETTI_COLORS = [
  "#ffd426",
  "#ef4423",
  "#22c55e",
  "#1f64eb",
  "#f05a1a",
  "#ffffff",
];

function computeXp(score: number, total: number) {
  const base = 100;
  if (total <= 0) return { base, bonus: 0, totalXp: base };
  const ratio = score / total;
  const bonus = ratio >= 1 ? 50 : ratio >= 0.8 ? 25 : 0;
  return { base, bonus, totalXp: base + bonus };
}

/**
 * Lightweight HTML5 Canvas physics confetti burst. Skips cleanly under
 * reduced motion or JSDOM test environments.
 */
function ConfettiCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!active || reduced) return;
    if (
      typeof navigator !== "undefined" &&
      /jsdom/i.test(navigator.userAgent)
    ) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.scale(dpr, dpr);

    const pieces: ConfettiPiece[] = [];
    const origins = [
      { x: width * 0.18, y: height * 0.55, angleBase: -Math.PI / 3 },
      { x: width * 0.5, y: height * 0.36, angleBase: -Math.PI / 2 },
      { x: width * 0.82, y: height * 0.55, angleBase: (-2 * Math.PI) / 3 },
    ];

    for (let i = 0; i < 96; i += 1) {
      const origin = origins[i % origins.length];
      const spread = (Math.random() - 0.5) * 1.15;
      const speed = 7 + Math.random() * 11;
      const angle = origin.angleBase + spread;
      pieces.push({
        x: origin.x + (Math.random() - 0.5) * 32,
        y: origin.y + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: 7 + Math.random() * 6,
        aspect: 0.45 + Math.random() * 0.65,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.24,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.08 + Math.random() * 0.08,
        shape: i % 5 === 0 ? "circle" : "rect",
      });
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 3600;

    const frame = (now: number) => {
      if (!ctx) return;
      const elapsed = now - start;
      ctx.clearRect(0, 0, width, height);
      const fade =
        elapsed > duration - 700 ? Math.max(0, (duration - elapsed) / 700) : 1;

      for (const p of pieces) {
        p.vy += 0.24;
        p.vx *= 0.99;
        p.wobble += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobble) * 0.9;
        p.y += p.vy;
        p.rotation += p.spin;

        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = "#181412";
        ctx.lineWidth = 1.4;
        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          const tilt = Math.cos(p.wobble);
          const h = Math.max(2.5, Math.abs(p.size * p.aspect * tilt));
          ctx.fillRect(-p.size / 2, -h / 2, p.size, h);
          ctx.strokeRect(-p.size / 2, -h / 2, p.size, h);
        }
        ctx.restore();
      }

      if (elapsed < duration) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [active, reduced]);

  if (!active || reduced) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50 size-full"
    />
  );
}

/**
 * Full Duolingo-style cartoon championship celebration overlay: inked physics
 * confetti, golden royal trophy art unlock, XP roll-up, streak / course
 * mastery meter, guest sign-in prompt, and arcade next-step buttons.
 */
export function ModuleCelebration({
  open,
  onClose,
  moduleNo,
  moduleName,
  quizScore,
  quizTotal,
  authenticated,
  completedCount,
  totalModules,
  scenarioId,
  nextModule,
}: ModuleCelebrationProps) {
  const reduced = useReducedMotion();
  const { totalXp, bonus } = computeXp(quizScore, quizTotal);
  const [displayXp, setDisplayXp] = useState(reduced ? totalXp : 0);

  const badgeId = BADGE_FOR_MODULE[moduleNo];
  const badgeLabel =
    (badgeId && BADGE_LABEL[badgeId]) || `Penjaga Modul ${moduleNo}`;
  const accuracyPct =
    quizTotal > 0 ? Math.round((quizScore / quizTotal) * 100) : 100;
  const safeTotal = Math.max(totalModules, 1);
  const effectiveCompleted = Math.max(completedCount, 1);
  const masteryPct = Math.min(
    100,
    Math.round((effectiveCompleted / safeTotal) * 100),
  );
  const simHref = scenarioId
    ? `/simulasi/${scenarioId}`
    : `/simulasi/pola-${moduleNo}`;
  const simLabel = scenarioId ? "Lanjut ke simulasi" : "Lanjut ke latihan pola";

  useEffect(() => {
    if (!open) return;
    if (reduced) {
      setDisplayXp(totalXp);
      return;
    }
    setDisplayXp(0);
    const start = performance.now();
    const duration = 900;
    let raf = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setDisplayXp(Math.round(totalXp * eased));
      if (progress < 1) {
        raf = window.requestAnimationFrame(tick);
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [open, totalXp, reduced]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="celebration-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#181412]/65 backdrop-blur-[4px]"
          />

          <ConfettiCanvas active={open} />

          <motion.div
            initial={
              reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 24 }
            }
            animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }}
            className="comic-card relative z-10 w-full max-w-lg overflow-hidden rounded-[26px] bg-[#fcf6e8]"
          >
            <div aria-hidden className="comic-checker-strip" />

            {/* Dark championship banner */}
            <div className="flex items-center justify-between border-[#181412] border-b-[2.5px] bg-[#181412] px-5 py-2.5">
              <span className="inline-flex items-center gap-1.5 font-black text-[#ffd426] text-xs uppercase tracking-[0.14em]">
                <Sparkles aria-hidden className="size-3.5" />
                Modul {String(moduleNo).padStart(2, "0")} Tuntas · Juara!
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup selebrasi"
                className="inline-flex size-8 items-center justify-center rounded-lg border-2 border-[#ffd426] bg-[#ffd426] text-[#181412] hover:bg-white"
              >
                <X className="size-4 stroke-[2.8]" />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              {/* Golden Trophy Art Medallion */}
              <div className="flex flex-col items-center text-center">
                <div className="relative flex size-32 items-center justify-center">
                  <div
                    aria-hidden
                    className="belajar-sunburst absolute -inset-2 rounded-full opacity-80"
                    style={{
                      background:
                        "conic-gradient(from 0deg, transparent 0deg, #ffd426 20deg, transparent 40deg, #f05a1a 68deg, transparent 90deg, #ffd426 125deg, transparent 155deg, #22c55e 195deg, transparent 235deg, #ffd426 280deg, transparent 320deg)",
                    }}
                  />
                  <motion.div
                    initial={
                      reduced
                        ? { scale: 1 }
                        : { scale: 0.35, rotate: -14, opacity: 0 }
                    }
                    animate={
                      reduced
                        ? { scale: 1 }
                        : { scale: 1, rotate: 0, opacity: 1 }
                    }
                    transition={{
                      type: "spring",
                      stiffness: 280,
                      damping: 15,
                      delay: 0.08,
                    }}
                    className="comic-card-sm relative flex size-28 items-center justify-center overflow-hidden rounded-[24px] bg-white p-1.5"
                  >
                    <span
                      aria-hidden
                      className="belajar-badge-shimmer pointer-events-none absolute inset-y-0 -left-1/2 z-10 w-1/2 bg-white/45"
                    />
                    <ComicTrophyArt
                      tier="gold"
                      className="size-24 drop-shadow-[0_3px_0_#181412]"
                    />
                  </motion.div>
                  <motion.span
                    initial={reduced ? { scale: 1 } : { scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 16,
                      delay: 0.28,
                    }}
                    aria-hidden
                    className="comic-num-tile absolute -right-1 -bottom-1 inline-flex size-9 items-center justify-center rounded-xl bg-[#22c55e] text-[#181412]"
                  >
                    <CheckCircle2 className="size-5 stroke-[2.8]" />
                  </motion.span>
                </div>

                <motion.span
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.14 }}
                  className="comic-sticker mt-4 inline-flex -rotate-1 rounded-xl bg-[#ffd426] px-3.5 py-1 font-black text-[#181412] text-xs uppercase tracking-wider"
                >
                  ★ Lencana Terbuka ★
                </motion.span>

                <motion.h2
                  id="celebration-title"
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.18 }}
                  className="mt-2 font-black text-[#181412] text-2xl tracking-tight sm:text-[26px]"
                >
                  {badgeLabel}
                </motion.h2>

                {moduleName ? (
                  <p className="mt-1 font-semibold text-[#4a433e] text-sm">
                    Kamu berhasil menaklukkan pola{" "}
                    <strong className="font-black text-[#181412]">
                      {moduleName}
                    </strong>
                    .
                  </p>
                ) : null}
              </div>

              {/* 3-card inked reward strip */}
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.24 }}
                className="mt-5 grid grid-cols-3 gap-2.5"
              >
                <div className="comic-card-sm rounded-2xl bg-[#ffd426] p-3 text-center">
                  <div className="mx-auto inline-flex size-8 items-center justify-center rounded-lg border-2 border-[#181412] bg-white text-[#f05a1a]">
                    <Zap aria-hidden className="size-4 stroke-[2.6]" />
                  </div>
                  <p className="tabular mt-1.5 font-black text-[#181412] text-lg">
                    +{displayXp} XP
                  </p>
                  <p className="font-bold text-[#181412]/80 text-[10.5px]">
                    {bonus > 0 ? `+${bonus} bonus!` : "Poin tuntas"}
                  </p>
                </div>

                <div className="comic-card-sm rounded-2xl bg-[#dcfce7] p-3 text-center">
                  <div className="mx-auto inline-flex size-8 items-center justify-center rounded-lg border-2 border-[#181412] bg-white text-[#15803d]">
                    <Target aria-hidden className="size-4 stroke-[2.6]" />
                  </div>
                  <p className="tabular mt-1.5 font-black text-[#181412] text-lg">
                    {quizTotal > 0
                      ? `${quizScore}/${quizTotal}`
                      : `${accuracyPct}%`}
                  </p>
                  <p className="font-bold text-[#181412]/80 text-[10.5px]">
                    Akurasi {accuracyPct}%
                  </p>
                </div>

                <div className="comic-card-sm rounded-2xl bg-[#dbeafe] p-3 text-center">
                  <div className="mx-auto inline-flex size-8 items-center justify-center rounded-lg border-2 border-[#181412] bg-white text-[#1f64eb]">
                    <Flame aria-hidden className="size-4 stroke-[2.6]" />
                  </div>
                  <p className="tabular mt-1.5 font-black text-[#181412] text-lg">
                    {authenticated
                      ? `${effectiveCompleted}/${safeTotal}`
                      : "AKTIF!"}
                  </p>
                  <p className="font-bold text-[#181412]/80 text-[10.5px]">
                    {authenticated ? "Modul selesai" : "Momentum jalan"}
                  </p>
                </div>
              </motion.div>

              {/* Animated mastery progress meter */}
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="comic-card-sm mt-4 rounded-2xl bg-white p-3.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-black text-[#181412] uppercase tracking-wider">
                    {authenticated
                      ? "Progres Akademi Lumina"
                      : "Progres Modul Ini"}
                  </span>
                  <span className="tabular font-black text-[#ef4423]">
                    {authenticated ? `${masteryPct}%` : "100% TUNTAS"}
                  </span>
                </div>
                <div className="mt-2 h-3.5 w-full overflow-hidden rounded-full border-2 border-[#181412] bg-[#fcf6e8]">
                  <motion.div
                    initial={{ width: "0%" }}
                    animate={{
                      width: authenticated ? `${masteryPct}%` : "100%",
                    }}
                    transition={{
                      duration: 0.75,
                      ease: [0.22, 1, 0.36, 1],
                      delay: 0.34,
                    }}
                    className="h-full bg-gradient-to-r from-[#ffd426] via-[#f05a1a] to-[#22c55e]"
                  />
                </div>
              </motion.div>

              {/* Guest sync prompt */}
              {!authenticated ? (
                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.36 }}
                  className="comic-card-sm mt-4 flex flex-col gap-2.5 rounded-2xl bg-[#fff8dc] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <p className="font-semibold text-[#181412] text-xs leading-relaxed">
                    <strong className="font-black">
                      Simpan lencana &amp; XP-mu!
                    </strong>{" "}
                    Masuk ke akun supaya progres ini tidak hilang saat pindah
                    perangkat.
                  </p>
                  <Button
                    asChild
                    size="sm"
                    className="comic-btn-blue min-h-9 shrink-0 rounded-xl font-black text-white"
                  >
                    <Link href="/masuk">
                      <LogIn aria-hidden className="size-3.5" />
                      Masuk &amp; simpan
                    </Link>
                  </Button>
                </motion.div>
              ) : null}

              {/* Primary 3D glossy gradient arcade CTAs */}
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-5 flex flex-col gap-2.5 sm:flex-row"
              >
                <Button
                  asChild
                  className="comic-btn-red min-h-11 flex-1 rounded-xl font-black text-white"
                >
                  <Link href={simHref} data-pressable>
                    {simLabel}
                    <ArrowRight aria-hidden className="size-4 stroke-[2.6]" />
                  </Link>
                </Button>
                {nextModule ? (
                  <Button
                    asChild
                    variant="outline"
                    className="comic-btn-yellow min-h-11 flex-1 rounded-xl font-black text-[#181412]"
                  >
                    <Link href={`/belajar/${nextModule.no}`} data-pressable>
                      Modul {String(nextModule.no).padStart(2, "0")}:{" "}
                      <span className="truncate">{nextModule.nama}</span>
                    </Link>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    className="comic-btn-white min-h-11 rounded-xl font-black text-[#181412]"
                  >
                    Tutup &amp; tinjau
                  </Button>
                )}
              </motion.div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
