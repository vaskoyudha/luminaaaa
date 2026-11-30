"use client";

import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  type LucideIcon,
  MessageSquare,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { BADGE_LABEL } from "@/components/belajar/belajar-progress";
import { ComicTrophyArt } from "@/components/belajar/comic-illustrations";
import { BADGE_FOR_MODULE } from "@/lib/progress";
import { cn } from "@/lib/utils";

export type SlideId =
  | "tujuan"
  | "anatomi"
  | "contoh"
  | "checklist"
  | "kuis"
  | "lapor"
  | "poin-kunci";

export interface ModulSlideItem {
  id: SlideId;
  label: string;
  shortLabel: string;
  Icon: LucideIcon;
}

interface ModulTocProps {
  slides: ModulSlideItem[];
  activeIndex: number;
  visitedIds: ReadonlySet<SlideId>;
  quizPassed: boolean;
  quizScore: number;
  quizTotal: number;
  moduleNo: number;
  moduleCompleted: boolean;
  onSelect: (index: number) => void;
}

function computeSlideProgressPct(
  slides: ModulSlideItem[],
  visitedIds: ReadonlySet<SlideId>,
  quizPassed: boolean,
  moduleCompleted: boolean,
) {
  if (moduleCompleted) return 100;
  if (slides.length === 0) return 0;
  const visitedCount = slides.filter((s) => visitedIds.has(s.id)).length;
  const raw =
    Math.round((visitedCount / slides.length) * 85) + (quizPassed ? 15 : 0);
  return Math.min(100, raw);
}

/**
 * Cartoon scoreboard sticky "Isi modul" stepper sidebar for desktop viewports:
 * checkered strip, dark scoreboard header, mini inked status blocks (M-M-S-K
 * scoreboard rhythm), numbered square step tiles, yellow halftone trophy
 * reward card, and arcade Companion CTA.
 */
export function ModulTocSidebar({
  slides,
  activeIndex,
  visitedIds,
  quizPassed,
  quizScore,
  quizTotal,
  moduleNo,
  moduleCompleted,
  onSelect,
}: ModulTocProps) {
  const pct = computeSlideProgressPct(
    slides,
    visitedIds,
    quizPassed,
    moduleCompleted,
  );
  const badgeId = BADGE_FOR_MODULE[moduleNo];
  const badgeLabel =
    (badgeId && BADGE_LABEL[badgeId]) || `Penjaga Modul ${moduleNo}`;

  return (
    <aside className="appnext-toc hidden lg:block" aria-label="Isi modul">
      <div className="belajar-stepper-card overflow-hidden rounded-[22px]">
        <div aria-hidden className="comic-checker-strip" />

        {/* Dark scoreboard header */}
        <div className="flex items-center justify-between gap-3 border-[#181412] border-b-[2.5px] bg-[#181412] px-4 py-3 text-white">
          <div className="min-w-0">
            <p className="font-black text-[#ffd426] text-[11px] uppercase tracking-[0.14em]">
              Isi modul
            </p>
            <p className="tabular mt-0.5 font-extrabold text-sm text-white">
              Halaman {activeIndex + 1} / {slides.length}
            </p>
          </div>
          <span className="tabular inline-flex items-center justify-center rounded-xl border-2 border-[#ffd426] bg-[#ffd426] px-2.5 py-1 font-black text-[#181412] text-xs">
            {pct}%
          </span>
        </div>

        {/* Mini inked scoreboard square strip (inspired by reference image 2) */}
        <div
          aria-hidden
          className="border-[#181412] border-b-2 bg-[#fcf6e8] px-3.5 py-2.5"
        >
          <div className="flex items-center gap-1.5">
            {slides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              const isDone =
                slide.id === "kuis" ? quizPassed : visitedIds.has(slide.id);
              return (
                <span
                  key={slide.id}
                  className={cn(
                    "tabular flex h-6 flex-1 items-center justify-center rounded-md border-[1.5px] border-[#181412] font-black text-[10px]",
                    isActive
                      ? "bg-[#ffd426] text-[#181412] shadow-[1.5px_1.5px_0_#181412]"
                      : isDone
                        ? "bg-[#22c55e] text-[#181412]"
                        : "bg-white text-[#4a433e]",
                  )}
                >
                  {idx + 1}
                </span>
              );
            })}
          </div>
        </div>

        {/* Stepper list */}
        <nav aria-label="Daftar halaman modul" className="bg-white p-2.5">
          <ol className="flex list-none flex-col gap-1.5 p-0">
            {slides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              const isVisited = visitedIds.has(slide.id);
              const isQuiz = slide.id === "kuis";
              const isDoneStep = isQuiz ? quizPassed : isVisited && !isActive;

              return (
                <li key={slide.id}>
                  <button
                    type="button"
                    data-pressable
                    aria-current={isActive ? "step" : undefined}
                    onClick={() => onSelect(idx)}
                    className={cn(
                      "group relative flex w-full items-center gap-2.5 rounded-xl border-2 px-2.5 py-2 text-left transition-all",
                      isActive
                        ? "border-[#181412] bg-[#ffd426] shadow-[3px_3px_0_#181412]"
                        : isDoneStep
                          ? "border-[#181412]/25 bg-[#fcf6e8] hover:border-[#181412] hover:bg-[#fff8dc]"
                          : "border-transparent bg-white hover:border-[#181412] hover:bg-[#fcf6e8]",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "comic-num-tile tabular inline-flex size-7 shrink-0 items-center justify-center rounded-lg font-black text-xs",
                        isActive
                          ? "bg-[#ef4423] text-white"
                          : isDoneStep
                            ? "bg-[#22c55e] text-[#181412]"
                            : "bg-white text-[#181412]",
                      )}
                    >
                      {isDoneStep ? (
                        <Check className="size-3.5 stroke-[3]" />
                      ) : (
                        idx + 1
                      )}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block truncate text-[13px] leading-snug",
                          isActive
                            ? "font-black text-[#181412]"
                            : isDoneStep
                              ? "font-bold text-[#181412]"
                              : "font-semibold text-[#4a433e] group-hover:text-[#181412]",
                        )}
                      >
                        {slide.label}
                      </span>
                      {isQuiz && quizPassed ? (
                        <span className="tabular mt-0.5 block font-extrabold text-[#15803d] text-[10.5px]">
                          LULUS · {quizScore}/{quizTotal} BENAR
                        </span>
                      ) : null}
                    </span>

                    {isQuiz && quizPassed ? (
                      <CheckCircle2
                        aria-hidden
                        className="size-4 shrink-0 text-[#15803d]"
                      />
                    ) : isActive ? (
                      <ChevronRight
                        aria-hidden
                        className="size-4 shrink-0 text-[#181412] stroke-[2.8]"
                      />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Yellow halftone Target Badge + Companion Arcade Button */}
        <div className="space-y-3 border-[#181412] border-t-2 bg-[#fcf6e8] p-3.5">
          <div
            className={cn(
              "flex items-center gap-2.5 rounded-xl border-2 border-[#181412] p-2.5 shadow-[3px_3px_0_#181412]",
              moduleCompleted ? "bg-[#dcfce7]" : "bg-[#ffd426]",
            )}
          >
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#181412] bg-white p-1 shadow-[2px_2px_0_#181412]">
              <ComicTrophyArt tier="gold" className="size-10" />
            </div>
            <div className="min-w-0">
              <p className="font-black text-[#181412]/80 text-[10px] uppercase tracking-wider">
                {moduleCompleted ? "Lencana diraih!" : "Target lencana"}
              </p>
              <p className="truncate font-black text-[#181412] text-xs">
                {badgeLabel}
              </p>
            </div>
          </div>

          <Link
            href={`/companion?modul=${moduleNo}`}
            data-pressable
            className="comic-btn-blue flex min-h-10 w-full items-center justify-center gap-2 rounded-xl px-3 py-2 font-black text-white text-xs"
          >
            <MessageSquare aria-hidden className="size-3.5" />
            Tanya AI soal modul ini
          </Link>
        </div>
      </div>
    </aside>
  );
}

