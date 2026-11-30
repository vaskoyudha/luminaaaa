"use client";

import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Flame,
  Globe,
  HelpCircle,
  Link2,
  LockOpen,
  type LucideIcon,
  MessageSquare,
  MessageSquareWarning,
  Phone,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Sparkles,
  Wifi,
  Zap,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useState } from "react";
import { BADGE_LABEL } from "@/components/belajar/belajar-progress";
import {
  ComicEvidenceLensArt,
  ComicRescueSirenArt,
  ComicShieldRadarArt,
  ComicTrophyArt,
} from "@/components/belajar/comic-illustrations";
import { Mascot } from "@/components/brand/mascot";
import { Button } from "@/components/ui/button";
import type { ContohJenis, ModuleContent } from "@/data/modul-schema";
import { BADGE_FOR_MODULE } from "@/lib/progress";
import { cn } from "@/lib/utils";

export type ContohShape = {
  label: string;
  shortLabel: string;
  Icon: LucideIcon;
  saran: string;
  sumber: string;
  mediumTag: string;
};

export const CONTOH_SHAPE: Record<ContohJenis, ContohShape> = {
  pesan: {
    label: "Contoh pesan asli",
    shortLabel: "Contoh pesan",
    Icon: MessageSquareWarning,
    saran: "Jangan dibalas. Jangan ketuk file-nya.",
    sumber: "Nomor tak dikenal · baru saja",
    mediumTag: "Pesan masuk",
  },
  tautan: {
    label: "Contoh tautan asli",
    shortLabel: "Contoh tautan",
    Icon: Link2,
    saran: "Jangan ketuk tautannya. Buka situs resmi lewat aplikasimu sendiri.",
    sumber: "Tautan dari sumber tak dikenal",
    mediumTag: "Tautan mencurigakan",
  },
  situs: {
    label: "Contoh situs asli",
    shortLabel: "Contoh situs",
    Icon: Globe,
    saran: "Jangan masukkan nama, PIN, atau kode apa pun di halaman ini.",
    sumber: "https://",
    mediumTag: "Pratinjau peramban",
  },
  panggilan: {
    label: "Contoh panggilan asli",
    shortLabel: "Contoh panggilan",
    Icon: Phone,
    saran: "Tutup, lalu telepon nomor resmi dari kartu atau situsnya.",
    sumber: "Panggilan masuk · nomor tak dikenal",
    mediumTag: "Transkrip panggilan",
  },
};

export type SlideShellVariant =
  | "dossier"
  | "blueprint"
  | "hazard"
  | "rescue"
  | "championship";

/**
 * Multi-variant comic editorial slide frame so each learning stage feels like
 * its own distinct spread (blueprint board, forensic hazard lab, emergency
 * rescue sequence, golden championship poster, or classic mission dossier).
 */
