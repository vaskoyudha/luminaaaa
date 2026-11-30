"use client";

import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Filter,
  Lightbulb,
  ListChecks,
  Mail,
  Play,
  Route,
  ShieldCheck,
  Sparkles,
  UserRound,
  Wrench,
} from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useAccountProgress } from "@/components/belajar/account-progress-context";
import { Mascot } from "@/components/brand/mascot";
import { ProfilePopup } from "@/components/profil/profile-popup";
import { MissionStatusBar } from "@/components/simulasi/mission-status-bar";
import {
  getSimulasiMeta,
  SimulasiSceneArt,
  type SimulasiVisualAccent,
} from "@/components/simulasi/simulasi-illustrations";
import { useSimulasiSelection } from "@/components/simulasi/simulasi-selection-context";
import type { SimulationContent } from "@/lib/content/schema";
import { cn } from "@/lib/utils";

const CHAPTER_ICONS = [UserRound, Mail, ShieldCheck];

type LevelFilter = "semua" | "pemula" | "menengah" | "lanjutan";

const HERO_THEME: Record<
  SimulasiVisualAccent,
  {
    banner: string;
    artStage: string;
    badgeBg: string;
    highlight: string;
  }
> = {
  orange: {
    banner: "comic-halftone-orange text-white",
    artStage: "bg-[#fff8dc]",
    badgeBg: "bg-[#ffd426] text-[#181412]",
    highlight: "text-[#ffd426]",
  },
  cobalt: {
    banner: "comic-blueprint-panel text-white",
    artStage: "bg-[#fffaf0]",
    badgeBg: "bg-[#ffd426] text-[#181412]",
    highlight: "text-[#ffd426]",
  },
  yellow: {
    banner: "comic-halftone-yellow text-[#181412]",
    artStage: "bg-white",
    badgeBg: "bg-[#181412] text-[#ffd426]",
    highlight: "text-[#d42b08]",
  },
  red: {
    banner: "comic-halftone-red text-white",
    artStage: "bg-[#fffaf0]",
    badgeBg: "bg-[#ffd426] text-[#181412]",
    highlight: "text-[#ffd426]",
  },
  green: {
    banner: "comic-halftone-green text-[#181412]",
    artStage: "bg-white",
    badgeBg: "bg-[#181412] text-[#ffd426]",
    highlight: "text-[#14532d]",
  },
};

const CARD_STAGE_STYLE: Record<
  SimulasiVisualAccent,
  {
    topStrip: string;
    stageBg: string;
    sticker: string;
    ctaIdle: string;
    ctaSelected: string;
    pipFill: string;
  }
> = {
  orange: {
    topStrip: "bg-[#f05a1a]",
    stageBg: "comic-inset-header comic-halftone-orange",
    sticker: "bg-[#181412] text-[#ffd426]",
    ctaIdle:
      "bg-[#ffd426] text-[#181412] group-hover:bg-[#f05a1a] group-hover:text-white",
    ctaSelected: "bg-[#ef4423] text-white",
    pipFill: "bg-[#f05a1a]",
  },
  cobalt: {
    topStrip: "bg-[#1f64eb]",
    stageBg: "comic-inset-header comic-blueprint-panel",
    sticker: "bg-[#ffd426] text-[#181412]",
    ctaIdle:
      "bg-[#1f64eb] text-white group-hover:bg-[#ffd426] group-hover:text-[#181412]",
    ctaSelected: "bg-[#ef4423] text-white",
    pipFill: "bg-[#1f64eb]",
  },
  yellow: {
    topStrip: "bg-[#ffd426]",
    stageBg: "comic-inset-header comic-halftone-yellow",
    sticker: "bg-[#181412] text-[#ffd426]",
    ctaIdle:
      "bg-[#ffd426] text-[#181412] group-hover:bg-[#181412] group-hover:text-[#ffd426]",
    ctaSelected: "bg-[#ef4423] text-white",
    pipFill: "bg-[#f59e0b]",
  },
  red: {
    topStrip: "bg-[#ef4423]",
    stageBg: "comic-inset-header comic-halftone-red",
    sticker: "bg-[#ffd426] text-[#181412]",
    ctaIdle:
      "bg-[#ef4423] text-white group-hover:bg-[#ffd426] group-hover:text-[#181412]",
    ctaSelected: "bg-[#ef4423] text-white",
    pipFill: "bg-[#ef4423]",
  },
  green: {
    topStrip: "bg-[#22c55e]",
    stageBg: "comic-inset-header comic-halftone-green",
    sticker: "bg-[#181412] text-[#ffd426]",
    ctaIdle:
      "bg-[#22c55e] text-[#181412] group-hover:bg-[#181412] group-hover:text-[#ffd426]",
    ctaSelected: "bg-[#ef4423] text-white",
    pipFill: "bg-[#16a34a]",
  },
};

