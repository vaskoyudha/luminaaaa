"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useStoredProgress } from "@/components/belajar/belajar-progress";
import { Button } from "@/components/ui/button";

/**
 * The B → C handoff from `docs/plan.md`: every course opens its matching
 * simulation directly. Styled in Lumina's cartoon comic arcade frame so the
 * jump from reading into live simulation feels like entering a bonus stage.
 */
export function CourseSimulationCta({
  moduleNo,
  scenarioId,
}: {
  moduleNo: number;
  scenarioId: string | null;
}) {
  const progress = useStoredProgress();
  const done = progress?.completedModules.includes(moduleNo) ?? false;

  const href = scenarioId
    ? `/simulasi/${scenarioId}`
    : `/simulasi/pola-${moduleNo}`;
  const practice = !scenarioId;

  return (
    <section
      id="simulasi"
      aria-label="Lanjut ke simulasi"
      className="comic-blueprint-panel relative scroll-mt-24 overflow-hidden rounded-[22px] p-4 text-white sm:p-5"
    >
      <span aria-hidden className="comic-rivet absolute top-2.5 left-2.5" />
      <span aria-hidden className="comic-rivet absolute top-2.5 right-2.5" />
      <span aria-hidden className="comic-rivet absolute bottom-2.5 left-2.5" />
      <span aria-hidden className="comic-rivet absolute right-2.5 bottom-2.5" />

      <div className="flex flex-col gap-3.5 px-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <span
            aria-hidden
            className="comic-num-tile inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#ffd426] text-[#181412]"
          >
            <Sparkles className="size-5 stroke-[2.5]" />
          </span>
          <div className="min-w-0">
            <p className="font-black text-[#ffd426] text-xs uppercase tracking-wider">
              {done ? "Stage Bonus Terbuka!" : "Latihan pola"}
            </p>
            <p className="mt-0.5 font-extrabold text-base text-white">
              {done ? "Modul selesai" : "Uji instingmu di simulasi"}
            </p>
            <p className="mt-0.5 font-medium text-sm text-white/90">
              {done
                ? practice
                  ? "Uji pola ini lewat latihan keputusan singkat dari modul yang baru kamu selesaikan."
                  : "Uji pola ini di simulasi yang cocok dengan modul ini."
                : practice
                  ? "Buka latihan keputusan singkat dari modul ini kapan saja."
                  : "Buka simulasi yang cocok dengan modul ini kapan saja."}
            </p>
          </div>
        </div>

        <Button
          asChild
          className="comic-btn-yellow min-h-11 w-fit shrink-0 rounded-xl px-5 font-black text-[#181412]"
        >
          <Link href={href} data-pressable>
            {done
              ? practice
                ? "Lanjut ke latihan pola"
                : "Lanjut ke simulasi"
              : practice
                ? "Buka latihan pola"
                : "Buka simulasi"}
            <ArrowRight aria-hidden className="size-4 stroke-[2.6]" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
