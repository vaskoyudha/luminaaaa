"use client";

import {
  ArrowRight,
  ChevronDown,
  CircleDashed,
  type LucideIcon,
  ScanSearch,
  Waypoints,
} from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { AgentInfoHint } from "@/components/companion/agent-info-popover";
import {
  AGENT_COMIC_THEME,
  AGENT_REGISTRY,
  type AgentProfile,
  type DetectorAgent,
} from "@/components/companion/agents";
import type {
  PanelAgent,
  PanelLedger,
  PanelOutcome,
} from "@/components/companion/panel-ledger";
import type {
  SpawnedAgent,
  SpawnStatus,
} from "@/components/companion/spawn-ledger";
import { StatusPulse } from "@/components/companion/status-pulse";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { type AgentTrace, STAGE_LABEL } from "@/lib/contracts/agent-run";
import { cn } from "@/lib/utils";

const OUTCOME_TICK: Record<PanelOutcome, string> = {
  finding: "bg-[#ffd426]",
  clean: "bg-[#22c55e]",
  no_object: "bg-[#e7dfd1]",
  failed: "bg-[#ef4423]",
  live: "bg-[#f05a1a] motion-safe:animate-pulse",
  pending: "bg-white",
};

const SPAWN_LABEL: Record<SpawnStatus, string> = {
  berjalan: "Berjalan",
  selesai: "Selesai",
  gagal: "Gagal",
  dilewati: "Dilewati",
};

const SPAWN_TONE: Record<SpawnStatus, string> = {
  berjalan: "bg-[#ffd426] text-[#181412]",
  selesai: "bg-[#22c55e] text-[#181412]",
  gagal: "bg-[#ef4423] text-white",
  dilewati: "bg-[#fcf6e8] text-[#5c534c]",
};

const OUTCOME_LABEL: Record<PanelOutcome, string> = {
  finding: "menemukan",
  clean: "nihil",
  no_object: "tanpa objek",
  failed: "gagal",
  live: "berjalan",
  pending: "belum tercatat",
};

const STAGE_STATUS_LABEL: Record<string, string> = {
  menunggu: "menunggu",
  berjalan: "berjalan",
  selesai: "selesai",
  temuan: "menemukan",
  dilewati: "tanpa objek",
  gagal: "gagal",
};

function formatMs(ms: number): string {
  if (ms < 0.1) return "<0,1 ms";
  return `${ms.toFixed(1).replace(".", ",")} ms`;
}

/** Mascot portrait first; the role icon is only a fallback. */
function AgentAvatar({
  profile,
  size = 28,
}: {
  profile: AgentProfile;
  size?: number;
}): ReactNode {
  if (!profile.portrait) {
    const Icon = profile.icon;
    return (
      <Icon aria-hidden className="size-1/2 stroke-[2.3] text-[#181412]" />
    );
  }
  return (
    <Image
      alt=""
      className="size-full shrink-0 object-cover"
      height={size}
      referrerPolicy="no-referrer"
      src={profile.portrait}
      width={size}
    />
  );
}

export { PanelIcon } from "@/components/companion/panel-disc";

/**
 * A section heading in the retro-comic panel style: an inked square icon tile,
 * crisp bold title, and optional right-hand sticker meta.
 */
export function PanelSectionHeading({
  id,
  icon: Icon,
  tone = "brand",
  meta,
  children,
  className,
}: {
  id?: string;
  icon: LucideIcon;
  tone?: "brand" | "warn" | "danger";
  meta?: ReactNode;
  children: ReactNode;
  className?: string;
}): ReactNode {
  const iconTone =
    tone === "danger"
      ? "bg-[#ef4423] text-white"
      : tone === "warn"
        ? "bg-[#ffd426] text-[#181412]"
        : "bg-[#f05a1a] text-white";

  return (
    <div className={cn("flex min-w-0 items-center gap-2", className)}>
      <span
        aria-hidden
        className={cn(
          "comic-num-tile inline-flex size-6.5 shrink-0 items-center justify-center rounded-[8px]",
          iconTone,
        )}
      >
        <Icon className="size-3.5 stroke-[2.5]" />
      </span>
      <h3
        className="min-w-0 flex-1 truncate font-black text-[12.5px] text-[#181412] tracking-tight"
        id={id}
      >
        {children}
      </h3>
      {meta ? <span className="shrink-0">{meta}</span> : null}
    </div>
  );
}