const CHAPTER_THEMES = [
  {
    header: "comic-inset-header comic-halftone-yellow",
    kicker: "text-[#181412]/80",
    phaseText: "text-[#181412]",
    numColor: "text-white",
    iconBox: "bg-white text-[#181412]",
    accentBar: "bg-[#ffd426]",
    phase: "Pemicu Awal",
    cue: "Kenali tanda bahaya pertama",
  },
  {
    header: "comic-inset-header comic-blueprint-panel",
    kicker: "text-[#ffd426]",
    phaseText: "text-white",
    numColor: "text-[#ffd426]",
    iconBox: "bg-white text-[#1f64eb]",
    accentBar: "bg-[#1f64eb]",
    phase: "Uji Ketenangan",
    cue: "Tahan panik & verifikasi jalur",
  },
  {
    header: "comic-inset-header comic-halftone-green",
    kicker: "text-[#181412]/80",
    phaseText: "text-[#181412]",
    numColor: "text-white",
    iconBox: "bg-white text-[#15803d]",
    accentBar: "bg-[#22c55e]",
    phase: "Penutup & Bukti",
    cue: "Simpan bukti aman & evaluasi",
  },
] as const;

function matchesFilter(level: number, filter: LevelFilter): boolean {
  if (filter === "semua") return true;
  if (filter === "pemula") return level <= 2;
  if (filter === "menengah") return level === 3;
  return level >= 4;
}