export function SlideCardShell({
  kicker,
  title,
  lede,
  Icon,
  tone = "brand",
  variant = "dossier",
  illustration,
  headerRight,
  children,
}: {
  kicker: string;
  title: string;
  lede: string;
  Icon: LucideIcon;
  tone?: "brand" | "danger" | "success" | "amber";
  variant?: SlideShellVariant;
  illustration?: ReactNode;
  headerRight?: ReactNode;
  children: ReactNode;
}) {
  const badgeTone = {
    brand: "bg-[#ffd426] text-[#181412]",
    danger: "bg-[#ef4423] text-white",
    success: "bg-[#22c55e] text-[#181412]",
    amber: "bg-[#f05a1a] text-white",
  }[tone];

  const isHazardTop = variant === "hazard" || variant === "rescue";

  const headerStyle = {
    dossier: {
      wrap: "bg-[#fcf6e8] text-[#181412]",
      title: "text-[#181412]",
      lede: "text-[#4a433e]",
      body: "bg-white",
      rivets: false,
    },
    blueprint: {
      wrap: "comic-blueprint-panel comic-inset-header text-white",
      title: "comic-title-pop text-white",
      lede: "text-white/90",
      body: "comic-halftone-cream",
      rivets: true,
    },
    hazard: {
      wrap: "bg-[#fff4e6] text-[#181412]",
      title: "text-[#181412]",
      lede: "text-[#4a433e]",
      body: "bg-[#fffdf8]",
      rivets: false,
    },
    rescue: {
      wrap: "comic-halftone-orange comic-inset-header text-white",
      title: "comic-title-pop text-white",
      lede: "text-white/95",
      body: "comic-paper-ruled",
      rivets: false,
    },
    championship: {
      wrap: "comic-halftone-yellow comic-inset-header text-[#181412]",
      title: "text-[#181412]",
      lede: "text-[#181412]/85",
      body: "comic-halftone-cream",
      rivets: false,
    },
  }[variant];

  return (
    <section className="comic-card overflow-hidden rounded-[24px]">
      <div
        aria-hidden
        className={isHazardTop ? "comic-hazard-strip" : "comic-checker-strip"}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 border-[#181412] border-b-[2.5px] bg-[#181412] px-5 py-2.5 text-white">
        <span className="tabular inline-flex items-center gap-2 font-black text-[#ffd426] text-[11px] uppercase tracking-[0.14em]">
          <Icon aria-hidden className="size-3.5" />
          {kicker}
        </span>
        {headerRight}
      </div>

      <div
        className={cn(
          "relative border-[#181412] border-b-[2.5px] px-5 py-5 sm:px-6",
          headerStyle.wrap,
        )}
      >
        {headerStyle.rivets ? (
          <>
            <span
              aria-hidden
              className="comic-rivet absolute top-2.5 left-2.5"
            />
            <span
              aria-hidden
              className="comic-rivet absolute top-2.5 right-2.5"
            />
          </>
        ) : null}

        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className={cn(
                  "comic-num-tile inline-flex size-10 shrink-0 -rotate-2 items-center justify-center rounded-xl",
                  badgeTone,
                )}
              >
                <Icon className="size-5 stroke-[2.5]" />
              </span>
              <h2
                className={cn(
                  "font-black text-xl leading-tight tracking-tight sm:text-2xl",
                  headerStyle.title,
                )}
              >
                {title}
              </h2>
            </div>
            <p
              className={cn(
                "mt-2.5 max-w-prose font-semibold text-sm leading-relaxed",
                headerStyle.lede,
              )}
            >
              {lede}
            </p>
          </div>

          {illustration ? (
            <div className="comic-bob hidden shrink-0 rotate-2 items-center justify-center rounded-2xl border-2 border-[#181412] bg-white/95 p-2 shadow-[3px_3px_0_#181412] sm:flex">
              {illustration}
            </div>
          ) : null}
        </div>
      </div>

      <div className={cn("p-5 sm:p-6", headerStyle.body)}>{children}</div>
    </section>
  );
}

/**
 * Slide 1 — Retro Cartoon Comic "Tujuan pembelajaran" Mission Dossier:
 * ruled detective case brief, cobalt blueprint outcomes with rivets, and
 * yellow halftone Fox Detective showcase card with comic speech bubble.
 */
export function OrientationSlide({
  modul,
  onStart,
}: {
  modul: ModuleContent;
  onStart?: () => void;
}) {
  const reduced = useReducedMotion();
  const badgeId = BADGE_FOR_MODULE[modul.no];
  const badgeLabel =
    (badgeId && BADGE_LABEL[badgeId]) || `Penjaga Modul ${modul.no}`;

  return (
    <section
      id="tujuan"
      className="belajar-brief-hero comic-halftone-cream overflow-hidden rounded-[24px]"
    >
      <div aria-hidden className="comic-checker-strip" />

      {/* Top dark scoreboard bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-[#181412] border-b-[2.5px] bg-[#181412] px-5 py-2.5 text-white">
        <span className="tabular inline-flex items-center gap-2 font-black text-[#ffd426] text-[11px] uppercase tracking-[0.14em]">
          <Sparkles aria-hidden className="size-3.5" />
          Misi Belajar · Modul {String(modul.no).padStart(2, "0")}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#ffd426]/60 bg-[#ffd426]/15 px-2.5 py-0.5 font-black text-[#ffd426] text-[10px] uppercase tracking-wider">
          <Award aria-hidden className="size-3" />
          Hadiah: {badgeLabel}
        </span>
      </div>

      <div className="p-5 sm:p-6">
        {/* Top tilted comic sticker bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="comic-sticker inline-flex -rotate-2 items-center gap-1.5 rounded-xl bg-[#ef4423] px-3.5 py-1.5 font-black text-white text-xs uppercase tracking-wider">
              <Zap aria-hidden className="size-3.5 fill-current" />
              Berkas Kasus #{String(modul.no).padStart(2, "0")}
            </span>
            <h2 className="font-black text-[#181412] text-lg uppercase tracking-tight sm:text-xl">
              Tujuan pembelajaran
            </h2>
          </div>

          <span className="comic-stamp hidden rounded-lg bg-white px-2.5 py-1 font-black text-[#1f64eb] text-[10px] uppercase tracking-[0.14em] sm:inline-flex">
            SIAP BONGKAR
          </span>
        </div>

        {/* Main 2-column cartoon storyboard: Case Dossier + Blueprint on left, Mascot Card on right */}
        <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,1fr)_15rem]">
          {/* Left column: Ruled Detective Case Brief + Cobalt Blueprint Outcomes Panel */}
          <div className="flex min-w-0 flex-col gap-4">
            {modul.ringkasan ? (
              <div className="comic-card-sm comic-paper-ruled relative overflow-hidden rounded-2xl border-l-[6px] border-l-[#ef4423] p-4 sm:p-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md border-[1.5px] border-[#181412] bg-[#ffd426] px-2 py-0.5 font-black text-[#181412] text-[10px] uppercase tracking-wider">
                    Ringkasan Modus
                  </span>
                  <span
                    aria-hidden
                    className="font-black text-[#ef4423]/25 text-3xl leading-none"
                  >
                    &ldquo;
                  </span>
                </div>
                <p className="font-bold text-[#181412] text-[15.5px] leading-relaxed sm:text-[16.5px]">
                  {modul.ringkasan}
                </p>
              </div>
            ) : null}

            {modul.tujuan?.length ? (
              <div className="comic-blueprint-panel relative rounded-2xl p-4 sm:p-5">
                <span
                  aria-hidden
                  className="comic-rivet absolute top-2.5 left-2.5"
                />
                <span
                  aria-hidden
                  className="comic-rivet absolute top-2.5 right-2.5"
                />
                <span
                  aria-hidden
                  className="comic-rivet absolute bottom-2.5 left-2.5"
                />
                <span
                  aria-hidden
                  className="comic-rivet absolute right-2.5 bottom-2.5"
                />

                <div className="flex items-center justify-between gap-2 px-1">
                  <span className="comic-sticker inline-flex -rotate-1 rounded-lg bg-[#22c55e] px-2.5 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-wider">
                    Target Misi · Setelah Modul Ini
                  </span>
                  <span className="tabular rounded-md border border-white/30 bg-[#154cc2] px-2 py-0.5 font-black text-[11px] text-[#ffd426]">
                    01 – {String(modul.tujuan.length).padStart(2, "0")}
                  </span>
                </div>

                <ol className="mt-3.5 flex list-none flex-col gap-2.5 p-0">
                  {modul.tujuan.map((item, i) => (
                    <motion.li
                      key={item}
                      initial={reduced ? false : { opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06, duration: 0.25 }}
                      className="group flex items-start gap-3 rounded-xl border-2 border-[#181412] bg-[#154cc2]/90 p-3 text-white shadow-[2.5px_2.5px_0_#181412] transition-transform hover:-translate-y-0.5"
                    >
                      <span className="comic-num-tile tabular inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#ffd426] font-black text-[#181412] text-xs">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="font-semibold text-sm text-white leading-snug">
                        {item}
                      </span>
                    </motion.li>
                  ))}
                </ol>
              </div>
            ) : null}
          </div>

          {/* Right column: Yellow Halftone Fox Detective Card with Speech Bubble */}
          <div className="comic-halftone-yellow flex flex-col justify-between rounded-2xl p-4 text-center">
            <div className="flex items-center justify-between gap-1.5">
              <span className="rounded-md border-[1.5px] border-[#181412] bg-[#181412] px-2 py-0.5 font-black text-[#ffd426] text-[9.5px] uppercase tracking-wider">
                AKADEMI LUMINA
              </span>
              <span className="rounded-md border-[1.5px] border-[#181412] bg-[#22c55e] px-2 py-0.5 font-black text-[#181412] text-[9.5px] uppercase">
                SIAP MAIN
              </span>
            </div>

            {/* Comic speech bubble above mascot */}
            <div className="comic-speech-bubble mt-3 mb-2.5 rounded-xl px-3 py-2 text-left">
              <p className="font-black text-[#181412] text-[11px] leading-snug">
                &ldquo;Kenali polanya sekali, aman selamanya!&rdquo;
              </p>
            </div>

            <div className="my-1.5 flex flex-col items-center">
              <div className="comic-bob comic-coral-box flex size-28 items-center justify-center rounded-[22px] p-2">
                <Mascot
                  effect
                  className="size-24 drop-shadow-[0_4px_0_#181412]"
                />
              </div>
              <p className="mt-2.5 font-black text-[#181412] text-xs uppercase tracking-wider">
                Maskot Lumina
              </p>
              <p className="mt-0.5 font-semibold text-[#181412]/80 text-[11px] leading-snug">
                Selesaikan kuis &amp; raih lencana resminya!
              </p>
            </div>

            {/* 2 crisp stat tiles at bottom of yellow card */}
            <dl className="mt-2 grid grid-cols-2 gap-2 border-[#181412]/25 border-t-2 pt-3">
              <div className="comic-card-sm rounded-xl bg-white px-2 py-2 text-center">
                <dt className="sr-only">Estimasi waktu</dt>
                <dd className="tabular flex items-center justify-center gap-1 font-black text-[#1f64eb] text-xs">
                  <Clock aria-hidden className="size-3" />
                  {modul.estimasiMenit
                    ? `${modul.estimasiMenit} menit`
                    : "5 menit"}
                </dd>
                <span className="block font-bold text-[#4a433e] text-[9.5px]">
                  Durasi
                </span>
              </div>
              <div className="comic-card-sm rounded-xl bg-white px-2 py-2 text-center">
                <dt className="sr-only">Jumlah soal kuis</dt>
                <dd className="tabular flex items-center justify-center gap-1 font-black text-[#ef4423] text-xs">
                  <HelpCircle aria-hidden className="size-3" />
                  {modul.kuis.length} soal kuis
                </dd>
                <span className="block font-bold text-[#4a433e] text-[9.5px]">
                  Tantangan
                </span>
              </div>
            </dl>
          </div>
        </div>

        {/* Bottom tactile 3D glossy gradient arcade buttons */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-[#181412]/20 border-t-2 border-dashed pt-4">
          <Button
            asChild
            variant="outline"
            className="comic-btn-white min-h-11 rounded-xl px-4 font-extrabold text-[#181412]"
          >
            <Link href={`/companion?modul=${modul.no}`}>
              <MessageSquare aria-hidden className="size-4 text-[#f05a1a]" />
              Tanya materi ini
            </Link>
          </Button>

          {onStart ? (
            <Button
              type="button"
              onClick={onStart}
              className="comic-btn-red min-h-11 rounded-xl px-6 font-black text-white"
            >
              Mulai belajar
              <ArrowRight aria-hidden className="size-4 stroke-[2.6]" />
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}

const ANATOMY_PALETTE = [
  {
    strip: "bg-[#22c55e]",
    tile: "bg-[#22c55e] text-[#181412]",
    bg: "bg-[#f0fdf4]",
    activeBg: "bg-[#dcfce7]",
    tagBg: "bg-[#22c55e] text-[#181412]",
    tagText: "Umpan awal · Titik henti",
    level: "AMAN JIKA STOP",
  },
  {
    strip: "bg-[#ffd426]",
    tile: "bg-[#ffd426] text-[#181412]",
    bg: "bg-[#fffdf0]",
    activeBg: "bg-[#fef3c7]",
    tagBg: "bg-[#ffd426] text-[#181412]",
    tagText: "Pancingan emosi",
    level: "WASPADA",
  },
  {
    strip: "bg-[#1f64eb]",
    tile: "bg-[#1f64eb] text-white",
    bg: "bg-[#eff6ff]",
    activeBg: "bg-[#dbeafe]",
    tagBg: "bg-[#1f64eb] text-white",
    tagText: "Jebakan & pengalihan",
    level: "BAHAYA NAIK",
  },
  {
    strip: "bg-[#f05a1a]",
    tile: "bg-[#f05a1a] text-white",
    bg: "bg-[#fff7ed]",
    activeBg: "bg-[#ffedd5]",
    tagBg: "bg-[#f05a1a] text-white",
    tagText: "Tekanan & eksekusi",
    level: "KRITIS",
  },
];

const ANATOMY_FINAL = {
  strip: "bg-[#ef4423]",
  tile: "bg-[#ef4423] text-white",
  bg: "bg-[#fef2f2]",
  activeBg: "bg-[#fee2e2]",
  tagBg: "bg-[#ef4423] text-white",
  tagText: "Dampak akhir",
  level: "TERJEBAK!",
};

/**
 * Slide 2 — Comic Storyboard Heist Map for "Cara kerja penipuan":
 * Cobalt Blueprint header, interactive Danger Escalation Bar, color-escalating
 * comic panels with oversized chapter watermarks, and emerald chain-breaker.
 */
export function AnatomySlide({ modul }: { modul: ModuleContent }) {
  const reduced = useReducedMotion();
  const [focusedStep, setFocusedStep] = useState<number>(0);

  return (
    <SlideCardShell
      variant="blueprint"
      kicker={`Peta Alur Penipuan · ${modul.anatomi.length} Babak`}
      title="Bagaimana penipuan ini bekerja"
      lede={`${modul.anatomi.length} langkah, selalu dengan urutan yang sama. Kenali langkah awalnya, dan rantai berikutnya tidak akan pernah terjadi.`}
      Icon={ShieldAlert}
      tone="brand"
      illustration={<ComicShieldRadarArt className="size-[74px]" />}
      headerRight={
        <span className="tabular rounded-lg border border-[#ffd426] bg-[#ffd426] px-2.5 py-0.5 font-black text-[#181412] text-[10.5px] uppercase">
          Babak {String(focusedStep + 1).padStart(2, "0")}/
          {String(modul.anatomi.length).padStart(2, "0")}
        </span>
      }
    >
      {/* Interactive Danger Escalation Ribbon */}
      <div className="comic-card-sm mb-5 rounded-2xl bg-white p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-black text-[#181412] text-[10.5px] uppercase tracking-wider">
            <Flame aria-hidden className="size-3.5 text-[#ef4423]" />
            Eskalasi Bahaya · Ketuk babak untuk sorot
          </span>
          <span className="tabular font-black text-[#1f64eb] text-[10.5px] uppercase">
            Tahap 01 ➔ {String(modul.anatomi.length).padStart(2, "0")}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 sm:flex sm:items-center">
          {modul.anatomi.map((step, i) => {
            const isLast = i === modul.anatomi.length - 1;
            const theme = isLast
              ? ANATOMY_FINAL
              : ANATOMY_PALETTE[Math.min(i, ANATOMY_PALETTE.length - 1)];
            const isActive = focusedStep === i;
            return (
              <button
                key={step.judul}
                type="button"
                onClick={() => setFocusedStep(i)}
                className={cn(
                  "flex flex-1 items-center justify-center gap-1 rounded-xl border-2 border-[#181412] px-2 py-1.5 font-black text-[11px] transition-all",
                  isActive
                    ? cn(
                        theme.tile,
                        "-translate-y-0.5 shadow-[2px_2px_0_#181412]",
                      )
                    : "bg-[#fcf6e8] text-[#181412] hover:bg-[#ffd426]/60",
                )}
              >
                <span className="tabular">
                  #{String(i + 1).padStart(2, "0")}
                </span>
                <span className="hidden truncate text-[10px] md:inline">
                  {i === 0 ? "Stop!" : isLast ? "Dampak" : `Tahap ${i + 1}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Escalating Comic Strip Panels */}
      <ol className="flex list-none flex-col gap-1.5 p-0">
        {modul.anatomi.map((step, i) => {
          const isFirst = i === 0;
          const isLast = i === modul.anatomi.length - 1;
          const isFocused = focusedStep === i;
          const theme = isLast
            ? ANATOMY_FINAL
            : ANATOMY_PALETTE[Math.min(i, ANATOMY_PALETTE.length - 1)];

          return (
            <li key={step.judul} className="flex flex-col items-stretch">
              <motion.button
                type="button"
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.055, duration: 0.25 }}
                onClick={() => setFocusedStep(i)}
                className={cn(
                  "comic-card-sm comic-card-interactive group relative overflow-hidden rounded-2xl text-left",
                  isFocused ? theme.activeBg : theme.bg,
                )}
              >
                {/* Varied color accent top strip */}
                <div
                  aria-hidden
                  className={cn(
                    "h-2 w-full border-[#181412] border-b-2",
                    theme.strip,
                  )}
                />

                {/* Oversized comic watermark numeral */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute right-3 bottom-1 select-none font-black text-5xl text-[#181412]/[0.07] leading-none"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>

                <div className="relative flex w-full items-start gap-3.5 p-4">
                  {/* Bold square numbered tile */}
                  <span
                    className={cn(
                      "comic-num-tile tabular inline-flex size-11 shrink-0 items-center justify-center rounded-xl font-black text-base",
                      theme.tile,
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md border-[1.5px] border-[#181412] bg-[#181412] px-2 py-0.5 font-black text-[#ffd426] text-[10px] uppercase tracking-wider">
                          Babak {String(i + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={cn(
                            "rounded-md border-[1.5px] border-[#181412] px-2 py-0.5 font-black text-[10px] uppercase",
                            theme.tagBg,
                          )}
                        >
                          {theme.tagText}
                        </span>
                      </div>

                      {isFirst ? (
                        <span className="comic-stamp hidden rounded-md bg-white px-2 py-0.5 font-black text-[#15803d] text-[9.5px] uppercase sm:inline-flex">
                          STOP DI SINI!
                        </span>
                      ) : isLast ? (
                        <span className="comic-stamp hidden rounded-md bg-white px-2 py-0.5 font-black text-[#b91c1c] text-[9.5px] uppercase sm:inline-flex">
                          ZONA MERAH
                        </span>
                      ) : null}
                    </div>

                    <h3 className="mt-2 font-black text-[#181412] text-base leading-snug sm:text-[17.5px]">
                      {step.judul}
                    </h3>
                    <p className="mt-1 max-w-prose font-semibold text-[#3c3530] text-sm leading-relaxed">
                      {step.teks}
                    </p>
                  </div>
                </div>
              </motion.button>

              {!isLast ? (
                <div
                  aria-hidden
                  className="flex items-center gap-2.5 py-1.5 pl-6"
                >
                  <span className="flex flex-col items-center text-[#181412]">
                    <span className="h-2.5 w-[3px] rounded-full bg-[#181412]" />
                    <ArrowDown className="-mt-0.5 size-4 stroke-[3]" />
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border-[1.5px] border-[#181412] bg-white px-2 py-0.5 font-black text-[#181412] text-[10px] uppercase tracking-wider shadow-[1.5px_1.5px_0_#181412]">
                    Kalau lolos ➔ Babak {String(i + 2).padStart(2, "0")}
                  </span>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="comic-halftone-green mt-5 flex items-start gap-3.5 rounded-2xl p-4">
        <span
          aria-hidden
          className="comic-num-tile inline-flex size-10 shrink-0 -rotate-3 items-center justify-center rounded-xl bg-white text-[#15803d]"
        >
          <ShieldCheck className="size-5 stroke-[2.6]" />
        </span>
        <div>
          <span className="inline-block rounded-md border-[1.5px] border-[#181412] bg-[#ffd426] px-2 py-0.5 font-black text-[#181412] text-[10px] uppercase tracking-wider">
            Trik Jitu Memutus Rantai
          </span>
          <p className="mt-1.5 font-bold text-[#181412] text-sm leading-relaxed">
            <strong className="font-black uppercase">
              Putus rantai di Babak 01:
            </strong>{" "}
            begitu kamu mengenali pancingan awalnya dan berhenti menanggapi,
            babak-babak selanjutnya tidak akan pernah terjadi.
          </p>
        </div>
      </div>
    </SlideCardShell>
  );
}

/**
 * Slide 3 — Forensic Detective Evidence Lab for Contoh asli:
 * Diagonal hazard tape header + 2-column evidence spread (authentic retro
 * phone/browser/call/link frame stamped "BUKTI ASLI" + side Forensic Inspector
 * panel with Danger Scale & Detective Speech Bubble).
 */
export function ContohSlide({ modul }: { modul: ModuleContent }) {
  const jenis: ContohJenis = modul.contohJenis ?? "pesan";
  const shape = CONTOH_SHAPE[jenis];
  const Icon = shape.Icon;
  const sumber = modul.contohSumber?.trim() || shape.sumber;
  const dangerCount = modul.contohIsi.filter((s) => s.berbahaya).length;
  const [showHighlights, setShowHighlights] = useState(true);
  const [focusedMark, setFocusedMark] = useState<number | null>(null);

  let dangerIndex = 0;
  const segmen = modul.contohIsi.map((seg, i) => {
    if (seg.berbahaya) {
      const currentDangerIdx = dangerIndex;
      dangerIndex += 1;
      if (showHighlights) {
        const isFocused = focusedMark === currentDangerIdx;
        return (
          <mark
            key={`${modul.no}-seg-${i}`}
            className={cn(
              "box-decoration-clone inline rounded-md border-[1.5px] border-[#181412] px-1.5 py-0.5 font-extrabold transition-all",
              isFocused
                ? "bg-[#ef4423] text-white shadow-[1.5px_1.5px_0_#181412]"
                : "bg-[#ffd426] text-[#991b1b]",
            )}
          >
            {seg.text}
          </mark>
        );
      }
    }
    return <span key={`${modul.no}-seg-${i}`}>{seg.text}</span>;
  });

  return (
    <SlideCardShell
      variant="hazard"
      kicker={`Laboratorium Bukti · ${shape.mediumTag}`}
      title={modul.contohJudul}
      lede="Contoh di bawah sengaja dibuat mirip kejadian aslinya. Bagian yang disorot kuning adalah tanda bahaya yang harus membuatmu berhenti."
      Icon={Icon}
      tone="danger"
      illustration={<ComicEvidenceLensArt className="size-[74px]" />}
      headerRight={
        <button
          type="button"
          onClick={() => setShowHighlights((v) => !v)}
          className="comic-btn-yellow inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 py-1 font-black text-[#181412] text-[11px] uppercase tracking-wide"
        >
          {showHighlights ? (
            <>
              <EyeOff aria-hidden className="size-3.5" />
              Sembunyikan sorotan
            </>
          ) : (
            <>
              <Eye aria-hidden className="size-3.5" />
              Tampilkan sorotan
            </>
          )}
        </button>
      }
    >
      {/* 2-Column Forensic Evidence Spread */}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        {/* Left: Single Crisp Evidence Artifact Frame (no nested container-in-container) */}
        {jenis === "situs" ? (
          <div className="comic-card-sm overflow-hidden rounded-[20px] bg-white">
            {/* Comic Browser Chrome */}
            <div className="flex items-center gap-2 border-[#181412] border-b-2 bg-[#1f64eb] px-4 py-2.5">
              <span aria-hidden className="flex items-center gap-1.5">
                <span className="size-3 rounded-full border-[1.5px] border-[#181412] bg-[#ef4423]" />
                <span className="size-3 rounded-full border-[1.5px] border-[#181412] bg-[#ffd426]" />
                <span className="size-3 rounded-full border-[1.5px] border-[#181412] bg-[#22c55e]" />
              </span>
              <span className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg border-2 border-[#181412] bg-white px-2.5 py-1 font-bold text-[#181412] text-xs">
                <LockOpen
                  aria-hidden
                  className="size-3.5 shrink-0 text-[#ef4423]"
                />
                <span className="truncate font-mono text-[12px]">{sumber}</span>
              </span>
              <span className="hidden shrink-0 rounded-md border border-[#181412] bg-[#ef4423] px-2 py-0.5 font-black text-[9.5px] text-white uppercase sm:inline">
                Bukti Asli
              </span>
            </div>
            <div className="bg-[#fffdf9] p-5 sm:p-6">
              <p className="font-semibold text-[#181412] text-[15.5px] leading-[1.8]">
                {segmen}
              </p>
              <div className="mt-5 flex items-center gap-2 border-[#181412]/20 border-t-2 border-dashed pt-3.5 font-bold text-[#991b1b] text-xs">
                <AlertTriangle
                  aria-hidden
                  className="size-4 shrink-0 text-[#ef4423]"
                />
                <span>{shape.saran}</span>
              </div>
            </div>
          </div>
        ) : jenis === "pesan" ? (
          <div className="comic-card-sm overflow-hidden rounded-[20px] bg-white">
            {/* Compact Dark Phone Status Strip */}
            <div className="flex items-center justify-between gap-2 border-[#181412] border-b-2 bg-[#181412] px-4 py-2 text-[10.5px] text-white">
              <span className="tabular inline-flex items-center gap-1.5 font-black text-[#ffd426]">
                <span>09:41</span>
                <span aria-hidden className="text-white/40">
                  ·
                </span>
                <span className="uppercase tracking-wider">
                  Barang Bukti #{String(modul.no).padStart(2, "0")}
                </span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="rounded bg-[#ef4423] px-1.5 py-0.5 font-black text-[9px] text-white uppercase tracking-wider">
                  Bukti Asli
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-white/85">
                  <Wifi aria-hidden className="size-3" />
                  5G
                </span>
              </span>
            </div>

            {/* Golden Sender Strip */}
            <div className="flex items-center justify-between gap-2 border-[#181412] border-b-2 bg-[#ffd426] px-4 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden
                  className="comic-num-tile inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#ef4423] font-black text-white text-xs"
                >
                  +62
                </span>
                <span className="truncate font-extrabold text-[#181412] text-xs sm:text-[13px]">
                  {sumber}
                </span>
              </div>
              <span className="shrink-0 rounded-md border-[1.5px] border-[#181412] bg-[#ef4423] px-2 py-0.5 font-black text-[10px] text-white uppercase">
                Pengirim asing
              </span>
            </div>

            {/* Direct Clean Message Body (no redundant nested bubble card) */}
            <div className="bg-[#fffdf9] p-5 sm:p-6">
              <p className="font-semibold text-[#181412] text-[15.5px] leading-[1.85]">
                {segmen}
              </p>
              <div className="mt-5 flex items-center justify-between gap-2 border-[#181412]/15 border-t-2 border-dashed pt-3 font-bold text-[#991b1b] text-xs">
                <span className="inline-flex items-center gap-1.5">
                  <AlertTriangle
                    aria-hidden
                    className="size-4 shrink-0 text-[#ef4423]"
                  />
                  {shape.saran}
                </span>
              </div>
            </div>
          </div>
        ) : jenis === "panggilan" ? (
          <div className="comic-card-sm overflow-hidden rounded-[20px] bg-white">
            <div className="comic-halftone-red comic-inset-header p-4 text-white">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden
                    className="comic-num-tile inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#ffd426] text-[#181412]"
                  >
                    <Phone className="size-4 stroke-[2.6]" />
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate font-black text-white text-xs">
                      {sumber}
                    </span>
                    <span className="font-bold text-[10px] text-white/85 uppercase tracking-wider">
                      Panggilan Masuk · Bukti Asli
                    </span>
                  </div>
                </div>
                {/* Decorative comic audio waveform */}
                <span
                  aria-hidden
                  className="flex h-6 items-end gap-1 rounded-md border border-[#181412] bg-[#181412] px-2 py-1"
                >
                  <span className="h-2 w-1 rounded-full bg-[#ffd426]" />
                  <span className="h-4 w-1 rounded-full bg-[#22c55e]" />
                  <span className="h-3 w-1 rounded-full bg-[#ffd426]" />
                  <span className="h-4 w-1 rounded-full bg-[#ef4423]" />
                  <span className="h-2 w-1 rounded-full bg-[#ffd426]" />
                </span>
              </div>
            </div>
            <div className="bg-[#fffdf9] p-5 sm:p-6">
              <p className="font-semibold text-[#181412] text-[15.5px] leading-[1.85]">
                {segmen}
              </p>
              <div className="mt-5 flex items-center gap-2 border-[#181412]/15 border-t-2 border-dashed pt-3.5 font-bold text-[#991b1b] text-xs">
                <AlertTriangle
                  aria-hidden
                  className="size-4 shrink-0 text-[#ef4423]"
                />
                <span>{shape.saran}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="comic-card-sm overflow-hidden rounded-[20px] bg-white">
            <div className="flex items-center justify-between gap-2 border-[#181412] border-b-2 bg-[#ffd426] px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden
                  className="comic-num-tile inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#ef4423] text-white"
                >
                  <Icon className="size-4" />
                </span>
                <span className="truncate font-extrabold text-[#181412] text-xs">
                  {sumber}
                </span>
              </div>
              <span className="shrink-0 rounded-md border-[1.5px] border-[#181412] bg-[#ef4423] px-2 py-0.5 font-black text-[10px] text-white uppercase">
                Bukti Asli
              </span>
            </div>
            <div className="bg-[#fffdf9] p-5 sm:p-6">
              <p className="font-semibold text-[#181412] text-[15.5px] leading-[1.85]">
                {segmen}
              </p>
              <div className="mt-5 flex items-center gap-2 border-[#181412]/15 border-t-2 border-dashed pt-3.5 font-bold text-[#991b1b] text-xs">
                <AlertTriangle
                  aria-hidden
                  className="size-4 shrink-0 text-[#ef4423]"
                />
                <span>{shape.saran}</span>
              </div>
            </div>
          </div>
        )}

        {/* Right: Detective Forensic Inspector Column */}
        <div className="flex flex-col gap-3.5">
          {/* Danger Scale Scoreboard */}
          <div className="comic-card-sm overflow-hidden rounded-2xl bg-white">
            <div className="flex items-center justify-between border-[#181412] border-b-2 bg-[#ef4423] px-3.5 py-2 text-white">
              <span className="font-black text-[10.5px] uppercase tracking-wider">
                Skala Bahaya
              </span>
              <span className="tabular rounded-md border border-[#181412] bg-[#ffd426] px-2 py-0.5 font-black text-[#181412] text-[10.5px]">
                {dangerCount} JEJAK
              </span>
            </div>
            <div className="p-3.5">
              <p className="font-bold text-[#181412] text-sm leading-snug">
                <strong className="tabular font-black text-[#b91c1c]">
                  {dangerCount} bagian
                </strong>{" "}
                yang ditandai adalah tanda bahaya — bukan sekadar tampilan.
              </p>

              {/* Interactive Forensic Spotlight Chips */}
              {dangerCount > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {Array.from({ length: dangerCount }, (_, idx) => {
                    const active = focusedMark === idx && showHighlights;
                    return (
                      <button
                        key={`jejak-${idx + 1}`}
                        type="button"
                        onClick={() => {
                          setShowHighlights(true);
                          setFocusedMark((prev) => (prev === idx ? null : idx));
                        }}
                        className={cn(
                          "rounded-lg border-2 border-[#181412] px-2.5 py-1 font-black text-[10.5px] uppercase transition-transform active:translate-y-0.5",
                          active
                            ? "bg-[#ef4423] text-white shadow-[2px_2px_0_#181412]"
                            : "bg-[#ffd426] text-[#181412] hover:bg-[#ffe15c]",
                        )}
                      >
                        Sorot Jejak #{idx + 1}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>

          {/* Detective Speech-Bubble Tip */}
          <div className="comic-halftone-yellow rounded-2xl p-3.5">
            <div className="comic-speech-bubble rounded-xl p-3">
              <p className="font-extrabold text-[#181412] text-xs leading-relaxed">
                Coba matikan sorotan di kanan atas, lalu latih matamu mencari
                kejanggalan secara mandiri!
              </p>
            </div>
            <div className="mt-3 flex items-center gap-2.5">
              <div className="comic-coral-box flex size-12 shrink-0 items-center justify-center rounded-xl p-1">
                <Mascot className="size-10" />
              </div>
              <div className="min-w-0">
                <p className="font-black text-[#181412] text-[11px] uppercase">
                  Catatan Lumina
                </p>
                <p className="font-bold text-[#181412]/80 text-[10.5px] leading-snug">
                  Verifikasi selalu lewat aplikasi resmi, bukan dari balasan.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SlideCardShell>
  );
}

const CHECKLIST_ACCENTS = [
  { top: "bg-[#ef4423]", tag: "bg-[#ef4423] text-white" },
  { top: "bg-[#f05a1a]", tag: "bg-[#f05a1a] text-white" },
  { top: "bg-[#1f64eb]", tag: "bg-[#1f64eb] text-white" },
  { top: "bg-[#f5b700]", tag: "bg-[#ffd426] text-[#181412]" },
];

/**
 * Slide 4 — Red-Alert Radar Stamp Board for Checklist tanda bahaya:
 * Live Radar Readiness Meter + varied top-accented Red-Flag Stamp Cards with
 * interactive rotating "WASPADA" -> "PAHAM ✓" comic stamps.
 */
export function ChecklistSlide({
  modul,
  checkedFlags,
  onToggleFlag,
}: {
  modul: ModuleContent;
  checkedFlags: ReadonlySet<number>;
  onToggleFlag: (index: number) => void;
}) {
  const reduced = useReducedMotion();
  const checkedCount = checkedFlags.size;
  const totalFlags = modul.checklist.length;
  const pct =
    totalFlags > 0 ? Math.round((checkedCount / totalFlags) * 100) : 0;
  const allChecked = totalFlags > 0 && checkedCount === totalFlags;

  return (
    <SlideCardShell
      variant="hazard"
      kicker="Deteksi cepat · Radar tanda bahaya"
      title="Checklist tanda bahaya"
      lede="Satu saja muncul, berhenti. Jangan dilanjutkan. Ketuk setiap kartu untuk memberi stempel paham."
      Icon={AlertTriangle}
      tone="danger"
      illustration={<ComicShieldRadarArt className="size-[74px]" />}
      headerRight={
        <span className="tabular rounded-lg border-2 border-[#ffd426] bg-[#ffd426] px-2.5 py-0.5 font-black text-[#181412] text-xs">
          {checkedCount}/{totalFlags} DIPAHAMI
        </span>
      }
    >
      {/* Interactive Radar Readiness Meter */}
      <div
        className={cn(
          "comic-card-sm mb-5 rounded-2xl p-3.5 transition-colors",
          allChecked ? "bg-[#dcfce7]" : "bg-[#fcf6e8]",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-black text-[#181412] text-xs uppercase tracking-wider">
            <Radar
              aria-hidden
              className={cn(
                "size-4",
                allChecked ? "text-[#15803d]" : "text-[#ef4423]",
              )}
            />
            {allChecked
              ? "Radar Siaga Penuh! Semua tanda sudah kamu kenali"
              : "Kesiapan Radar Tanda Bahaya"}
          </span>
          <span className="tabular rounded-md border-[1.5px] border-[#181412] bg-white px-2 py-0.5 font-black text-[#181412] text-xs">
            {pct}%
          </span>
        </div>
        <div className="mt-2.5 h-3.5 w-full overflow-hidden rounded-full border-2 border-[#181412] bg-white">
          <div
            className={cn(
              "h-full transition-all duration-300",
              allChecked ? "bg-[#22c55e]" : "bg-[#ffd426]",
            )}
            style={{ width: `${Math.max(pct, checkedCount > 0 ? 8 : 0)}%` }}
          />
        </div>
      </div>

      {/* Varied Red-Flag Stamp Cards */}
      <ul
        className={cn(
          "grid list-none gap-3.5 p-0",
          totalFlags >= 4 ? "sm:grid-cols-2" : "grid-cols-1",
        )}
      >
        {modul.checklist.map((item, i) => {
          const checked = checkedFlags.has(i);
          const accent = CHECKLIST_ACCENTS[i % CHECKLIST_ACCENTS.length];
          return (
            <motion.li
              key={item}
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.045, duration: 0.24 }}
            >
              <button
                type="button"
                aria-pressed={checked}
                onClick={() => onToggleFlag(i)}
                className={cn(
                  "comic-card-sm comic-card-interactive flex h-full w-full flex-col overflow-hidden rounded-2xl text-left",
                  checked ? "bg-[#f0fdf4]" : "bg-white hover:bg-[#fffdf0]",
                )}
              >
                {/* Varied color top ribbon */}
                <div
                  aria-hidden
                  className={cn(
                    "h-2 w-full border-[#181412] border-b-2 transition-colors",
                    checked ? "bg-[#22c55e]" : accent.top,
                  )}
                />

                <div className="flex flex-1 flex-col gap-2.5 p-4">
                  {/* Top metadata row with comic stamp */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "tabular inline-flex items-center gap-1 rounded-md border-[1.5px] border-[#181412] px-2 py-0.5 font-black text-[10px] uppercase tracking-wider",
                        checked ? "bg-[#22c55e] text-[#181412]" : accent.tag,
                      )}
                    >
                      {checked ? (
                        <Check aria-hidden className="size-3 stroke-[3]" />
                      ) : (
                        "!"
                      )}
                      Tanda #{String(i + 1).padStart(2, "0")}
                    </span>

                    <span
                      aria-hidden
                      className={cn(
                        "comic-stamp rounded-md px-2 py-0.5 font-black text-[9.5px] uppercase tracking-wider transition-colors",
                        checked
                          ? "bg-[#22c55e] text-[#181412]"
                          : "bg-white text-[#ef4423]",
                      )}
                    >
                      {checked ? "PAHAM ✓" : "WASPADA"}
                    </span>
                  </div>

                  <span className="font-bold text-[#181412] text-sm leading-relaxed">
                    {item}
                  </span>
                </div>
              </button>
            </motion.li>
          );
        })}
      </ul>

      <div className="comic-halftone-orange mt-5 flex items-start gap-3.5 rounded-2xl p-4 text-white">
        <span
          aria-hidden
          className="comic-num-tile inline-flex size-10 shrink-0 rotate-2 items-center justify-center rounded-xl bg-[#ffd426] text-[#181412]"
        >
          <ShieldAlert className="size-5 stroke-[2.6]" />
        </span>
        <div>
          <span className="inline-block rounded-md border-[1.5px] border-[#181412] bg-[#181412] px-2 py-0.5 font-black text-[#ffd426] text-[10px] uppercase tracking-wider">
            Aturan Berhenti Instan
          </span>
          <p className="mt-1.5 font-bold text-sm text-white leading-relaxed">
            <strong className="font-black uppercase">Aturan berhenti:</strong>{" "}
            kamu tidak perlu menunggu semua tanda muncul bersamaan. Satu tanda
            bahaya saja sudah cukup untuk menutup percakapan atau halaman.
          </p>
        </div>
      </div>
    </SlideCardShell>
  );
}

const RESCUE_LEVELS = [
  {
    badge: "PRIORITAS #1 · SEGERA!",
    tile: "bg-[#ef4423] text-white",
    border: "border-l-[#ef4423]",
    chip: "bg-[#ef4423] text-white",
  },
  {
    badge: "LANGKAH #2 · AMANKAN",
    tile: "bg-[#f05a1a] text-white",
    border: "border-l-[#f05a1a]",
    chip: "bg-[#f05a1a] text-white",
  },
  {
    badge: "LANGKAH #3 · BUKTIKAN",
    tile: "bg-[#ffd426] text-[#181412]",
    border: "border-l-[#f5b700]",
    chip: "bg-[#ffd426] text-[#181412]",
  },
  {
    badge: "LANGKAH #4 · LAPORKAN",
    tile: "bg-[#1f64eb] text-white",
    border: "border-l-[#1f64eb]",
    chip: "bg-[#1f64eb] text-white",
  },
];

/**
 * Slide 6 — Emergency Rescue Comic Timeline for "Kalau sudah terjadi":
 * Flame-orange halftone header, vertical inked action spine, escalating
 * priority stickers, and interactive "Catat langkah" checkboxes.
 */
export function LaporSlide({ modul }: { modul: ModuleContent }) {
  const reduced = useReducedMotion();
  const [notedSteps, setNotedSteps] = useState<Set<number>>(() => new Set());

  function toggleNoted(idx: number) {
    setNotedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }

  return (
    <SlideCardShell
      variant="rescue"
      kicker="Protokol Penyelamatan · Urutan Wajib"
      title="Kalau ini sudah terlanjur terjadi"
      lede="Urutan ini penting — jangan dibalik. Kerjakan tenang dari langkah pertama supaya kerugian tidak melebar."
      Icon={Siren}
      tone="amber"
      illustration={<ComicRescueSirenArt className="size-[74px]" />}
      headerRight={
        <span className="tabular rounded-lg border border-[#ffd426] bg-[#ffd426] px-2.5 py-0.5 font-black text-[#181412] text-[10.5px] uppercase">
          {notedSteps.size}/{modul.lapor.length} DICATAT
        </span>
      }
    >
      <ol className="relative flex list-none flex-col gap-3.5 p-0">
        {/* Vertical comic action rail on desktop */}
        <span
          aria-hidden
          className="pointer-events-none absolute top-6 bottom-6 left-[21px] hidden w-[3px] rounded-full bg-[#181412]/25 sm:block"
        />

        {modul.lapor.map((step, i) => {
          const level = RESCUE_LEVELS[Math.min(i, RESCUE_LEVELS.length - 1)];
          const isNoted = notedSteps.has(i);

          return (
            <motion.li
              key={step}
              initial={reduced ? false : { opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.055, duration: 0.25 }}
              className="relative flex items-start gap-3.5"
            >
              {/* Numbered Shield Milestone Node */}
              <span
                className={cn(
                  "comic-num-tile tabular relative z-10 inline-flex size-11 shrink-0 items-center justify-center rounded-xl font-black text-base transition-colors",
                  isNoted ? "bg-[#22c55e] text-[#181412]" : level.tile,
                )}
              >
                {isNoted ? (
                  <Check aria-hidden className="size-5 stroke-[3]" />
                ) : (
                  String(i + 1).padStart(2, "0")
                )}
              </span>

              {/* Ruled Action Card */}
              <div
                className={cn(
                  "comic-card-sm flex-1 rounded-2xl border-l-[6px] p-4 transition-colors",
                  isNoted
                    ? "border-l-[#22c55e] bg-[#f0fdf4]"
                    : cn("bg-white", level.border),
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-block rounded-md border-[1.5px] border-[#181412] px-2 py-0.5 font-black text-[10px] uppercase tracking-wider",
                      isNoted ? "bg-[#22c55e] text-[#181412]" : level.chip,
                    )}
                  >
                    {i < RESCUE_LEVELS.length
                      ? level.badge
                      : `LANGKAH #${String(i + 1).padStart(2, "0")}`}
                  </span>

                  <button
                    type="button"
                    aria-pressed={isNoted}
                    onClick={() => toggleNoted(i)}
                    className={cn(
                      "rounded-lg border-[1.5px] border-[#181412] px-2 py-0.5 font-black text-[10px] uppercase transition-colors",
                      isNoted
                        ? "bg-[#22c55e] text-[#181412]"
                        : "bg-[#fcf6e8] text-[#181412] hover:bg-[#ffd426]",
                    )}
                  >
                    {isNoted ? "Dicatat ✓" : "Catat langkah"}
                  </button>
                </div>

                <p className="mt-2 font-bold text-[#181412] text-sm leading-relaxed sm:text-[15.5px]">
                  {step}
                </p>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </SlideCardShell>
  );
}

const KEYPOINT_STYLES = [
  {
    card: "comic-blueprint-panel text-white",
    numTile: "bg-[#ffd426] text-[#181412]",
    text: "text-white",
    stamp: "bg-[#ffd426] text-[#181412]",
    watermark: "text-white/10",
    rivets: true,
  },
  {
    card: "comic-halftone-yellow text-[#181412]",
    numTile: "bg-[#ef4423] text-white",
    text: "text-[#181412]",
    stamp: "bg-white text-[#ef4423]",
    watermark: "text-[#181412]/10",
    rivets: false,
  },
  {
    card: "comic-card-sm bg-[#f0fdf4] text-[#181412]",
    numTile: "bg-[#22c55e] text-[#181412]",
    text: "text-[#181412]",
    stamp: "bg-[#22c55e] text-[#181412]",
    watermark: "text-[#15803d]/10",
    rivets: false,
  },
  {
    card: "comic-card-sm bg-white text-[#181412]",
    numTile: "bg-[#f05a1a] text-white",
    text: "text-[#181412]",
    stamp: "bg-[#ffd426] text-[#181412]",
    watermark: "text-[#181412]/[0.07]",
    rivets: false,
  },
];

/**
 * Slide 7 — Golden Hall-of-Fame Comic Poster for "Poin kunci":
 * Inspired by retro championship prize boards — vibrant alternating color-blocked
 * blueprint/yellow/emerald rule cards with oversized numerals & trophy showcase.
 */
export function KeyPointsSlide({ modul }: { modul: ModuleContent }) {
  const reduced = useReducedMotion();
  const points = modul.poinKunci ?? [];

  return (
    <SlideCardShell
      variant="championship"
      kicker="Ringkasan Utama · Aturan Emas"
      title="Poin kunci"
      lede="Kalau hanya satu bagian yang kamu ingat, simpan aturan-aturan emas di bawah ini."
      Icon={Sparkles}
      tone="success"
      illustration={<ComicTrophyArt tier="gold" className="size-[76px]" />}
      headerRight={
        <span className="comic-sticker inline-flex -rotate-1 rounded-lg bg-[#ef4423] px-2.5 py-0.5 font-black text-white text-[10px] uppercase tracking-wider">
          {points.length} Aturan Emas
        </span>
      }
    >
      <ul
        className={cn(
          "grid list-none gap-4 p-0",
          points.length >= 2 ? "sm:grid-cols-2" : "grid-cols-1",
        )}
      >
        {points.map((item, i) => {
          const style = KEYPOINT_STYLES[i % KEYPOINT_STYLES.length];
          const spanFull = points.length % 2 === 1 && i === points.length - 1;

          return (
            <motion.li
              key={item}
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.24 }}
              className={cn(
                "relative flex flex-col justify-between overflow-hidden rounded-2xl p-5",
                style.card,
                spanFull && "sm:col-span-2",
              )}
            >
              {style.rivets ? (
                <>
                  <span
                    aria-hidden
                    className="comic-rivet absolute top-2.5 right-2.5"
                  />
                  <span
                    aria-hidden
                    className="comic-rivet absolute right-2.5 bottom-2.5"
                  />
                </>
              ) : null}

              {/* Oversized decorative numeral */}
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none absolute right-3 bottom-1 select-none font-black text-6xl leading-none",
                  style.watermark,
                )}
              >
                {String(i + 1).padStart(2, "0")}
              </span>

              <div className="relative z-10 flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "comic-num-tile tabular inline-flex size-9 items-center justify-center rounded-xl font-black text-sm",
                    style.numTile,
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md border-[1.5px] border-[#181412] px-2 py-0.5 font-black text-[9.5px] uppercase tracking-wider",
                    style.stamp,
                  )}
                >
                  <CheckCircle2 aria-hidden className="size-3 stroke-[2.8]" />
                  Wajib Ingat
                </span>
              </div>

              <p
                className={cn(
                  "relative z-10 mt-3.5 font-extrabold text-[15.5px] leading-relaxed",
                  style.text,
                )}
              >
                {item}
              </p>
            </motion.li>
          );
        })}
      </ul>
    </SlideCardShell>
  );
}