/** Coverage is a sentence first and inked comic ticks second, never a percentage. */
export function CoverageStrip({ ledger }: { ledger: PanelLedger }) {
  const { counts } = ledger;
  const parts: string[] = [];

  if (counts.checked > 0) parts.push(`${counts.checked} diperiksa`);
  if (counts.finding > 0) parts.push(`${counts.finding} menemukan`);
  if (counts.clean > 0) parts.push(`${counts.clean} nihil`);
  if (counts.noObject > 0) parts.push(`${counts.noObject} tanpa objek`);
  if (counts.failed > 0) parts.push(`${counts.failed} gagal`);
  if (counts.live > 0) parts.push(`${counts.live} berjalan`);
  if (counts.pending > 0) parts.push(`${counts.pending} belum tercatat`);

  const sentence =
    counts.checked === 0 && counts.live === 0
      ? "Tanpa catatan pipeline"
      : parts.join(" · ");

  return (
    <div className="mt-2 space-y-1.5">
      <p className="font-bold text-[10.5px] text-[#4a433e] leading-snug">
        {sentence}
      </p>
      <div aria-hidden className="flex gap-1">
        {ledger.agents.map((agent, index) => (
          <span
            className={cn(
              "h-2.5 flex-1 rounded-[5px] border-[1.5px] border-[#181412] transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 hover:scale-y-125 motion-safe:animate-[trace-enter_260ms_ease-out_both]",
              OUTCOME_TICK[agent.outcome],
            )}
            data-coverage-tick
            data-outcome={agent.outcome}
            key={agent.agent}
            style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
            title={`${STAGE_LABEL[agent.agent].label}: ${OUTCOME_LABEL[agent.outcome]}`}
          />
        ))}
      </div>
    </div>
  );
}

