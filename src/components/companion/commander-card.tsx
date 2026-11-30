"use client";

import { Check, Radio, Sparkles } from "lucide-react";
import Image from "next/image";
import * as React from "react";
import { COMMANDER_COMIC_THEME } from "@/components/companion/agents";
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
    <div className="comic-scope flex flex-col gap-2">
      <div className="group/agent-card comic-agent-card comic-agent-card-lift comic-card-pop relative overflow-hidden rounded-[20px] bg-[#fffdf9]">
        {/* Signature top strip: hazard tape if stopped early, checkered detective strip otherwise */}
        <div
          aria-hidden
          className={cn(
            "w-full",
            stopped ? "comic-hazard-strip h-2.5" : "comic-checker-strip !h-2",
          )}
        />

        {/* Retro-comic flame-orange halftone Commander banner */}
        <div
          className={cn(
            "comic-inset-header relative overflow-hidden px-3.5 py-2.5",
            COMMANDER_COMIC_THEME.banner,
          )}
        >
          {/* Live sweeping sheen while Lumina is actively orchestrating */}
          {!settled ? (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent comic-agent-scan"
            />
          ) : null}

          <div className="relative flex items-center gap-2.5">
            <span className="comic-portrait-tile relative size-10 shrink-0 overflow-hidden rounded-[12px] bg-white">
              <Image
                src="/brand/agents/lumina.jpg"
                alt=""
                width={40}
                height={40}
                className="size-full object-cover"
              />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="comic-3d-header-white font-black text-[15px] leading-tight tracking-tight">
                  Lumina
                </span>
                <span className="comic-sticker rounded-[8px] bg-[#ffd426] px-2 py-0.5 font-black text-[#181412] text-[10.5px] uppercase tracking-[0.06em] leading-none">
                  Komandan
                </span>
              </div>
              <p className="mt-0.5 flex items-center gap-1 font-bold text-[10.5px] text-white/90 leading-snug">
                <Sparkles
                  aria-hidden
                  className="size-3 shrink-0 text-[#ffd426]"
                />
                <span>Koordinator pemeriksa</span>
              </p>
            </div>

            {!settled ? (
              <span className="comic-sticker inline-flex shrink-0 items-center gap-1.5 rounded-[10px] bg-[#181412] px-2.5 py-1 font-mono font-extrabold text-[#ffd426] text-[10px] uppercase tracking-[0.06em]">
                <Radio
                  aria-hidden
                  className="size-3 motion-safe:animate-pulse"
                />
                Aktif
              </span>
            ) : phase === "done" ? (
              <span className="comic-sticker comic-stamp-pop inline-flex shrink-0 items-center gap-1 rounded-[10px] bg-[#22c55e] px-2.5 py-1 font-extrabold text-[#181412] text-[10px] uppercase tracking-[0.06em]">
                <Check aria-hidden className="size-3 stroke-[3]" />
                Tuntas
              </span>
            ) : (
              <span className="comic-sticker comic-stamp-pop inline-flex shrink-0 items-center gap-1 rounded-[10px] bg-[#ffd426] px-2.5 py-1 font-extrabold text-[#181412] text-[10px] uppercase tracking-[0.06em]">
                Jeda
              </span>
            )}
          </div>
        </div>

        {/* Clean warm paper reading well for Lumina's announcement */}
        {announcement || source === "fallback" ? (
          <div className="bg-[#fffdf9] px-3.5 py-3">
            {announcement ? (
              <p className="font-serif text-[15px] text-[#181412] leading-[1.7]">
                {announcement}
              </p>
            ) : null}
            {source === "fallback" ? (
              <p className="mt-2 inline-flex items-center rounded-[8px] border border-[#181412]/25 bg-[#fcf6e8] px-2 py-0.5 font-semibold text-[10px] text-[#5c534c]">
                Pengantar disusun dari modus dasar, bukan model.
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Live commander phase readout bar */}
      <output className="comic-agent-card-sm flex min-h-9 w-fit max-w-full flex-wrap items-center gap-2 rounded-[12px] bg-[#fcf6e8] px-3 py-1.5">
        {settled ? (
          <span
            aria-hidden
            className={cn(
              "comic-stamp-pop inline-flex size-5 shrink-0 items-center justify-center rounded-[7px] border-[1.5px] border-[#181412]",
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
            "font-extrabold text-[13.5px] leading-5 tracking-tight",
            settled ? "text-[#4a433e]" : SHIMMER_TEXT_CLASS,
          )}
        >
          {STATUS[phase]}
        </span>
        {waiting && startedAt !== undefined ? (
          <span className="tabular min-w-[4rem] rounded-[7px] border-[1.5px] border-[#181412] bg-white px-2 py-0.5 text-center font-mono font-bold text-[10.5px] text-[#181412]">
            {(elapsed / 1000).toFixed(1)} detik
          </span>
        ) : null}
      </output>
    </div>
  );
}
