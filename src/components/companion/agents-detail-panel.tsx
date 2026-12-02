"use client";

import { ArrowRight, Boxes, Hash, ShieldCheck, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { type ReactNode, useState } from "react";
import {
  AgentSceneArt,
  FloatingComicOrnaments,
  LuminaCommandRadarArt,
} from "@/components/companion/agent-illustrations";
import {
  AGENT_COMIC_THEME,
  AGENT_DISPLAY_NAME,
  AGENT_REGISTRY,
  CREW_SEQUENCE,
  type DetectorAgent,
  LUMINA_STEPS,
} from "@/components/companion/agents";
import { Card } from "@/components/ui/card";
import { modusesForAgent } from "@/lib/agents/modus-advisor";
import { STAGE_LABEL } from "@/lib/contracts/agent-run";
import { cn } from "@/lib/utils";

/**
 * Agents detail — the right-hand pane while the Agents view is open.
 *
 * It replaces "Panel bukti" only on that view: the evidence panel reports a
 * run, and this pane explains the detector the reader picked. Every value is
 * read from the registry.
 */

const STEP_DETAIL = [
  "Delapan pemeriksa berjalan berurutan pada satu pesan.",
  "Sinyal digabung dan dideduplikasi sebelum diskor.",
  "Engine deterministik memetakan temuan ke skala 0–100.",
] as const;

type PanelTab = "detail" | "aktivitas";

export function AgentsDetailPanel({
  selected = null,
  className,
  action,
  titleId = "panel-detail-title",
  onAskModus,
}: {
  selected?: DetectorAgent | null;
  className?: string;
  action?: ReactNode;
  /** Unique per surface: the chat renders this pane in a column and a sheet. */
  titleId?: string;
  onAskModus?: (modusId: string, agentId: DetectorAgent) => void;
}) {
  const activeId = selected ?? "message";
  const profile = AGENT_REGISTRY[activeId];
  const theme = AGENT_COMIC_THEME[activeId];
  const handledModuses = modusesForAgent(activeId);
  const index = CREW_SEQUENCE.indexOf(activeId);
  const orderIndex = index >= 0 ? index + 1 : 1;
  const orderCode = String(orderIndex).padStart(2, "0");
  const Icon = profile.icon;
  const { label } = STAGE_LABEL[activeId];
  const [tab, setTab] = useState<PanelTab>("detail");
  const reducedMotion = useReducedMotion();

  const detailTab = `${titleId}-detail`;
  const activityTab = `${titleId}-activity`;
  const detailPanel = `${titleId}-detail-panel`;
  const activityPanel = `${titleId}-activity-panel`;

  const timeline = [
    {
      name: AGENT_DISPLAY_NAME[activeId],
      action: "memeriksa pesan ini",
      note: profile.task,
    },
    {
      name: "Lumina",
      action: "menggabungkan temuan",
      note: "Sinyal dideduplikasi sebelum skor dihitung.",
    },
    {
      name: "Engine",
      action: "menghitung skor 0–100",
      note: "Deterministik, tanpa model bahasa.",
    },
  ];

  return (
    <Card
      aria-labelledby={titleId}
      className={cn(
        "flex h-full min-h-0 flex-col gap-0 overflow-hidden rounded-none bg-[#fffdf9] py-0 ring-0",
        className,
      )}
      role="region"
    >
      <h2 className="sr-only" id={titleId}>
        Detail agen
      </h2>

      <div
        aria-hidden="true"
        className="comic-checker-strip h-[6px] w-full shrink-0 border-[#181412] border-b-2"
      />

      <div className="shrink-0 border-[#181412] border-b-2 bg-[#fcf6e8] px-4 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div aria-label="Panel agen" className="flex gap-2" role="tablist">
            <TabButton
              active={tab === "detail"}
              controls={detailPanel}
              id={detailTab}
              onClick={() => setTab("detail")}
            >
              Detail Agen
            </TabButton>
            <TabButton
              active={tab === "aktivitas"}
              controls={activityPanel}
              id={activityTab}
              onClick={() => setTab("aktivitas")}
            >
              Aktivitas
            </TabButton>
          </div>
          {action ? (
            <div className="flex shrink-0 items-center gap-1">{action}</div>
          ) : null}
        </div>
      </div>

      <div className="comic-grid-paper min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {tab === "detail" ? (
          <motion.div
            key={activeId}
            animate={{ opacity: 1, y: 0 }}
            aria-labelledby={detailTab}
            className="space-y-4 pt-1"
            id={detailPanel}
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            role="tabpanel"
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Retro-comic agent hero showcase dossier with floating SVGs */}
            <div className="relative pt-2.5">
              {/* Overlapping golden floating status pill */}
              <div className="pointer-events-none relative z-20 -mb-3 flex justify-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#181412] bg-[#ffd426] px-3 py-0.5 font-mono text-[9.5px] font-black uppercase tracking-[0.08em] text-[#181412] shadow-[2px_2px_0_#181412]">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-[#16a34a] ring-1 ring-[#181412]"
                  />
                  Agen {orderCode} · Aktif
                </span>
              </div>

              <div className="group/agent-card comic-agent-card overflow-hidden rounded-[20px]">
                <div
                  className={cn(
                    "relative overflow-hidden px-3.5 pt-5 pb-3.5",
                    theme.banner,
                  )}
                >
                  {/* Animated radial comic sunburst + floating SVGs */}
                  <div
                    aria-hidden="true"
                    className="comic-sunburst-rays pointer-events-none absolute -inset-12 opacity-40"
                  />
                  <FloatingComicOrnaments />

                  {/* Corner rivets */}
                  <span
                    aria-hidden="true"
                    className="comic-rivet pointer-events-none absolute top-2.5 left-2.5 z-10"
                  />
                  <span
                    aria-hidden="true"
                    className="comic-rivet pointer-events-none absolute top-2.5 right-2.5 z-10"
                  />

                  {/* Animated custom SVG illustration stage */}
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="relative flex w-full items-center justify-center rounded-[14px] border-2 border-[#181412] bg-[#fffdf9]/90 px-3 py-2.5 shadow-[3px_3px_0_#181412]">
                      <AgentSceneArt
                        agent={activeId}
                        className="comic-bob h-[84px] w-auto drop-shadow-[1px_2px_0_rgba(24,20,18,0.18)]"
                      />
                    </div>

                    {/* Identity row anchored below showcase */}
                    <div className="mt-3 flex w-full items-center gap-2.5">
                      <span className="comic-portrait-tile relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-[13px] bg-[#fffdf9]">
                        {profile.portrait ? (
                          <Image
                            alt=""
                            className="size-full object-cover"
                            height={56}
                            src={profile.portrait}
                            width={56}
                          />
                        ) : (
                          <Icon aria-hidden className="size-7 text-[#181412]" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p
                            className={cn(
                              "truncate font-black text-[22px] leading-none tracking-[-0.02em]",
                              theme.darkText
                                ? "comic-3d-header-gold text-[#181412]"
                                : "comic-3d-header-white",
                            )}
                          >
                            {AGENT_DISPLAY_NAME[activeId]}
                          </p>
                          <span
                            aria-hidden="true"
                            className={cn(
                              "comic-3d-num shrink-0 font-black text-[22px] leading-none tabular-nums",
                              theme.darkText ? "text-white" : "text-[#ffd426]",
                            )}
                          >
                            {orderCode}
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span
                            className={cn(
                              "comic-sticker truncate rounded-[7px] px-2 py-0.5 font-mono text-[9px] font-black uppercase tracking-[0.06em]",
                              theme.sticker,
                            )}
                          >
                            {label}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="comic-grid-paper border-[#181412] border-t-2 px-3.5 py-3">
                  <p className="text-[11.5px] font-bold text-[#181412]/90 leading-relaxed">
                    {profile.purpose}
                  </p>
                </div>
              </div>
            </div>

            {/* Twin comic metric containers */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="comic-agent-card-sm comic-agent-card-sm-lift relative overflow-hidden rounded-[15px] bg-[#fffdf9]">
                <div
                  className={cn(
                    "h-2 w-full border-[#181412] border-b-2",
                    theme.swatch,
                  )}
                />
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[9.5px] font-black text-[#5c534c] uppercase tracking-[0.08em]">
                      Mekanisme
                    </span>
                    <span className="grid size-6 place-items-center rounded-[7px] border-2 border-[#181412] bg-[#ffd426] text-[#181412] shadow-[1.5px_1.5px_0_#181412]">
                      <Boxes aria-hidden className="size-3.5" />
                    </span>
                  </div>
                  <p className="comic-3d-num mt-2 font-black text-[24px] text-[#ffd426] tabular-nums leading-none">
                    {String(profile.mechanism.length).padStart(2, "0")}
                  </p>
                  <p className="mt-1.5 text-[10px] font-extrabold text-[#181412] leading-none">
                    aturan aktif
                  </p>
                </div>
              </div>

              <div className="comic-agent-card-sm comic-agent-card-sm-lift relative overflow-hidden rounded-[15px] bg-[#fffdf9]">
                <div className="h-2 w-full border-[#181412] border-b-2 bg-[#2563eb]" />
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[9.5px] font-black text-[#5c534c] uppercase tracking-[0.08em]">
                      Urutan
                    </span>
                    <span className="grid size-6 place-items-center rounded-[7px] border-2 border-[#181412] bg-[#ffd426] text-[#181412] shadow-[1.5px_1.5px_0_#181412]">
                      <Hash aria-hidden className="size-3.5" />
                    </span>
                  </div>
                  <p className="mt-2 font-black text-[24px] text-[#181412] tabular-nums leading-none">
                    <span className="comic-3d-num text-[#ffd426]">
                      {orderCode}
                    </span>
                    <span className="text-[12px] font-black text-[#5c534c]">
                      /{String(CREW_SEQUENCE.length).padStart(2, "0")}
                    </span>
                  </p>
                  <p className="mt-1.5 text-[10px] font-extrabold text-[#181412] leading-none">
                    jalur pemeriksaan
                  </p>
                </div>
              </div>
            </div>

            {/* Framed Kemampuan Utama container */}
            <section className="comic-agent-card-sm overflow-hidden rounded-[17px] bg-[#fffdf9]">
              <div className="flex items-center justify-between gap-2 border-[#181412] border-b-2 bg-[#fcf6e8] px-3.5 py-2.5">
                <h3 className="font-black text-[12.5px] uppercase tracking-[0.04em] text-[#181412]">
                  Kemampuan Utama
                </h3>
                <span className="rounded-[6px] border-[1.5px] border-[#181412] bg-[#ffd426] px-1.5 py-0.5 font-mono text-[9px] font-black text-[#181412]">
                  FITUR
                </span>
              </div>
              <div className="comic-grid-paper p-3.5">
                <ul className="flex list-none flex-wrap gap-2">
                  {profile.mechanism.map((item) => (
                    <li
                      className="rounded-[9px] border-2 border-[#181412] bg-[#fcf6e8] px-2.5 py-1.5 text-[11px] font-extrabold text-[#181412] leading-none shadow-[2px_2px_0_#181412] transition-transform duration-150 hover:-translate-y-0.5"
                      key={item}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-start gap-2 rounded-[11px] border-2 border-[#181412] bg-[#fff8dc] px-3 py-2 shadow-[2px_2px_0_#181412]">
                  <Sparkles
                    aria-hidden="true"
                    className="comic-sparkle-twinkle mt-0.5 size-3.5 shrink-0 text-[#f05a1a]"
                  />
                  <p className="text-[11px] font-bold text-[#181412] italic leading-snug">
                    “{profile.flavor}”
                  </p>
                </div>
              </div>
            </section>

            {/* Framed Modus yang Ditangani container */}
            {handledModuses.length > 0 && (
              <section className="comic-agent-card-sm overflow-hidden rounded-[17px] bg-[#fffdf9]">
                <div className="comic-halftone-yellow flex items-center justify-between gap-2 border-[#181412] border-b-2 px-3.5 py-2.5">
                  <h3 className="comic-3d-header-gold font-black text-[13.5px] uppercase tracking-[0.03em]">
                    Modus yang Ditangani
                  </h3>
                  <span className="rounded-[6px] border-[1.5px] border-[#181412] bg-[#181412] px-1.5 py-0.5 font-mono text-[9px] font-black text-[#ffd426] tabular-nums">
                    {handledModuses.length} modus
                  </span>
                </div>
                <div className="comic-grid-paper p-3.5">
                  <p className="text-[11px] font-semibold text-[#4a433e] leading-snug">
                    Pilih modus untuk minta saran langsung dari{" "}
                    <span className="font-black text-[#181412]">
                      {AGENT_DISPLAY_NAME[activeId]}
                    </span>
                    .
                  </p>
                  <div className="mt-2.5 flex flex-col gap-2">
                    {handledModuses.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onAskModus?.(item.id, activeId)}
                        className="group flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-[11px] border-2 border-[#181412] bg-[#fcf6e8] px-3 py-2 text-left shadow-[2.5px_2.5px_0_#181412] transition-all hover:-translate-y-0.5 hover:bg-[#ffd426] hover:shadow-[3.5px_3.5px_0_#181412] active:translate-y-0.5 active:shadow-[1px_1px_0_#181412]"
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-black text-[12px] text-[#181412]">
                            {item.nama}
                          </span>
                          <span className="block truncate text-[10.5px] font-semibold text-[#5c534c] group-hover:text-[#181412]">
                            Tanya {AGENT_DISPLAY_NAME[activeId]} · rekomendasi
                            lengkap
                          </span>
                        </span>
                        <span className="grid size-7 shrink-0 place-items-center rounded-[8px] border-2 border-[#181412] bg-[#ffd426] text-[#181412] transition-colors group-hover:bg-[#181412] group-hover:text-[#ffd426]">
                          <ArrowRight
                            aria-hidden
                            strokeWidth={2.6}
                            className="size-3.5 transition-transform group-hover:translate-x-0.5"
                          />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Framed Alur Pemeriksaan container */}
            <section className="comic-agent-card-sm overflow-hidden rounded-[17px] bg-[#fffdf9]">
              <div className="comic-blueprint-panel flex items-center justify-between gap-2 border-[#181412] border-b-2 px-3.5 py-2.5">
                <h3 className="comic-3d-header-white font-black text-[13.5px] uppercase tracking-[0.03em]">
                  Alur Pemeriksaan
                </h3>
                <button
                  className="flex cursor-pointer items-center gap-1 rounded-[7px] border-2 border-[#181412] bg-[#ffd426] px-2 py-0.5 font-extrabold text-[10px] text-[#181412] shadow-[1.5px_1.5px_0_#181412] transition-all hover:-translate-y-0.5 hover:bg-white"
                  onClick={() => setTab("aktivitas")}
                  type="button"
                >
                  Lihat semua
                  <ArrowRight
                    aria-hidden
                    className="size-3"
                    strokeWidth={2.4}
                  />
                </button>
              </div>
              <ol className="comic-grid-paper list-none p-3.5">
                {timeline.map((entry, entryIndex) => (
                  <li
                    className="relative flex gap-3 pb-4 last:pb-0"
                    key={`${entry.name}-${entry.action}`}
                  >
                    {entryIndex < timeline.length - 1 ? (
                      <span
                        aria-hidden
                        className="absolute top-6 bottom-0 left-[11px] w-[2px] bg-[#181412]/25"
                      />
                    ) : null}
                    <span
                      aria-hidden
                      className={cn(
                        "relative z-10 grid size-6 shrink-0 place-items-center rounded-[7px] border-2 border-[#181412] font-mono text-[10px] font-black shadow-[1.5px_1.5px_0_#181412]",
                        entryIndex === 0
                          ? cn(
                              theme.swatch,
                              theme.darkText ? "text-[#181412]" : "text-white",
                            )
                          : "bg-[#ffd426] text-[#181412]",
                      )}
                    >
                      {String(entryIndex + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p className="text-[11.5px] font-medium text-[#181412] leading-snug">
                        <span className="font-black">{entry.name}</span>{" "}
                        {entry.action}
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-[#5c534c] leading-snug">
                        {entry.note}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {profile.caveat ? (
              <p className="flex items-start gap-2 rounded-[14px] border-2 border-[#181412] bg-[#fff8dc] px-3 py-2.5 text-[10.5px] font-bold text-[#181412] leading-snug shadow-[3px_3px_0_#181412]">
                <ShieldCheck
                  aria-hidden
                  className="mt-px size-3.5 shrink-0 text-[#b45309]"
                />
                {profile.caveat}
              </p>
            ) : null}

            {/* Championship Podium-style dark status strip */}
            <div className="comic-agent-card-sm comic-halftone-slate overflow-hidden rounded-[16px]">
              <div
                aria-hidden="true"
                className="comic-checker-strip h-[5px] w-full border-[#181412] border-b"
              />
              <div className="flex items-center gap-2.5 px-3 py-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-[9px] border-2 border-[#181412] bg-[#ffd426] text-[#181412] shadow-[1.5px_1.5px_0_#181412]">
                  <ShieldCheck
                    aria-hidden
                    className="size-4"
                    strokeWidth={2.4}
                  />
                </span>
                <div className="min-w-0">
                  <p className="font-black text-[11.5px] text-white leading-snug">
                    Sistem berjalan lokal
                  </p>
                  <p className="text-[10px] font-medium text-white/75 leading-snug">
                    Delapan pemeriksa aktif di perangkat ini.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="aktivitas"
            animate={{ opacity: 1, y: 0 }}
            aria-labelledby={activityTab}
            className="space-y-4"
            id={activityPanel}
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            role="tabpanel"
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Radar showcase card with floating comic SVGs */}
            <div className="comic-agent-card overflow-hidden rounded-[18px]">
              <div className="comic-blueprint-panel relative overflow-hidden p-3.5">
                <div
                  aria-hidden="true"
                  className="comic-sunburst-rays pointer-events-none absolute -inset-12 opacity-30"
                />
                <FloatingComicOrnaments />

                <div className="relative z-10 flex flex-col items-center text-center">
                  <LuminaCommandRadarArt className="comic-bob h-[84px] w-auto" />
                  <p className="comic-3d-header-white mt-2 font-black text-[14px] uppercase tracking-[0.04em]">
                    Orkestrator Lumina
                  </p>
                  <div className="mt-2.5 grid w-full grid-cols-3 gap-1.5">
                    <div className="rounded-[9px] border-2 border-[#181412] bg-[#fffdf9] px-1.5 py-1.5 shadow-[1.5px_1.5px_0_#181412]">
                      <p className="font-black text-[12px] text-[#2563eb] leading-none tabular-nums">
                        {CREW_SEQUENCE.length}
                      </p>
                      <p className="mt-0.5 text-[8.5px] font-extrabold text-[#181412] leading-none">
                        Agen
                      </p>
                    </div>
                    <div className="rounded-[9px] border-2 border-[#181412] bg-[#fffdf9] px-1.5 py-1.5 shadow-[1.5px_1.5px_0_#181412]">
                      <p className="font-black text-[12px] text-[#f05a1a] leading-none tabular-nums">
                        {LUMINA_STEPS.length}
                      </p>
                      <p className="mt-0.5 text-[8.5px] font-extrabold text-[#181412] leading-none">
                        Tahap
                      </p>
                    </div>
                    <div className="rounded-[9px] border-2 border-[#181412] bg-[#fffdf9] px-1.5 py-1.5 shadow-[1.5px_1.5px_0_#181412]">
                      <p className="font-black text-[12px] text-[#149e58] leading-none tabular-nums">
                        0–100
                      </p>
                      <p className="mt-0.5 text-[8.5px] font-extrabold text-[#181412] leading-none">
                        Skor
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <section className="comic-agent-card-sm overflow-hidden rounded-[17px] bg-[#fffdf9]">
              <div className="flex items-center justify-between gap-2 border-[#181412] border-b-2 bg-[#fcf6e8] px-3.5 py-2.5">
                <h3 className="font-black text-[12.5px] uppercase tracking-[0.04em] text-[#181412]">
                  Alur kerja
                </h3>
                <span className="rounded-[6px] border-[1.5px] border-[#181412] bg-[#ffd426] px-1.5 py-0.5 font-mono text-[9px] font-black text-[#181412]">
                  PIPA
                </span>
              </div>
              <ol className="comic-grid-paper list-none p-3.5">
                {LUMINA_STEPS.map((step, stepIndex) => (
                  <li className="relative flex gap-3 pb-4 last:pb-0" key={step}>
                    {stepIndex < LUMINA_STEPS.length - 1 ? (
                      <span
                        aria-hidden
                        className="absolute top-6 bottom-0 left-[11px] w-[2px] bg-[#181412]/25"
                      />
                    ) : null}
                    <span
                      aria-hidden
                      className="relative z-10 grid size-6 shrink-0 place-items-center rounded-[7px] border-2 border-[#181412] bg-[#ffd426] font-mono text-[10px] font-black text-[#181412] shadow-[1.5px_1.5px_0_#181412]"
                    >
                      {String(stepIndex + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p className="text-[11.5px] font-black text-[#181412] leading-snug">
                        {step}
                      </p>
                      <p className="mt-0.5 text-[10.5px] font-medium text-[#5c534c] leading-snug">
                        {STEP_DETAIL[stepIndex]}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <p className="rounded-[13px] border-2 border-[#181412] bg-[#fff8dc] px-3 py-2.5 text-[10.5px] font-bold text-[#181412] leading-snug shadow-[2.5px_2.5px_0_#181412]">
              Panel ini menjelaskan peran agen. Percakapan yang diperiksa tidak
              disimpan sebagai riwayat.
            </p>
            <p className="px-0.5 font-mono text-[8.5px] font-bold text-[#5c534c] uppercase tracking-[0.1em]">
              Klik kartu lain di diagram untuk berganti detail
            </p>
          </motion.div>
        )}
      </div>
    </Card>
  );
}

function TabButton({
  active,
  controls,
  id,
  onClick,
  children,
}: {
  active: boolean;
  controls: string;
  id: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      aria-controls={controls}
      aria-selected={active}
      className={cn(
        "relative cursor-pointer rounded-[10px] border-2 px-3 py-1.5 text-[12px] font-black transition-all duration-150",
        active
          ? "border-[#181412] bg-[#ffd426] text-[#181412] shadow-[2.5px_2.5px_0_#181412]"
          : "border-[#181412]/25 bg-[#fffdf9] text-[#5c534c] hover:border-[#181412] hover:bg-white hover:text-[#181412]",
      )}
      id={id}
      onClick={onClick}
      role="tab"
      type="button"
    >
      {children}
    </button>
  );
}
