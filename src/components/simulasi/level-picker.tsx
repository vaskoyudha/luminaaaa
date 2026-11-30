"use client";

import { ArrowRight, CheckCircle2, Lock } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useAccountProgress } from "@/components/belajar/account-progress-context";
import {
  getSimulasiMeta,
  SimulasiSceneArt,
  type SimulasiVisualAccent,
} from "@/components/simulasi/simulasi-illustrations";
import { useSimulasiSelection } from "@/components/simulasi/simulasi-selection-context";
import { cn } from "@/lib/utils";

export type LevelEntry = {
  id: string;
  title: string;
  note: string;
  image?: string;
  href?: string;
};

const THUMB_BG: Record<SimulasiVisualAccent, string> = {
  orange: "comic-halftone-orange comic-inset-flush",
  cobalt: "comic-blueprint-panel comic-inset-flush",
  yellow: "comic-halftone-yellow comic-inset-flush",
  red: "comic-halftone-red comic-inset-flush",
  green: "comic-halftone-green comic-inset-flush",
};

/**
 * Retro-comic Level Picker for the simulation right rail: crisp scoreboard
 * layout with checkered header strip, high-contrast 3D heading, flat divided rows
 * (zero card-in-card nesting), full readable titles, and bespoke SVG scene art.
 */
export function LevelPicker({
  available,
  planned,
}: {
  available: LevelEntry[];
  planned: LevelEntry[];
}) {
  const { simulations } = useAccountProgress();
  const selection = useSimulasiSelection();
  const completedIds = new Set(
    simulations
      .filter((s) => s.outcome === "success" || s.outcome === "recovery")
      .map((s) => s.scenarioId),
  );

  return (
    <section
      aria-labelledby="level-picker-heading"
      className="comic-card overflow-hidden rounded-[22px] bg-white"
    >
      <div aria-hidden="true" className="comic-checker-strip h-2.5 w-full" />
      <div className="flex items-center justify-between gap-2 border-[#181412] border-b-[2.5px] bg-[#181412] px-4 py-3.5">
        <h2
          id="level-picker-heading"
          className="comic-3d-header-white font-black text-[15px] uppercase leading-none tracking-[0.04em]"
        >
          Level simulasi
        </h2>
        <span className="tabular rounded-[8px] border-2 border-[#181412] bg-[#ffd426] px-2.5 py-0.5 font-black text-[#181412] text-[10px] uppercase tracking-[0.05em]">
          {available.length} siap
        </span>
      </div>

      <ul className="list-none divide-y-2 divide-[#181412]/10 bg-[#fffdf9] p-0">
        {available.map((level, index) => {
          const meta = getSimulasiMeta(level.id);
          const done = completedIds.has(level.id);
          const isSelected = selection?.selectedId === level.id;
          return (
            <li key={level.id} className="relative">
              {isSelected ? (
                <motion.span
                  layoutId="level-picker-active"
                  aria-hidden="true"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="pointer-events-none absolute inset-0 bg-[#fff6cc]"
                />
              ) : null}
              <Link
                href={level.href ?? `/simulasi/${level.id}`}
                onMouseEnter={() => selection?.setSelectedId(level.id)}
                onFocus={() => selection?.setSelectedId(level.id)}
                className={cn(
                  "group relative z-10 flex items-center gap-3 px-3.5 py-3 transition-colors duration-150",
                  !isSelected && "hover:bg-[#fcf6e8]",
                )}
              >
                <span
                  aria-hidden="true"
                  className="relative grid h-11 w-14 shrink-0 place-items-center overflow-hidden rounded-[10px] border-2 border-[#181412] shadow-[2px_2px_0_#181412] transition-transform duration-150 group-hover:-rotate-2 group-hover:scale-105"
                >
                  <span
                    className={cn(
                      "grid h-full w-full place-items-center p-1",
                      THUMB_BG[meta.accent],
                    )}
                  >
                    <SimulasiSceneArt
                      scenarioId={level.id}
                      className="h-full w-full drop-shadow-[0_1.5px_0_rgba(24,20,18,0.25)] transition-transform duration-150 group-hover:scale-105"
                    />
                  </span>
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-1.5">
                    <span className="line-clamp-2 font-black text-[#181412] text-[12.5px] leading-snug group-hover:text-[#1f64eb]">
                      {level.title}
                    </span>
                    {done && (
                      <CheckCircle2
                        aria-label="Selesai"
                        className="mt-0.5 size-3.5 shrink-0 fill-[#22c55e] text-[#181412]"
                      />
                    )}
                  </span>
                  <span className="mt-1 flex items-center gap-1.5 font-bold text-[#6b6158] text-[10.5px]">
                    <span className="tabular font-black text-[#181412]/70">
                      #{String(index + 1).padStart(2, "0")}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{level.note}</span>
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className={cn(
                    "comic-num-tile grid size-7 shrink-0 place-items-center rounded-[8px] transition-all group-hover:translate-x-0.5",
                    isSelected
                      ? "bg-[#ef4423] text-white"
                      : "bg-[#ffd426] text-[#181412] group-hover:bg-[#181412] group-hover:text-[#ffd426]",
                  )}
                >
                  <ArrowRight className="size-3.5 stroke-[2.8]" />
                </span>
              </Link>
            </li>
          );
        })}

        {planned.map((level) => (
          <li key={level.id}>
            <div className="flex items-center gap-3 bg-[#fbf7ee] px-3.5 py-3 opacity-80">
              <span
                aria-hidden="true"
                className="grid h-11 w-14 shrink-0 place-items-center rounded-[10px] border-2 border-[#181412]/35 border-dashed bg-[#ece3d3] text-[#6b6158]"
              >
                <Lock className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold text-[#5c534c] text-[12px] leading-snug">
                  {level.title}
                </span>
                <span className="mt-0.5 block truncate text-[#8a8077] text-[10.5px]">
                  {level.note}
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#181412]/30 bg-white px-2 py-0.5 font-extrabold text-[#6b6158] text-[9px] uppercase">
                <Lock aria-hidden="true" className="size-2.5" />
                Rencana
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
