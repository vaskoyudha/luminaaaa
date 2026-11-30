"use client";

import { Check, Clock, Pause, Play, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const DEFAULT_SECONDS = 4 * 60 + 32;

function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Retro-comic arcade scoreboard header for `/simulasi`: mission identity on
 * the left, chunky 3-step indicator (`Mulai → Keputusan → Hasil`) in the
 * center, and a crisp digital countdown + 3D Pause/Resume toggle on the right.
 */
export function MissionStatusBar({
  title = "Simulasi Keamanan Digital",
  description = "Pahami risiko, ambil keputusan yang tepat.",
  steps = ["Mulai", "Keputusan", "Hasil"],
  activeStep = 0,
  budgetSeconds = DEFAULT_SECONDS,
  className,
}: {
  title?: string;
  description?: string;
  steps?: string[];
  activeStep?: number;
  budgetSeconds?: number;
  className?: string;
}) {
  const [remaining, setRemaining] = useState(budgetSeconds);
  const [paused, setPaused] = useState(false);
  const clock = formatClock(remaining);
  const running = !paused && remaining > 0;

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setRemaining((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running]);

  return (
    <section
      aria-label="Status simulasi"
      className={cn(
        "comic-card relative overflow-hidden rounded-[22px] bg-white",
        className,
      )}
    >
      <div aria-hidden="true" className="comic-checker-strip h-2.5 w-full" />
      <div className="flex flex-col gap-4 px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between lg:gap-5">
        <div className="flex min-w-0 items-center gap-3 lg:max-w-[23rem]">
          <span className="comic-num-tile grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#ffd426] text-[#181412]">
            <ShieldCheck
              aria-hidden="true"
              strokeWidth={2.4}
              className="size-5"
            />
          </span>
          <div className="min-w-0">
            <p className="font-black text-[#181412] text-[13.5px] leading-snug tracking-tight">
              {title}
            </p>
            <p className="mt-0.5 font-semibold text-[#5c534c] text-[12px] leading-snug">
              {description}
            </p>
          </div>
        </div>

        <ol
          aria-label="Tahap simulasi"
          className="flex w-full shrink-0 items-start lg:w-[270px]"
        >
          {steps.map((step, index) => {
            const done = index < activeStep;
            const current = index === activeStep;
            return (
              <li
                key={step}
                aria-current={current ? "step" : undefined}
                className="relative flex flex-1 flex-col items-center gap-1.5"
              >
                {index > 0 && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-[13px] right-1/2 left-[-50%] h-[3px]",
                      done || current ? "bg-[#181412]" : "bg-[#e2d8c5]",
                    )}
                  />
                )}
                <span
                  className={cn(
                    "tabular relative z-10 grid size-7 place-items-center rounded-[9px] border-2 border-[#181412] font-black text-[11px]",
                    current
                      ? "bg-[#ef4423] text-white shadow-[2px_2px_0_#181412]"
                      : done
                        ? "bg-[#22c55e] text-[#181412] shadow-[2px_2px_0_#181412]"
                        : "bg-[#fffaf0] text-[#6b6158]",
                  )}
                >
                  {done ? (
                    <Check
                      aria-hidden="true"
                      strokeWidth={3}
                      className="size-3.5"
                    />
                  ) : (
                    index + 1
                  )}
                </span>
                <span
                  className={cn(
                    "text-[10.5px] uppercase tracking-[0.04em] leading-none",
                    current
                      ? "font-black text-[#181412]"
                      : "font-bold text-[#6b6158]",
                  )}
                >
                  {step}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="flex items-center justify-between gap-2.5 border-[#181412]/15 border-t pt-3 lg:justify-end lg:border-0 lg:pt-0">
          <div className="flex items-center gap-2 rounded-[12px] border-2 border-[#181412] bg-[#181412] px-3 py-1.5 text-white shadow-[2.5px_2.5px_0_#ffd426]">
            <Clock
              aria-hidden="true"
              className="size-4 shrink-0 text-[#ffd426]"
            />
            <div
              role="timer"
              aria-live="off"
              aria-label={`Sisa waktu ${clock}`}
              className="flex flex-col leading-none"
            >
              <span className="whitespace-nowrap font-bold text-[9px] text-[#cbd5e1] uppercase tracking-[0.08em]">
                Sisa Waktu
              </span>
              <span className="tabular mt-0.5 font-black font-mono text-[15px] text-[#ffd426]">
                {clock}
              </span>
            </div>
          </div>

          <button
            type="button"
            data-pressable
            className={cn(
              "inline-flex h-10 items-center gap-1.5 rounded-[12px] px-3.5 font-black text-[11px] uppercase tracking-[0.04em]",
              paused ? "comic-btn-green" : "comic-btn-white",
            )}
            aria-pressed={paused}
            onClick={() => setPaused((current) => !current)}
          >
            {paused ? (
              <Play aria-hidden="true" className="size-3.5" />
            ) : (
              <Pause aria-hidden="true" className="size-3.5" />
            )}
            <span>{paused ? "Lanjutkan" : "Pause"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