export function SimulasiHub({
  simulations,
}: {
  simulations: SimulationContent[];
}) {
  const selection = useSimulasiSelection();
  const [localId, setLocalId] = useState(
    simulations[0]?.scenario.scenario.id ?? "",
  );
  const [filter, setFilter] = useState<LevelFilter>("semua");
  const [activeChapter, setActiveChapter] = useState(0);
  const [checkedTipsByMission, setCheckedTipsByMission] = useState<
    Record<string, number[]>
  >({});
  const { simulations: accountSimulations } = useAccountProgress();

  const activeId = selection?.selectedId ?? localId;
  const selectMission = (id: string) => {
    setLocalId(id);
    setActiveChapter(0);
    selection?.setSelectedId(id);
  };

  const completedIds = useMemo(
    () =>
      new Set(
        accountSimulations
          .filter((s) => s.outcome === "success" || s.outcome === "recovery")
          .map((s) => s.scenarioId),
      ),
    [accountSimulations],
  );

  const featured =
    simulations.find((s) => s.scenario.scenario.id === activeId) ??
    simulations[0];

  const filteredSimulations = useMemo(
    () =>
      simulations.filter((s) =>
        matchesFilter(s.scenario.scenario.level, filter),
      ),
    [simulations, filter],
  );

  if (!featured) return null;

  const {
    mission,
    chapterNotes,
    summary,
    tips,
    scenario: { scenario: metaScenario, nodes },
  } = featured;

  const themeMeta = getSimulasiMeta(metaScenario.id);
  const heroPalette = HERO_THEME[themeMeta.accent];
  const isLightBanner =
    themeMeta.accent === "yellow" || themeMeta.accent === "green";
  const endingCount = nodes.filter((n) => n.type === "ending").length;
  const isCompleted = completedIds.has(metaScenario.id);

  const checkedTipIndices = checkedTipsByMission[metaScenario.id] ?? [];
  const allTipsReady =
    tips.length > 0 && checkedTipIndices.length >= tips.length;

  const toggleTip = (tipIndex: number) => {
    setCheckedTipsByMission((prev) => {
      const current = prev[metaScenario.id] ?? [];
      const next = current.includes(tipIndex)
        ? current.filter((idx) => idx !== tipIndex)
        : [...current, tipIndex];
      return { ...prev, [metaScenario.id]: next };
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="comic-scope flex w-full flex-col gap-8 pr-1 pb-8">
        <MissionStatusBar />

        {/* LIVE INTERACTIVE COMIC HERO STAGE */}
        <motion.section
          key={metaScenario.id}
          initial={{ opacity: 0.85, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="comic-card relative overflow-hidden rounded-[24px] bg-white"
        >
          {/* Top Checkered Banner Strip */}
          <div aria-hidden="true" className="comic-checker-strip h-3 w-full" />

          {/* Bold Comic Colored Hero Header */}
          <div
            className={cn(
              "comic-inset-header relative border-[#181412] border-b-[2.5px] px-5 py-6 sm:px-7 sm:py-7",
              heroPalette.banner,
            )}
          >
            <div className="absolute top-4 right-4 z-20 sm:top-5 sm:right-5">
              <ProfilePopup className="size-11" />
            </div>

            <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_235px]">
              <div className="min-w-0 pr-10 lg:pr-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "comic-sticker inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-black text-[10.5px] uppercase tracking-[0.05em]",
                      heroPalette.badgeBg,
                    )}
                  >
                    <ShieldCheck aria-hidden="true" className="size-3.5" />
                    Misi · Level {metaScenario.level}
                  </span>
                  <span className="comic-sticker rounded-full bg-white px-2.5 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-[0.05em]">
                    Fiktif
                  </span>
                  <span className="comic-sticker rounded-full bg-[#181412] px-2.5 py-1 font-black text-[#ffd426] text-[10px] uppercase tracking-[0.06em]">
                    {themeMeta.stamp}
                  </span>
                  {themeMeta.hasDeviceTools && (
                    <span className="comic-sticker inline-flex items-center gap-1 rounded-full bg-[#22c55e] px-2.5 py-1 font-black text-[#181412] text-[10px] uppercase tracking-[0.05em]">
                      <Wrench aria-hidden="true" className="size-3" />
                      Dek Perangkat
                    </span>
                  )}
                  {isCompleted && (
                    <span className="comic-sticker inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 font-black text-[#15803d] text-[10px] uppercase tracking-[0.05em]">
                      <CheckCircle2 aria-hidden="true" className="size-3.5" />
                      Tuntas
                    </span>
                  )}
                </div>

                {/* Bold 3D Extruded Arcade Hero Headline */}
                <motion.h1
                  id="mission-title"
                  initial={{ opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 340,
                    damping: 24,
                  }}
                  className={cn(
                    "mt-3.5 text-balance font-black text-[28px] leading-[1.1] tracking-tight sm:text-[38px]",
                    isLightBanner ? "comic-3d-hero-light" : "comic-3d-hero",
                  )}
                >
                  {mission.title}
                </motion.h1>

                <p
                  className={cn(
                    "mt-3 max-w-xl font-semibold text-sm leading-relaxed",
                    isLightBanner ? "text-[#2c2520]" : "text-white/95",
                  )}
                >
                  {mission.context}
                </p>

                <p
                  className={cn(
                    "mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-extrabold text-[11.5px]",
                    isLightBanner ? "text-[#3a312a]" : "text-[#fff8dc]",
                  )}
                >
                  <span className="inline-flex items-center gap-1">
                    <Clock aria-hidden="true" className="size-3.5" />
                    Perkiraan {mission.duration}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{mission.chapters.length} babak</span>
                  <span aria-hidden="true">·</span>
                  <span>{endingCount} kemungkinan akhir</span>
                </p>
              </div>

              {/* Bespoke Comic SVG Scene Showcase with Animated Sunburst Backdrop */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, rotate: -3 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                whileHover={{ rotate: 1.5, scale: 1.03 }}
                transition={{
                  type: "spring",
                  stiffness: 320,
                  damping: 22,
                }}
                className={cn(
                  "comic-card-sm relative mx-auto flex aspect-[220/148] w-full max-w-[240px] items-center justify-center overflow-hidden rounded-[18px] p-3",
                  heroPalette.artStage,
                )}
              >
                <div
                  aria-hidden="true"
                  className="comic-sunburst-rays pointer-events-none absolute -inset-12 opacity-65"
                />
                <span className="comic-rivet absolute top-2 left-2 z-20" />
                <span className="comic-rivet absolute top-2 right-2 z-20" />
                <SimulasiSceneArt
                  scenarioId={metaScenario.id}
                  className="comic-bob relative z-10 h-full w-full drop-shadow-[0_4px_0_rgba(24,20,18,0.2)]"
                />
              </motion.div>
            </div>
          </div>

          {/* Lower Clean Objective & Action Bar (Flat, Non-Nested) */}
          <div className="flex flex-col gap-4 bg-[#fffaf0] px-5 py-5 sm:px-7">
            <div className="flex items-start gap-3 rounded-[16px] border-2 border-[#181412] bg-white px-4 py-3 shadow-[3px_3px_0_#181412]">
              <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-[10px] border-2 border-[#181412] bg-[#ffd426] text-[#181412]">
                <Sparkles aria-hidden="true" className="size-4" />
              </span>
              <p className="font-semibold text-[#181412] text-sm leading-relaxed">
                <span className="font-black text-[#d42b08]">Tujuanmu: </span>
                {mission.objective}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`/simulasi/${metaScenario.id}`}
                  data-pressable
                  className="comic-btn-red group relative inline-flex min-h-12 items-center gap-2 overflow-hidden rounded-[14px] px-6 font-black text-sm tracking-tight"
                >
                  <span
                    aria-hidden="true"
                    className="comic-shine-sweep pointer-events-none absolute inset-y-0 left-0 w-14 bg-white/30 blur-[1px]"
                  />
                  <span className="relative z-10">Mulai briefing</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="relative z-10 size-4 transition-transform duration-150 group-hover:translate-x-1"
                  />
                </Link>
                <Link
                  href={
                    featured.moduleNo
                      ? `/belajar/${featured.moduleNo}`
                      : "/belajar"
                  }
                  data-pressable
                  className="comic-btn-yellow inline-flex min-h-12 items-center gap-2 rounded-[14px] px-5 font-black text-sm tracking-tight"
                >
                  <BookOpen aria-hidden="true" className="size-4" />
                  Pelajari pola ini
                </Link>
              </div>
              <span className="font-extrabold text-[#5c534c] text-xs">
                {mission.role} · {themeMeta.category}
              </span>
            </div>
          </div>
        </motion.section>

        {/* INTERACTIVE MISSION SWITCHER & LEVEL FILTER DECK */}
        <section aria-label="Pilih misi simulasi" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="comic-3d-section font-black text-[22px] uppercase leading-none tracking-tight sm:text-[25px]">
                Katalog Misi
              </h2>
              <span className="font-extrabold text-[#5c534c] text-xs">
                {simulations.length} level interaktif · Pilih kartu untuk
                pratinjau
              </span>
            </div>

            <fieldset
              aria-label="Filter level simulasi"
              className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0"
            >
              <Filter
                aria-hidden="true"
                className="mr-0.5 size-3.5 text-[#5c534c]"
              />
              {(
                [
                  ["semua", `Semua (${simulations.length})`],
                  ["pemula", "Level 1–2"],
                  ["menengah", "Level 3"],
                  ["lanjutan", "Level 4–5"],
                ] as const
              ).map(([key, label]) => {
                const active = filter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(key)}
                    className={cn(
                      "relative overflow-hidden rounded-[10px] px-3 py-1.5 font-black text-[11px] uppercase tracking-[0.04em] transition-colors",
                      active
                        ? "comic-btn-dark text-[#ffd426]"
                        : "comic-btn-white text-[#181412]",
                    )}
                  >
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </fieldset>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredSimulations.map((item, idx) => {
              const id = item.scenario.scenario.id;
              const missionNumber =
                simulations.findIndex((s) => s.scenario.scenario.id === id) + 1;
              const itemMeta = getSimulasiMeta(id);
              const cardStyle = CARD_STAGE_STYLE[itemMeta.accent];
              const selected = id === metaScenario.id;
              const done = completedIds.has(id);
              const levelNum = item.scenario.scenario.level;
              const itemEndings = item.scenario.nodes.filter(
                (n) => n.type === "ending",
              ).length;

              return (
                <motion.button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => selectMission(id)}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.24,
                    delay: Math.min(idx * 0.035, 0.24),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -5 }}
                  whileTap={{ scale: 0.985 }}
                  className={cn(
                    "comic-card group flex h-full flex-col overflow-hidden rounded-[22px] text-left",
                    selected
                      ? "bg-[#fff8dc] ring-2 ring-[#ef4423] ring-offset-2"
                      : "bg-white",
                  )}
                >
                  {/* Top signature accent bar — checkered ribbon on active card */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      "w-full",
                      selected
                        ? "comic-checker-strip h-2.5"
                        : cn(
                            "h-2 border-[#181412] border-b-2",
                            cardStyle.topStrip,
                          ),
                    )}
                  />

                  {/* Textured Comic Illustration Stage */}
                  <div
                    className={cn(
                      "relative flex h-34 w-full items-center justify-center overflow-hidden px-4 py-3",
                      cardStyle.stageBg,
                    )}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-1/2 size-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/35 blur-md"
                    />

                    {/* Top-left rotated mission sticker */}
                    <span
                      className={cn(
                        "comic-sticker absolute top-2.5 left-2.5 z-10 -rotate-1 rounded-[8px] px-2 py-0.5 font-black text-[9.5px] uppercase tracking-[0.06em]",
                        cardStyle.sticker,
                      )}
                    >
                      Misi {String(missionNumber).padStart(2, "0")} · L
                      {levelNum}
                    </span>

                    {/* Top-right status / feature sticker */}
                    {done ? (
                      <span className="comic-sticker absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-[8px] bg-[#22c55e] px-2 py-0.5 font-black text-[#181412] text-[9.5px] uppercase">
                        <CheckCircle2 aria-hidden="true" className="size-3" />
                        Tuntas
                      </span>
                    ) : itemMeta.hasDeviceTools ? (
                      <span className="comic-sticker absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-[8px] bg-white px-2 py-0.5 font-black text-[#181412] text-[9px] uppercase">
                        <Wrench
                          aria-hidden="true"
                          className="size-2.5 text-[#ef4423]"
                        />
                        Dek Alat
                      </span>
                    ) : selected ? (
                      <span className="comic-sticker absolute top-2.5 right-2.5 z-10 rounded-[8px] bg-[#ef4423] px-2 py-0.5 font-black text-white text-[9px] uppercase tracking-[0.05em]">
                        Aktif
                      </span>
                    ) : null}

                    <SimulasiSceneArt
                      scenarioId={id}
                      className="relative z-10 h-full max-w-[152px] drop-shadow-[0_3px_0_rgba(24,20,18,0.22)] transition-transform duration-200 group-hover:scale-[1.08] group-hover:-rotate-1"
                    />
                  </div>

                  {/* High-craft Cream Comic Body */}
                  <div
                    className={cn(
                      "flex flex-1 flex-col p-4",
                      selected ? "bg-[#fff8dc]" : "bg-[#fffdf9]",
                    )}
                  >
                    {/* Category + 5-pip Level Meter */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-extrabold text-[#5c534c] text-[10.5px]">
                        {itemMeta.category}
                      </span>
                      <span
                        aria-hidden="true"
                        className="flex shrink-0 items-center gap-0.5"
                        title={`Level ${levelNum} dari 5`}
                      >
                        {[1, 2, 3, 4, 5].map((step) => (
                          <span
                            key={step}
                            className={cn(
                              "h-2 w-2.5 rounded-[3px] border border-[#181412]",
                              step <= levelNum ? cardStyle.pipFill : "bg-white",
                            )}
                          />
                        ))}
                      </span>
                    </div>

                    {/* Bold Mission Title */}
                    <h3 className="mt-1.5 line-clamp-2 font-black text-[#181412] text-[15px] leading-snug transition-colors group-hover:text-[#1f64eb]">
                      {item.mission.title}
                    </h3>

                    {/* Punchy 2-line Mission Hook */}
                    <p className="mt-1.5 line-clamp-2 font-medium text-[#5c534c] text-[12px] leading-relaxed">
                      {item.mission.objective}
                    </p>

                    {/* Clean Inked Telemetry Strip */}
                    <div className="mt-3 flex items-center justify-between gap-2 rounded-[10px] border-2 border-[#181412] bg-[#fcf6e8] px-2.5 py-1.5 font-extrabold text-[#181412] text-[10.5px]">
                      <span className="inline-flex items-center gap-1">
                        <Clock
                          aria-hidden="true"
                          className="size-3 text-[#1f64eb]"
                        />
                        {item.mission.duration}
                      </span>
                      <span aria-hidden="true" className="text-[#181412]/30">
                        |
                      </span>
                      <span>{item.mission.chapters.length} babak</span>
                      <span aria-hidden="true" className="text-[#181412]/30">
                        |
                      </span>
                      <span>{itemEndings} akhir</span>
                    </div>

                    {/* Bottom Interactive Footer + Square Comic CTA Tile */}
                    <div className="mt-auto flex items-center justify-between gap-2 pt-3.5">
                      <span
                        className={cn(
                          "font-black text-[11px] uppercase tracking-[0.05em]",
                          selected ? "text-[#d42b08]" : "text-[#181412]",
                        )}
                      >
                        {selected ? "Sedang ditampilkan" : "Pratinjau misi"}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "comic-num-tile inline-flex size-8 shrink-0 items-center justify-center rounded-[10px] transition-all group-hover:translate-x-0.5",
                          selected ? cardStyle.ctaSelected : cardStyle.ctaIdle,
                        )}
                      >
                        <ArrowRight className="size-4 stroke-[2.8]" />
                      </span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* ALUR MISI (3-PANEL ANIMATED COMIC STORYBOARD WITH 3D TYPOGRAPHY) */}
        <section aria-labelledby="chapters-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="comic-num-tile grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#1f64eb] text-white">
                <Route aria-hidden="true" className="size-5 stroke-[2.4]" />
              </span>
              <div>
                <h2
                  id="chapters-heading"
                  className="comic-3d-section font-black text-[24px] uppercase leading-none tracking-tight sm:text-[27px]"
                >
                  Alur misi
                </h2>
                <p className="mt-1 font-bold text-[#5c534c] text-xs">
                  Satu keputusan per babak ·{" "}
                  <span className="font-black text-[#181412]">
                    {mission.title}
                  </span>
                </p>
              </div>
            </div>

            <span className="font-extrabold text-[#5c534c] text-xs">
              Babak aktif:{" "}
              <span className="tabular font-black text-[#181412]">
                {String(activeChapter + 1).padStart(2, "0")}/
                {String(mission.chapters.length).padStart(2, "0")}
              </span>
            </span>
          </div>

          <ol className="grid list-none gap-6 p-0 md:grid-cols-3">
            {mission.chapters.map((chapter, index) => {
              const Icon = CHAPTER_ICONS[index] ?? ShieldCheck;
              const theme = CHAPTER_THEMES[index] ?? CHAPTER_THEMES[0];
              const isFocused = activeChapter === index;
              const chapterNum = String(index + 1).padStart(2, "0");

              return (
                <motion.li
                  key={`${metaScenario.id}-${chapter}`}
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 320,
                    damping: 24,
                    delay: index * 0.08,
                  }}
                  whileHover={{ y: -6 }}
                  onMouseEnter={() => setActiveChapter(index)}
                  onFocus={() => setActiveChapter(index)}
                  className="group relative"
                >
                  <div
                    className={cn(
                      "comic-card flex h-full flex-col overflow-hidden rounded-[22px] bg-[#fffdf9] transition-shadow duration-200",
                      isFocused &&
                        "ring-2 ring-[#181412] ring-offset-2 ring-offset-[#fff9f5]",
                    )}
                  >
                    {/* Spacious Non-Wrapping Comic Storyboard Header with Giant 3D Numeral */}
                    <div
                      className={cn(
                        "relative flex items-center justify-between gap-3 px-4 py-3.5",
                        theme.header,
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={cn(
                            "comic-num-tile grid size-9 shrink-0 place-items-center rounded-[10px] transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-6",
                            theme.iconBox,
                          )}
                        >
                          <Icon
                            aria-hidden="true"
                            className="size-4 stroke-[2.4]"
                          />
                        </span>
                        <div className="min-w-0">
                          <span
                            className={cn(
                              "block whitespace-nowrap font-black text-[10px] uppercase leading-none tracking-[0.1em]",
                              theme.kicker,
                            )}
                          >
                            Babak {chapterNum}
                          </span>
                          <span
                            className={cn(
                              "mt-1 block truncate font-black text-[13.5px] leading-tight tracking-tight",
                              theme.phaseText,
                            )}
                          >
                            {theme.phase}
                          </span>
                        </div>
                      </div>

                      {/* Giant 3D Extruded Arcade Stage Number */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "comic-3d-num tabular shrink-0 -rotate-3 select-none font-black text-[30px] leading-none transition-transform duration-200 group-hover:rotate-0 group-hover:scale-110",
                          theme.numColor,
                        )}
                      >
                        {chapterNum}
                      </span>
                    </div>

                    {/* Story Panel Body */}
                    <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
                      <div className="min-w-0">
                        <h3 className="font-black text-[#181412] text-[16px] leading-snug tracking-tight">
                          {chapter}
                        </h3>
                        <p className="mt-2 font-medium text-[#4a433e] text-[13px] leading-relaxed">
                          {chapterNotes[index]}
                        </p>
                      </div>

                      <div className="space-y-2 border-[#181412]/12 border-t pt-3">
                        <p className="font-extrabold text-[#5c534c] text-[11.5px] leading-snug">
                          {theme.cue}
                        </p>
                        {/* Animated Active Stage Indicator Bar */}
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#181412]/10">
                          <motion.div
                            initial={false}
                            animate={{
                              scaleX: isFocused ? 1 : 0.35,
                              opacity: isFocused ? 1 : 0.45,
                            }}
                            transition={{
                              type: "spring",
                              stiffness: 360,
                              damping: 28,
                            }}
                            style={{ transformOrigin: "left" }}
                            className={cn(
                              "h-full w-full rounded-full",
                              theme.accentBar,
                            )}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Animated Flow Connector Arrow between Storyboard Panels */}
                  {index < mission.chapters.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="comic-btn-red pointer-events-none absolute top-1/2 right-[-26px] z-20 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full md:flex"
                    >
                      <ArrowRight className="comic-arrow-pulse size-4 stroke-[3]" />
                    </span>
                  ) : null}
                </motion.li>
              );
            })}
          </ol>
        </section>

        {/* RINGKASAN MISI + TIPS PENTING (BALANCED 3D EDITORIAL COMIC CARDS) */}
        <div className="grid items-stretch gap-5 md:grid-cols-2">
          {/* RINGKASAN MISI */}
          <motion.section
            key={`summary-${metaScenario.id}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="comic-card flex flex-col overflow-hidden rounded-[22px] bg-white"
          >
            <div
              aria-hidden="true"
              className="comic-checker-strip h-2.5 w-full"
            />
            <div className="comic-inset-header comic-blueprint-panel flex items-center justify-between gap-3 px-5 py-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="comic-num-tile grid size-8 shrink-0 place-items-center rounded-[10px] bg-[#ffd426] text-[#181412]">
                  <ListChecks
                    aria-hidden="true"
                    className="size-4 stroke-[2.6]"
                  />
                </span>
                <h2 className="comic-3d-header-white truncate font-black text-[18px] uppercase leading-none tracking-tight sm:text-[20px]">
                  Ringkasan Misi
                </h2>
              </div>
              <Link
                href={`/simulasi/${metaScenario.id}`}
                data-pressable
                className="comic-btn-yellow inline-flex shrink-0 items-center gap-1 rounded-[10px] px-3 py-1.5 font-black text-[#181412] text-[11px]"
              >
                Mulai
                <ArrowRight
                  aria-hidden="true"
                  className="size-3.5 stroke-[2.8]"
                />
              </Link>
            </div>

            <ul className="comic-paper-ruled flex flex-1 list-none flex-col divide-y divide-[#181412]/10 px-5 py-2.5">
              {summary.map((point, index) => (
                <motion.li
                  key={point}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.22,
                    delay: index * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group flex items-start gap-3.5 py-3.5"
                >
                  <span className="comic-num-tile tabular grid size-8 shrink-0 place-items-center rounded-[10px] bg-[#ffd426] font-black text-[#181412] text-[12px] transition-transform duration-150 group-hover:scale-110 group-hover:-rotate-3">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="flex-1 pt-0.5 font-semibold text-[#181412] text-[13.5px] leading-relaxed">
                    {point}
                  </p>
                </motion.li>
              ))}
            </ul>

            {/* Balanced Mission Launch Strip Footer (matches Pesan Lumina height) */}
            <div className="flex items-center justify-between gap-3 border-[#181412] border-t-2 bg-[#eef4ff] px-5 py-3.5">
              <div className="min-w-0">
                <p className="truncate font-black text-[#181412] text-[12px] leading-tight">
                  Siap uji instingmu?
                </p>
                <p className="mt-0.5 truncate font-bold text-[#3b4b6b] text-[11px]">
                  {mission.duration} · {mission.chapters.length} babak ·{" "}
                  {endingCount} akhir
                </p>
              </div>
              <Link
                href={`/simulasi/${metaScenario.id}`}
                data-pressable
                className="comic-btn-blue inline-flex shrink-0 items-center gap-1.5 rounded-[11px] px-3.5 py-2 font-black text-[11.5px] text-white"
              >
                <Play aria-hidden="true" className="size-3.5 fill-current" />
                Mainkan
              </Link>
            </div>
          </motion.section>

          {/* TIPS PENTING (INTERACTIVE READINESS CHECKLIST) */}
          <motion.section
            key={`tips-${metaScenario.id}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.28,
              delay: 0.06,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="comic-card flex flex-col overflow-hidden rounded-[22px] bg-white"
          >
            <div
              aria-hidden="true"
              className="h-2.5 w-full border-[#181412] border-b-2 bg-[#ef4423]"
            />
            <div className="comic-inset-header comic-halftone-yellow flex items-center justify-between gap-3 px-5 py-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="comic-num-tile grid size-8 shrink-0 place-items-center rounded-[10px] bg-[#ef4423] text-white">
                  <Lightbulb
                    aria-hidden="true"
                    className="size-4 stroke-[2.6]"
                  />
                </span>
                <h2 className="comic-3d-header-gold truncate font-black text-[18px] uppercase leading-none tracking-tight sm:text-[20px]">
                  Tips Penting
                </h2>
              </div>
              <span
                className={cn(
                  "tabular shrink-0 rounded-[9px] border-2 border-[#181412] px-2.5 py-1 font-black text-[10px] uppercase tracking-[0.06em] shadow-[2px_2px_0_#181412] transition-colors",
                  allTipsReady
                    ? "bg-[#22c55e] text-[#181412]"
                    : "bg-[#181412] text-[#ffd426]",
                )}
              >
                {allTipsReady
                  ? "Semua Siap!"
                  : `Siap ${checkedTipIndices.length}/${tips.length}`}
              </span>
            </div>

            <ul className="flex flex-1 list-none flex-col divide-y divide-[#181412]/10 bg-[#fffdf9] px-5 py-2.5">
              {tips.map((tip, index) => {
                const isChecked = checkedTipIndices.includes(index);
                return (
                  <motion.li
                    key={tip}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.22,
                      delay: index * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="py-2"
                  >
                    <button
                      type="button"
                      aria-pressed={isChecked}
                      onClick={() => toggleTip(index)}
                      className={cn(
                        "group flex w-full items-start gap-3.5 rounded-[12px] px-2 py-2 text-left transition-colors",
                        isChecked ? "bg-[#ecfdf3]" : "hover:bg-[#fff8dc]/70",
                      )}
                    >
                      <motion.span
                        key={isChecked ? "checked" : "idle"}
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 18,
                        }}
                        className={cn(
                          "comic-num-tile tabular grid size-8 shrink-0 place-items-center rounded-[10px] font-black text-[12px] transition-transform duration-150 group-hover:scale-105",
                          isChecked
                            ? "bg-[#22c55e] text-[#181412]"
                            : "bg-[#ef4423] text-white",
                        )}
                      >
                        {isChecked ? (
                          <Check
                            aria-hidden="true"
                            className="size-4 stroke-[3]"
                          />
                        ) : (
                          String(index + 1).padStart(2, "0")
                        )}
                      </motion.span>
                      <span className="flex-1 pt-0.5">
                        <span
                          className={cn(
                            "block font-semibold text-[13.5px] leading-relaxed transition-colors",
                            isChecked
                              ? "text-[#14532d] line-through decoration-[#16a34a]/60"
                              : "text-[#181412]",
                          )}
                        >
                          {tip}
                        </span>
                        <span className="mt-0.5 block font-bold text-[#7c7166] text-[10.5px]">
                          {isChecked
                            ? "Sudah dicatat di kepala"
                            : "Ketuk untuk tandai sudah paham"}
                        </span>
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </ul>

            <div className="flex items-center gap-3 border-[#181412] border-t-2 bg-[#fff8dc] px-5 py-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-[11px] border-2 border-[#181412] bg-white shadow-[2.5px_2.5px_0_#181412]">
                <Mascot className="comic-bob size-7" />
              </span>
              <p className="font-bold text-[#3a312a] text-[11.5px] leading-snug">
                <strong className="font-black text-[#181412]">
                  Pesan Lumina:
                </strong>{" "}
                Jeda 10 detik saat merasa didesak—itu cukup untuk membongkar
                hampir semua jebakan.
              </p>
            </div>
          </motion.section>
        </div>
      </div>
    </MotionConfig>
  );
}
