"use client";

import { Check, Radio, Sparkles } from "lucide-react";
import Image from "next/image";
import * as React from "react";
import { LuminaCommandRadarArt } from "@/components/companion/agent-illustrations";
import { SHIMMER_TEXT_CLASS } from "@/components/companion/thinking-row";
import { cn } from "@/lib/utils";

export type CommanderPhase =
  | "reading"
  | "recognising"
  | "preparing"
  | "delegating"
  | "done"
  | "stopped";

const STATUS: Record<CommanderPhase, string> = {
  reading: "Membaca pesan dan lampiran…",
  recognising: "Mengenali pola",
  preparing: "Menyiapkan agen",
  delegating: "Menjalankan agen",
  done: "Selesai",
  stopped: "Berhenti sebelum selesai",
};

export function CommanderCard({
  phase,
  announcement,
  source,
  startedAt,
}: {
  phase: CommanderPhase;
  announcement?: string;
  source?: "model" | "fallback";
  /** Epoch ms when the run left the client; null hides the counter. */
  startedAt?: number;
}) {
  const settled = phase === "done" || phase === "stopped";
  const stopped = phase === "stopped";
  const waiting = !settled && phase !== "preparing";
  const [elapsed, setElapsed] = React.useState(0);

  React.useEffect(() => {
    if (!waiting || startedAt === undefined) {
      setElapsed(0);
      return;
    }
    setElapsed(Date.now() - startedAt);
    const timer = window.setInterval(() => {
      setElapsed(Date.now() - startedAt);
    }, 100);
    return () => window.clearInterval(timer);
  }, [waiting, startedAt]);

  return (
    <div className="comic-scope flex flex-col gap-2.5">
      {/* Open Commander Speech Dispatch: Avatar + Playful Comic Speech Bubble */}
      <div className="flex items-start gap-3">
        {/* Lumina Portrait Column with Live Sonar Ring */}
        <div className="relative mt-0.5 shrink-0">
          {!settled ? (
            <span
              aria-hidden
              className="comic-signal-ring pointer-events-none absolute -inset-1 rounded-[16px] border-2 border-[#f05a1a] bg-[#f05a1a]/15"
            />
          ) : null}
          <span className="comic-portrait-tile relative block size-11 overflow-hidden rounded-[14px] bg-white">
            <Image
              src="/brand/agents/lumina.jpg"
              alt=""
              width={44}
              height={44}
              className="size-full object-cover"
            />
          </span>
        </div>

        {/* Comic Speech Bubble with Pointer Tail */}
        <div className="comic-bubble-pop relative min-w-0 flex-1">
          {/* Crisp comic triangle tail pointing toward Lumina's portrait */}
          <svg
            aria-hidden="true"
            viewBox="0 0 12 16"
            className="pointer-events-none absolute top-3.5 -left-[10px] h-4 w-3 overflow-visible"
          >
            <path
              d="M12 1L2 7.5L12 14"
              fill={stopped ? "#fffbeb" : "#fffdf9"}
              stroke="#181412"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M11 2.2L11 12.8"
              stroke={stopped ? "#fffbeb" : "#fffdf9"}
              strokeWidth="3.5"
            />
          </svg>

          <div
            className={cn(
              "relative overflow-hidden rounded-[20px] rounded-tl-[6px] border-[2.5px] border-[#181412] shadow-[4px_4px_0_#181412]",
              stopped ? "bg-[#fffbeb]" : "bg-[#fffdf9]",
            )}
          >
            {/* Compact flame-orange comic ribbon header (zero checkered strip) */}
            <div className="comic-halftone-orange relative flex items-center justify-between gap-3 border-[#181412] border-b-2 px-3.5 py-2.5 text-white">
              {!settled ? (
                <span
                  aria-hidden
                  className="comic-agent-scan pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                />
              ) : null}

              <div className="relative min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="comic-3d-header-white font-black text-[15px] leading-tight tracking-tight">
                    Lumina
                  </span>
                  <span className="rounded-[7px] border-[1.5px] border-[#181412] bg-[#ffd426] px-2 py-0.5 font-black text-[#181412] text-[10px] uppercase tracking-[0.06em] leading-none">
                    Komandan
                  </span>
                  {!settled ? (
                    <span className="inline-flex items-center gap-1 rounded-[7px] border-[1.5px] border-[#181412] bg-[#181412] px-2 py-0.5 font-mono font-extrabold text-[#ffd426] text-[9.5px] uppercase leading-none">
                      <Radio
                        aria-hidden
                        className="size-2.5 motion-safe:animate-pulse"
                      />
                      Aktif
                    </span>
                  ) : phase === "done" ? (
                    <span className="comic-stamp-pop inline-flex items-center gap-1 rounded-[7px] border-[1.5px] border-[#181412] bg-[#22c55e] px-2 py-0.5 font-extrabold text-[#181412] text-[9.5px] uppercase leading-none">
                      <Check aria-hidden className="size-2.5 stroke-[3]" />
                      Tuntas
                    </span>
                  ) : (
                    <span className="comic-stamp-pop inline-flex items-center gap-1 rounded-[7px] border-[1.5px] border-[#181412] bg-[#ffd426] px-2 py-0.5 font-extrabold text-[#181412] text-[9.5px] uppercase leading-none">
                      Jeda
                    </span>
                  )}
                </div>
                <p className="mt-0.5 flex items-center gap-1 font-bold text-[10.5px] text-white/90 leading-snug">
                  <Sparkles
                    aria-hidden
                    className="size-3 shrink-0 text-[#ffd426]"
                  />
                  <span>Koordinator pemeriksa</span>
                </p>
              </div>

              {/* Live Animated Command Radar SVG */}
              <LuminaCommandRadarArt className="hidden h-12 w-auto shrink-0 drop-shadow-[0_2px_0_rgba(24,20,18,0.3)] sm:block" />
            </div>

            {/* Speech prose well */}
            <div className="px-4 py-3">
              {announcement ? (
                <p className="font-serif text-[15px] text-[#181412] leading-[1.7]">
                  {announcement}
                </p>
              ) : null}

              {source === "fallback" ? (
                <p className="mt-1.5 font-semibold text-[#5c534c] text-[11px]">
                  Pengantar disusun dari modus dasar, bukan model.
                </p>
              ) : null}

              {/* Inline live commander phase readout — unboxed & clean */}
              <output
                className={cn(
                  "flex flex-wrap items-center gap-2",
                  announcement || source === "fallback"
                    ? "mt-2.5 border-[#181412]/12 border-t border-dashed pt-2.5"
                    : "",
                )}
              >
                {settled ? (
                  <span
                    aria-hidden
                    className={cn(
                      "comic-stamp-pop inline-flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#181412]",
                      stopped
                        ? "bg-[#ffd426] text-[#181412]"
                        : "bg-[#22c55e] text-[#181412]",
                    )}
                  >
                    <Check aria-hidden className="size-3 stroke-[3]" />
                  </span>
                ) : (
                  <span
                    aria-hidden
                    className="inline-flex size-2.5 shrink-0 rounded-full border border-[#181412] bg-[#f05a1a] motion-safe:animate-pulse"
                  />
                )}
                <span
                  className={cn(
                    "font-extrabold text-[13px] leading-5 tracking-tight",
                    settled ? "text-[#4a433e]" : SHIMMER_TEXT_CLASS,
                  )}
                >
                  {STATUS[phase]}
                </span>
                {waiting && startedAt !== undefined ? (
                  <span className="tabular font-mono font-bold text-[#5c534c] text-[11px]">
                    · {(elapsed / 1000).toFixed(1)} detik
                  </span>
                ) : null}
              </output>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
