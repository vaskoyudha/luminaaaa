"use client";

import { ArrowRight, Boxes, Hash, ShieldCheck } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { type ReactNode, useState } from "react";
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
 * run, and this pane explains the detector the reader picked. The layout follows
 * the product reference (tabs, identity block, two metric tiles, capability
 * chips, a short timeline and a status strip), but every value is read from the
 * registry. There is no accuracy or speed figure here because the app never
 * measured one per agent; the two tiles count real mechanisms and the agent's
 * real position in the pipeline instead.
 *
 * Clicking a lane swaps the brief; nothing is filtered out of the diagram.
 * The default is the first agent, so the pane is never an empty shell when
 * the overview opens from another surface.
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

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {tab === "detail" ? (
          <motion.div
            key={activeId}
            animate={{ opacity: 1, y: 0 }}
            aria-labelledby={detailTab}
            className="space-y-4"
            id={detailPanel}
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            role="tabpanel"
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Retro-comic agent hero dossier */}
            <div className="group/agent-card comic-agent-card overflow-hidden">
              <div
                aria-hidden
                className="comic-checker-strip h-[7px] w-full border-[#181412] border-b-2"
              />
              <div className={cn("relative px-3.5 py-3.5", theme.banner)}>
                <div className="relative z-10 flex items-start gap-3">
                  <span className="comic-portrait-tile relative grid size-16 shrink-0 place-items-center overflow-hidden bg-[#fffdf9]">
                    {profile.portrait ? (
                      <Image
                        alt=""
                        className="size-full object-cover"
                        height={64}
                        src={profile.portrait}
                        width={64}
                      />
                    ) : (
                      <Icon aria-hidden className="size-8 text-[#181412]" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={cn(
                          "truncate font-black text-[20px] leading-tight tracking-[-0.02em]",
                          theme.darkText
                            ? "text-[#181412]"
                            : "text-white drop-shadow-[1.5px_1.5px_0_#181412]",
                        )}
                      >
                        {AGENT_DISPLAY_NAME[activeId]}
                      </p>
                      <span className="shrink-0 rounded-[7px] border-2 border-[#181412] bg-[#181412] px-1.5 py-0.5 font-mono text-[10px] font-black text-[#ffd426] tabular-nums">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-[7px] border-2 border-[#181412] bg-[#d1fae5] px-1.5 py-0.5 font-mono text-[9.5px] font-black text-[#065f46] shadow-[1.5px_1.5px_0_#181412]">
                        <span
                          aria-hidden
                          className="size-1.5 rounded-full bg-[#059669]"
                        />
                        Aktif
                      </span>
                      <span
                        className={cn(
                          "truncate rounded-[6px] border border-[#181412] px-1.5 py-0.5 font-mono text-[8.5px] font-black uppercase tracking-[0.06em]",
                          theme.darkText
                            ? "bg-[#fffdf9] text-[#181412]"
                            : "bg-[#181412]/75 text-white",
                        )}
                      >
                        {label}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-[#181412] border-t-2 bg-[#fffdf9] px-3.5 py-2.5">
                <p className="text-[11.5px] font-medium text-[#3b3530] leading-relaxed">
                  {profile.purpose}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="comic-agent-card-sm bg-[#fcf6e8] px-3 py-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-[9.5px] font-black text-[#5c534c] uppercase tracking-[0.08em]">
                    Mekanisme
                  </span>
                  <span className="grid size-6 place-items-center rounded-[7px] border-2 border-[#181412] bg-[#ffd426] text-[#181412]">
                    <Boxes aria-hidden className="size-3.5" />
                  </span>
                </div>
                <p className="mt-2 font-black text-[22px] text-[#181412] tabular-nums leading-none">
                  {String(profile.mechanism.length).padStart(2, "0")}
                </p>
                <p className="mt-1 text-[10px] font-bold text-[#5c534c] leading-none">
                  aturan aktif
                </p>
              </div>
              <div className="comic-agent-card-sm bg-[#fcf6e8] px-3 py-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-[9.5px] font-black text-[#5c534c] uppercase tracking-[0.08em]">
                    Urutan
                  </span>
                  <span className="grid size-6 place-items-center rounded-[7px] border-2 border-[#181412] bg-[#ffd426] text-[#181412]">
                    <Hash aria-hidden className="size-3.5" />
                  </span>
                </div>
                <p className="mt-2 font-black text-[22px] text-[#181412] tabular-nums leading-none">
                  {String(index + 1).padStart(2, "0")}
                  <span className="text-[12px] font-bold text-[#5c534c]">
                    /{String(CREW_SEQUENCE.length).padStart(2, "0")}
                  </span>
                </p>
                <p className="mt-1 text-[10px] font-bold text-[#5c534c] leading-none">
                  jalur pemeriksaan
                </p>
              </div>
            </div>

            <section className="border-[#181412]/15 border-t-2 pt-4">
              <h3 className="font-black text-[13px] text-[#181412]">
                Kemampuan Utama
              </h3>
              <ul className="mt-2.5 flex list-none flex-wrap gap-2">
                {profile.mechanism.map((item) => (
                  <li
                    className="rounded-[9px] border-2 border-[#181412] bg-[#fcf6e8] px-2.5 py-1.5 text-[11px] font-extrabold text-[#181412] leading-none shadow-[2px_2px_0_#181412]"
                    key={item}
                  >
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-3 rounded-[10px] border-2 border-[#181412]/20 bg-[#fff8dc] px-3 py-2 text-[11px] font-bold text-[#181412] italic leading-snug">
                “{profile.flavor}”
              </p>
            </section>

            {handledModuses.length > 0 && (
              <section className="border-[#181412]/15 border-t-2 pt-4">
                <h3 className="font-black text-[13px] text-[#181412]">
                  Modus yang Ditangani
                </h3>
                <p className="mt-1 text-[11px] font-medium text-[#5c534c] leading-snug">
                  Pilih modus untuk minta saran langsung dari{" "}
                  {AGENT_DISPLAY_NAME[activeId]}.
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
                      <ArrowRight
                        aria-hidden
                        strokeWidth={2.5}
                        className="size-3.5 shrink-0 text-[#181412] transition-transform group-hover:translate-x-0.5"
                      />
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section className="border-[#181412]/15 border-t-2 pt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-black text-[13px] text-[#181412]">
                  Alur Pemeriksaan
                </h3>
                <button
                  className="flex cursor-pointer items-center gap-1 rounded-[7px] border-2 border-[#181412] bg-[#fcf6e8] px-2 py-0.5 font-extrabold text-[10.5px] text-[#181412] shadow-[1.5px_1.5px_0_#181412] transition-all hover:-translate-y-0.5 hover:bg-[#ffd426]"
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
              <ol className="mt-3 list-none">
                {timeline.map((entry, entryIndex) => (
                  <li
                    className="relative flex gap-3 pb-4 last:pb-0"
                    key={`${entry.name}-${entry.action}`}
                  >
                    {entryIndex < timeline.length - 1 ? (
                      <span
                        aria-hidden
                        className="absolute top-4 bottom-0 left-[5px] w-[2px] bg-[#181412]/25"
                      />
                    ) : null}
                    <span
                      aria-hidden
                      className={cn(
                        "relative mt-1 size-[12px] shrink-0 rounded-full border-2 border-[#181412]",
                        entryIndex === 0 ? theme.swatch : "bg-[#ffd426]",
                      )}
                    />
                    <div className="min-w-0">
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
              <p className="flex items-start gap-2 rounded-[12px] border-2 border-[#181412] bg-[#fff8dc] px-3 py-2.5 text-[10.5px] font-bold text-[#181412] leading-snug shadow-[2.5px_2.5px_0_#181412]">
                <ShieldCheck
                  aria-hidden
                  className="mt-px size-3.5 shrink-0 text-[#b45309]"
                />
                {profile.caveat}
              </p>
            ) : null}

            <div className="comic-agent-card-sm flex items-center gap-2.5 bg-[#fcf6e8] px-3 py-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-[9px] border-2 border-[#181412] bg-[#ffd426] text-[#181412] shadow-[1.5px_1.5px_0_#181412]">
                <ShieldCheck aria-hidden className="size-4" strokeWidth={2.4} />
              </span>
              <div className="min-w-0">
                <p className="font-black text-[11.5px] text-[#181412] leading-snug">
                  Sistem berjalan lokal
                </p>
                <p className="text-[10px] font-medium text-[#5c534c] leading-snug">
                  Delapan pemeriksa aktif di perangkat ini.
                </p>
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
            <section className="comic-agent-card-sm bg-[#fcf6e8] p-3.5">
              <h3 className="font-black text-[13px] text-[#181412]">
                Alur kerja
              </h3>
              <ol className="mt-3 list-none">
                {LUMINA_STEPS.map((step, stepIndex) => (
                  <li className="relative flex gap-3 pb-4 last:pb-0" key={step}>
                    {stepIndex < LUMINA_STEPS.length - 1 ? (
                      <span
                        aria-hidden
                        className="absolute top-4 bottom-0 left-[5px] w-[2px] bg-[#181412]/25"
                      />
                    ) : null}
                    <span
                      aria-hidden
                      className="relative mt-1 size-[12px] shrink-0 rounded-full border-2 border-[#181412] bg-[#ffd426]"
                    />
                    <div className="min-w-0">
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

            <p className="rounded-[12px] border-2 border-[#181412] bg-[#fff8dc] px-3 py-2.5 text-[10.5px] font-semibold text-[#181412] leading-snug shadow-[2.5px_2.5px_0_#181412]">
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
          : "border-transparent bg-transparent text-[#5c534c] hover:border-[#181412]/30 hover:bg-[#fffdf9] hover:text-[#181412]",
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