/**
 * Compact comic progress bar & drawer for mobile/tablet viewports (< lg).
 */
export function ModulMobileStepper({
  slides,
  activeIndex,
  visitedIds,
  quizPassed,
  moduleCompleted,
  onSelect,
}: Omit<ModulTocProps, "quizScore" | "quizTotal" | "moduleNo">) {
  const [expanded, setExpanded] = useState(false);
  const current = slides[activeIndex];
  const pct = computeSlideProgressPct(
    slides,
    visitedIds,
    quizPassed,
    moduleCompleted,
  );

  return (
    <div className="belajar-stepper-card overflow-hidden rounded-2xl lg:hidden">
      <button
        type="button"
        onClick={() => setExpanded((open) => !open)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-3 bg-[#181412] px-4 py-3 text-left text-white"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="tabular font-black text-[#ffd426] text-[11px] uppercase tracking-wider">
              Halaman {activeIndex + 1}/{slides.length}
            </span>
            <span aria-hidden className="text-white/50">
              ·
            </span>
            <span className="truncate font-extrabold text-sm text-white">
              {current?.label}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full border border-white/25 bg-white/15">
            <div
              className="h-full rounded-full bg-[#ffd426] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border-2 border-[#ffd426] bg-[#ffd426] text-[#181412]">
          <ChevronDown
            aria-hidden
            className={cn(
              "size-4 stroke-[2.8] transition-transform duration-200",
              expanded && "rotate-180",
            )}
          />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.nav
            aria-label="Daftar halaman modul mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-[#181412] border-t-2 bg-[#fcf6e8]"
          >
            <ol className="flex list-none flex-col gap-1.5 p-2.5">
              {slides.map((slide, idx) => {
                const isActive = idx === activeIndex;
                const isDoneStep =
                  slide.id === "kuis"
                    ? quizPassed
                    : visitedIds.has(slide.id) && !isActive;
                return (
                  <li key={slide.id}>
                    <button
                      type="button"
                      aria-current={isActive ? "step" : undefined}
                      onClick={() => {
                        onSelect(idx);
                        setExpanded(false);
                      }}
                      className={cn(
                        "flex min-h-10 w-full items-center gap-2.5 rounded-xl border-2 px-3 py-2 text-left text-sm",
                        isActive
                          ? "border-[#181412] bg-[#ffd426] font-black text-[#181412] shadow-[2px_2px_0_#181412]"
                          : "border-transparent bg-white font-bold text-[#181412] hover:border-[#181412]",
                      )}
                    >
                      <span className="tabular w-5 font-black text-xs">
                        {isDoneStep ? (
                          <Check className="size-4 text-[#15803d] stroke-[3]" />
                        ) : (
                          `${idx + 1}.`
                        )}
                      </span>
                      <span className="flex-1 truncate">{slide.label}</span>
                      {slide.id === "kuis" && !quizPassed ? (
                        <HelpCircle
                          aria-hidden
                          className="size-3.5 text-[#4a433e]"
                        />
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ol>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
