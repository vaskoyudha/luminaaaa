"use client";

import { ArrowRight, Compass, Gamepad2, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccountProgress } from "@/components/belajar/belajar-progress";
import { ComicRadarClockArt } from "@/components/belajar/comic-illustrations";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { nextStep } from "@/lib/learning/path";

export function LearningPath({ playable = [] }: { playable?: string[] }) {
  const { progress, modules } = useAccountProgress();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  if (!progress || !now)
    return (
      <Skeleton
        className="h-36 w-full rounded-[24px]"
        aria-label="Memuat langkah belajar"
      />
    );
  const step = nextStep(progress, now, modules, playable);
  const doneCount = progress.completedModules.length;
  const totalCount = modules.length || 12;

  return (
    <section
      data-testid="learning-step"
      className="relative pt-4"
      aria-label="Langkah berikutnya"
    >
      {/* Floating Overlapping Pill Header (Reference Image 4: • Benefit Peserta & Hadiah •) */}
      <div className="pointer-events-none relative z-10 -mb-4 flex justify-center">
        <span className="comic-sticker inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-5 py-1.5 font-black text-[#181412] text-xs uppercase tracking-[0.12em]">
          <span
            aria-hidden
            className="size-2 rounded-full border-[1.5px] border-[#181412] bg-white"
          />
          Langkah Berikutnya Di Jalurmu
          <span
            aria-hidden
            className="size-2 rounded-full border-[1.5px] border-[#181412] bg-white"
          />
        </span>
      </div>

      <div className="comic-blueprint-panel relative overflow-hidden rounded-[24px] p-5 pt-8 text-white sm:p-6 sm:pt-8">
        <span aria-hidden className="comic-rivet absolute top-3 left-3" />
        <span aria-hidden className="comic-rivet absolute top-3 right-3" />
        <span aria-hidden className="comic-rivet absolute bottom-3 left-3" />
        <span aria-hidden className="comic-rivet absolute right-3 bottom-3" />

        <div className="grid items-center gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)]">
          {/* Left: Recessed Darker-Blue Mission Box (Reference Image 4) */}
          <div className="rounded-2xl border-2 border-[#181412] bg-[#1342ab]/90 p-4 shadow-[3px_3px_0_#181412] sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="comic-sticker inline-flex -rotate-1 items-center gap-1.5 rounded-lg bg-gradient-to-b from-[#5be88e] to-[#16a34a] px-2.5 py-0.5 font-black text-[#181412] text-[10px] uppercase tracking-wider">
                <Sparkles aria-hidden className="size-3" />
                Langkah berikutnya
              </span>
              <span className="tabular font-black text-[11px] text-[#ffd426]">
                {String(doneCount).padStart(2, "0")} /{" "}
                {String(totalCount).padStart(2, "0")} SELESAI
              </span>
            </div>

            <div className="mt-3.5 flex items-start gap-3">
              <span
                aria-hidden
                className="comic-num-tile inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-[#ffeb5e] to-[#f0b100] text-[#181412]"
              >
                <Compass className="size-5 stroke-[2.6]" />
              </span>
              <div className="min-w-0">
                <h2 className="font-black text-white text-xl leading-snug">
                  {step.title}
                </h2>
                <p className="mt-1 font-semibold text-sm text-white/90 leading-relaxed">
                  {step.reason}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <Button
                asChild
                className="comic-btn-yellow min-h-11 rounded-xl px-5 font-black text-xs"
              >
                <Link href={step.href} data-pressable>
                  {step.kind === "review" || step.kind === "practice"
                    ? "Mulai latihan"
                    : "Buka materi"}
                  <ArrowRight aria-hidden className="size-4 stroke-[2.6]" />
                </Link>
              </Button>
              {step.scenarioId ? (
                <Button
                  asChild
                  variant="outline"
                  className="comic-btn-white min-h-11 rounded-xl px-5 font-black text-xs hover:bg-transparent"
                >
                  <Link href={`/simulasi/${step.scenarioId}`} data-pressable>
                    <Gamepad2 aria-hidden className="size-4 text-[#ef4423]" />
                    Praktikkan skenario ini
                  </Link>
                </Button>
              ) : null}
            </div>
          </div>

          {/* Right: Yellow Halftone Retro Radar Clock Showcase (Reference Image 5!) */}
          <div className="comic-halftone-yellow flex flex-col items-center justify-between rounded-2xl p-4 text-center text-[#181412]">
            <div className="flex w-full items-center justify-between gap-2">
              <span className="rounded-md border-[1.5px] border-[#181412] bg-[#181412] px-2 py-0.5 font-black text-[#ffd426] text-[9.5px] uppercase tracking-wider">
                RADAR LUMINA
              </span>
              <span className="rounded-md border-[1.5px] border-[#181412] bg-[#22c55e] px-2 py-0.5 font-black text-[#181412] text-[9.5px] uppercase">
                {step.scenarioId ? "ADA SIMULASI" : "MODUL AKTIF"}
              </span>
            </div>

            <ComicRadarClockArt
              leftLabel={step.kind === "review" ? "ULANG" : "SIAGA"}
              rightLabel={`${doneCount}/${totalCount}`}
              className="comic-bob my-2 h-[112px] w-[196px]"
            />

            <div className="grid w-full grid-cols-3 gap-1.5">
              <div className="comic-card-sm rounded-xl bg-white px-2 py-1.5">
                <span className="tabular block font-black text-[#1f64eb] text-xs">
                  {doneCount}/{totalCount}
                </span>
                <span className="block font-bold text-[#574c44] text-[9px]">
                  Selesai
                </span>
              </div>
              <div className="comic-card-sm rounded-xl bg-white px-2 py-1.5">
                <span className="tabular block font-black text-[#ef4423] text-xs">
                  {progress.badges.length}
                </span>
                <span className="block font-bold text-[#574c44] text-[9px]">
                  Lencana
                </span>
              </div>
              <div className="comic-card-sm rounded-xl bg-white px-2 py-1.5">
                <span className="block font-black text-[#15803d] text-xs">
                  60%+
                </span>
                <span className="block font-bold text-[#574c44] text-[9px]">
                  Lulus Kuis
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