/** The single findings list. Every row names the agent that produced it. */
export function FindingsSection({
  agents,
  titleId,
  onSelectEvidence,
  onSelectAgent,
}: {
  agents: readonly PanelAgent[];
  titleId: string;
  onSelectEvidence?: (evidence: string) => void;
  onSelectAgent?: (agent: DetectorAgent) => void;
}): ReactNode {
  const total = agents.reduce((sum, agent) => sum + agent.count, 0);

  return (
    <section
      aria-labelledby={`${titleId}-findings`}
      className="comic-scope mt-4"
    >
      <PanelSectionHeading
        icon={ScanSearch}
        id={`${titleId}-findings`}
        tone={total > 0 ? "warn" : "brand"}
      >
        {total > 0 ? `Menemukan · ${total}` : "Temuan"}
      </PanelSectionHeading>
      <ul aria-label="Temuan terdeteksi" className="mt-2.5 flex flex-col gap-3">
        {agents.length === 0 ? (
          <li className="comic-agent-card-sm rounded-[14px] bg-[#fcf6e8] px-3.5 py-3 font-semibold text-[11.5px] text-[#4a433e] leading-relaxed">
            Tidak ada pola penipuan yang dikenali pada pesan ini.
          </li>
        ) : (
          agents.map((agent, agentIndex) => {
            const profile = AGENT_REGISTRY[agent.agent];
            const theme = AGENT_COMIC_THEME[agent.agent];
            return (
              <li
                className="group/agent-card comic-agent-card comic-agent-card-lift overflow-hidden rounded-[18px] bg-[#fffdf9] motion-safe:animate-[card-rise_380ms_cubic-bezier(0.22,1,0.36,1)_both]"
                key={agent.agent}
                style={{
                  animationDelay: `${Math.min(agentIndex, 6) * 55}ms`,
                }}
              >
                <div aria-hidden className="comic-hazard-strip !h-2 w-full" />
                <div
                  className={cn(
                    "comic-inset-header flex items-center gap-2 px-3 py-2.5",
                    theme.banner,
                  )}
                >
                  <button
                    aria-label={`Tampilkan info ${profile.displayName} (${profile.label})`}
                    className="group/info flex min-w-0 flex-1 items-center gap-2.5 rounded-[10px] p-0.5 text-left outline-none transition-colors hover:bg-black/10 focus-visible:ring-2 focus-visible:ring-[#ffd426]"
                    onClick={() => onSelectAgent?.(agent.agent)}
                    type="button"
                  >
                    <span className="comic-portrait-tile relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-white">
                      <AgentAvatar profile={profile} size={36} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block truncate font-black text-[13px] leading-tight",
                          theme.darkText
                            ? "text-[#181412]"
                            : "comic-3d-header-white",
                        )}
                      >
                        {profile.displayName}
                      </span>
                      <span
                        className={cn(
                          "mt-0.5 block truncate font-mono font-bold text-[10px] leading-tight",
                          theme.darkText
                            ? "text-[#181412]/75"
                            : "text-white/90",
                        )}
                      >
                        {profile.label}
                      </span>
                    </span>
                    <AgentInfoHint
                      className={cn(
                        theme.darkText
                          ? "text-[#181412]/80 group-hover/info:text-[#181412]"
                          : "text-white/90 group-hover/info:text-[#ffd426]",
                      )}
                    />
                  </button>
                  <span
                    className={cn(
                      "comic-sticker comic-stamp-pop tabular shrink-0 rounded-[8px] px-2 py-0.5 font-mono font-black text-[10px]",
                      theme.sticker,
                    )}
                  >
                    {agent.count} temuan
                  </span>
                </div>
                <ul className="flex flex-col gap-2 bg-[#fffdf9] p-2.5">
                  {agent.findings.map((signal, index) => (
                    <li
                      className="rounded-[12px] border-2 border-[#181412] bg-white px-3 py-2.5 shadow-[2.5px_2.5px_0_#181412] transition-colors duration-150 hover:bg-[#fff8dc]/60 motion-safe:animate-[finding-in_420ms_cubic-bezier(0.22,1,0.36,1)_both]"
                      key={`${signal.label}-${signal.evidence}`}
                      style={{
                        animationDelay: `${Math.min(index, 8) * 45}ms`,
                      }}
                    >
                      <p className="font-extrabold text-[11.5px] text-[#181412] leading-snug">
                        {signal.label}
                      </p>
                      {signal.evidence ? (
                        <p className="mt-1.5 rounded-[8px] border-[1.5px] border-[#181412]/25 bg-[#fcf6e8] px-2.5 py-1.5 font-medium text-[11px] text-[#4a433e] leading-snug">
                          “{signal.evidence}”
                        </p>
                      ) : null}
                      {onSelectEvidence && signal.evidence ? (
                        <button
                          aria-label={`Lihat di pesan: ${signal.label}`}
                          className="group comic-btn-yellow mt-2 inline-flex items-center gap-1.5 rounded-[9px] px-2.5 py-1 font-black text-[10.5px] text-[#181412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f05a1a]"
                          onClick={() => onSelectEvidence(signal.evidence)}
                          type="button"
                        >
                          <span>Lihat di pesan</span>
                          <ArrowRight
                            aria-hidden
                            className="arrow-nudge arrow-nudge--right size-3 stroke-[2.8]"
                          />
                        </button>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
}

/**
 * The spawn list: only agents the orchestrator actually started. Unlike the
 * engine roster below, a detector the planner never chose has no row here.
 */
export function SpawnedSection({
  agents,
  titleId,
  onSelectAgent,
}: {
  agents: readonly SpawnedAgent[];
  titleId: string;
  onSelectAgent?: (agent: DetectorAgent) => void;
}): ReactNode {
  if (agents.length === 0) return null;

  return (
    <section
      aria-labelledby={`${titleId}-spawned`}
      className="comic-scope mt-3.5"
    >
      <PanelSectionHeading icon={Waypoints} id={`${titleId}-spawned`}>
        Sub-agen dijalankan · {agents.length}
      </PanelSectionHeading>
      <ul
        aria-label="Sub-agen yang dijalankan"
        className="mt-2.5 flex flex-col gap-2.5"
      >
        {agents.map((item, index) => {
          const profile = AGENT_REGISTRY[item.agent];
          const theme = AGENT_COMIC_THEME[item.agent];
          const live = item.status === "berjalan";

          return (
            <li
              className={cn(
                "group/agent-card comic-agent-card-sm comic-agent-card-sm-lift relative overflow-hidden rounded-[15px] bg-white motion-safe:animate-[finding-in_360ms_cubic-bezier(0.22,1,0.36,1)_both]",
                live && "bg-[#fff8dc]",
              )}
              key={item.agent}
              style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
            >
              <div
                aria-hidden
                className={cn(
                  "h-1.5 w-full border-[#181412] border-b",
                  item.status === "gagal" ? "bg-[#ef4423]" : theme.swatch,
                )}
              />
              {live ? (
                <>
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 to-transparent comic-agent-scan"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] overflow-hidden bg-[#181412]/10"
                  >
                    <span className="block h-full w-1/3 bg-gradient-to-r from-transparent via-[#f05a1a] to-transparent motion-safe:animate-[live-sheen_1.4s_linear_infinite]" />
                  </span>
                </>
              ) : null}
              <button
                aria-label={`Tampilkan info sub-agen ${profile.displayName} (${profile.label})`}
                className="group/info relative flex w-full items-start gap-2.5 px-3 py-2.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#f05a1a] focus-visible:ring-inset"
                onClick={() => onSelectAgent?.(item.agent)}
                type="button"
              >
                <span className="relative shrink-0">
                  <span className="comic-portrait-tile flex size-9 items-center justify-center overflow-hidden rounded-[10px] bg-white">
                    <AgentAvatar profile={profile} size={36} />
                  </span>
                  {live ? (
                    <StatusPulse
                      className="absolute -top-1 -right-1 size-3 rounded-full border-[1.5px] border-[#181412] bg-[#f05a1a]"
                      kind="opacity"
                    />
                  ) : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate font-black text-[12.5px] text-[#181412]">
                      {profile.displayName}
                    </span>
                    <AgentInfoHint className="size-3 text-[#4a433e]" />
                  </span>
                  <span className="mt-0.5 block truncate font-medium text-[10.5px] text-[#5c534c] leading-snug">
                    {item.task}
                  </span>
                </span>
                <span
                  className={cn(
                    "tabular shrink-0 rounded-[7px] border-[1.5px] border-[#181412] px-2 py-0.5 font-mono font-extrabold text-[9.5px] leading-tight shadow-[1.5px_1.5px_0_#181412]",
                    item.status === "selesai" && item.findings > 0
                      ? "bg-[#ffd426] text-[#181412]"
                      : SPAWN_TONE[item.status],
                  )}
                >
                  {item.status === "selesai" && item.findings > 0
                    ? `${item.findings} temuan`
                    : SPAWN_LABEL[item.status]}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** A compact group for agents that did not produce a finding. */
export function CoverageGroup({
  label,
  agents,
  defaultOpen = false,
  icon: Icon = CircleDashed,
  onSelectAgent,
}: {
  label: string;
  agents: readonly PanelAgent[];
  defaultOpen?: boolean;
  /** Heading glyph; each coverage bucket passes its own. */
  icon?: LucideIcon;
  onSelectAgent?: (agent: DetectorAgent) => void;
}): ReactNode {
  if (agents.length === 0) return null;

  return (
    <Collapsible defaultOpen={defaultOpen} className="comic-scope">
      <CollapsibleTrigger className="comic-agent-card-sm comic-agent-card-sm-lift group flex w-full items-center justify-between gap-2 rounded-[14px] bg-[#fcf6e8] px-3 py-2 text-left transition-colors hover:bg-[#fff8dc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f05a1a]">
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden
            className="comic-num-tile inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-white text-[#181412]"
          >
            <Icon className="size-3.5 stroke-[2.3]" />
          </span>
          <span className="min-w-0 truncate font-black text-[12px] text-[#181412]">
            {label}
          </span>
          <span className="tabular rounded-[6px] border border-[#181412] bg-white px-1.5 py-0.5 font-mono font-extrabold text-[10px] text-[#181412] leading-none">
            · {agents.length}
          </span>
        </span>
        <ChevronDown
          aria-hidden
          className="size-4 shrink-0 text-[#181412] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[state=open]:rotate-180"
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="comic-drawer-body mt-2 flex flex-col gap-2 ps-1">
          {agents.map((agent, index) => {
            const profile = AGENT_REGISTRY[agent.agent];
            const theme = AGENT_COMIC_THEME[agent.agent];
            return (
              <li
                className="group/agent-card comic-agent-card-sm comic-agent-card-sm-lift overflow-hidden rounded-[12px] bg-white motion-safe:animate-[trace-enter_240ms_ease-out_both]"
                key={agent.agent}
                style={{ animationDelay: `${Math.min(index, 8) * 28}ms` }}
              >
                <div className="flex items-stretch">
                  <span
                    aria-hidden
                    className={cn(
                      "w-1.5 shrink-0 border-[#181412] border-r",
                      theme.swatch,
                    )}
                  />
                  <div className="min-w-0 flex-1 px-2.5 py-2">
                    <button
                      aria-label={`Tampilkan info ${profile.displayName} (${profile.label})`}
                      className="group/info flex w-full items-center justify-between gap-2 rounded-[6px] text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#f05a1a]"
                      onClick={() => onSelectAgent?.(agent.agent)}
                      type="button"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="comic-portrait-tile flex size-6.5 shrink-0 items-center justify-center overflow-hidden rounded-[7px] bg-white">
                          <AgentAvatar profile={profile} size={26} />
                        </span>
                        <span className="truncate font-extrabold text-[11.5px] text-[#181412]">
                          {profile.displayName}
                        </span>
                        <AgentInfoHint className="size-2.5 text-[#5c534c]" />
                      </span>
                      {agent.ms != null ? (
                        <span className="tabular shrink-0 rounded-[5px] border border-[#181412]/30 bg-[#fcf6e8] px-1.5 py-0.5 font-mono font-bold text-[9.5px] text-[#181412]">
                          {formatMs(agent.ms)}
                        </span>
                      ) : null}
                    </button>
                    <p className="mt-1 ps-8.5 font-medium text-[10.5px] text-[#5c534c] leading-snug">
                      {agent.note ??
                        (agent.outcome === "pending"
                          ? "Belum ada catatan pipeline."
                          : "0 temuan")}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}

/** The measured run, kept as a disclosure so the ledger stays scannable. */
export function TraceDisclosure({ trace }: { trace: AgentTrace }): ReactNode {
  const total = formatMs(trace.totalMs);

  return (
    <Collapsible className="comic-scope">
      <CollapsibleTrigger className="comic-agent-card-sm comic-agent-card-sm-lift group flex w-full items-center justify-between gap-2 rounded-[12px] bg-white px-3 py-2 text-left text-[11px] font-extrabold text-[#181412] transition-colors hover:bg-[#fff8dc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f05a1a]">
        <span className="tabular font-mono">
          Jejak {trace.stages.length} tahap · {total}
        </span>
        <ChevronDown
          aria-hidden
          className="size-3.5 shrink-0 text-[#181412] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[state=open]:rotate-180"
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ol className="comic-drawer-body mt-2 flex flex-col gap-1.5 rounded-[12px] border-2 border-[#181412] bg-[#fcf6e8] p-2 shadow-[2.5px_2.5px_0_#181412]">
          {trace.stages.map((stage, index) => (
            <li
              className="rounded-[8px] border border-[#181412]/25 bg-white px-2.5 py-1.5 text-[10.5px] leading-snug transition-colors hover:bg-[#fff8dc] motion-safe:animate-[trace-enter_200ms_ease-out_both]"
              key={stage.id}
              style={{ animationDelay: `${Math.min(index, 10) * 22}ms` }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-extrabold text-[#181412]">
                  {stage.label}
                </span>
                <span className="tabular shrink-0 font-mono font-bold text-[9.5px] text-[#5c534c]">
                  {STAGE_STATUS_LABEL[stage.status] ?? stage.status} ·{" "}
                  {formatMs(stage.ms)}
                </span>
              </div>
              {stage.note ? (
                <p className="mt-0.5 font-medium text-[#5c534c]">
                  {stage.note}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </CollapsibleContent>
    </Collapsible>
  );
}
