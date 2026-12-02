"use client";

import {
  Brain,
  Check,
  ChevronRight,
  CircleAlert,
  EyeOff,
  Gauge,
  Globe,
  Link2,
  ScanSearch,
  Sparkles,
  Tags,
  Workflow,
  Wrench,
} from "lucide-react";
import Image from "next/image";
import * as React from "react";
import { ActivityOrb } from "@/components/companion/activity-orb";
import {
  AgentSceneArt,
  FindingPatternArt,
} from "@/components/companion/agent-illustrations";
import {
  AgentInfoHint,
  AgentInfoPopover,
} from "@/components/companion/agent-info-popover";
import { AGENT_COMIC_THEME } from "@/components/companion/agents";
import {
  CommanderCard,
  type CommanderPhase,
} from "@/components/companion/commander-card";
import { StatusPulse } from "@/components/companion/status-pulse";
import { SHIMMER_TEXT_CLASS } from "@/components/companion/thinking-row";
import { AGENT_IDENTITIES } from "@/lib/agents/identities";
import type { OrchestratorEvent } from "@/lib/contracts/orchestrator";
import { cn } from "@/lib/utils";

interface AgentBlock {
  start: Extract<OrchestratorEvent, { type: "agent_start" }>;
  thoughts: Extract<OrchestratorEvent, { type: "thought" }>[];
  tools: Extract<OrchestratorEvent, { type: "tool_call" }>[];
  results: Extract<OrchestratorEvent, { type: "tool_result" }>[];
  end: Extract<OrchestratorEvent, { type: "agent_result" }> | null;
}

function groupAgents(events: OrchestratorEvent[]): AgentBlock[] {
  const blocks: AgentBlock[] = [];
  const byAgent = new Map<string, AgentBlock>();
  for (const event of events) {
    if (event.type === "agent_start") {
      const block: AgentBlock = {
        start: event,
        thoughts: [],
        tools: [],
        results: [],
        end: null,
      };
      blocks.push(block);
      byAgent.set(event.agent, block);
      continue;
    }
    if (!("agent" in event)) continue;
    const block = byAgent.get(event.agent);
    if (!block) continue;
    if (event.type === "thought") block.thoughts.push(event);
    if (event.type === "tool_call") block.tools.push(event);
    if (event.type === "tool_result") block.results.push(event);
    if (event.type === "agent_result") block.end = event;
  }
  return blocks;
}

/** One glyph per orchestrator tool; an unknown tool still reads as a tool. */
const TOOL_ICONS: Record<string, typeof Wrench> = {
  score_message: Gauge,
  scan_detector: ScanSearch,
  extract_links: Link2,
  verify_link: Globe,
  domain_lookup: Globe,
  extract_entities: Tags,
  scrub_secrets: EyeOff,
};

/**
 * Lightweight inline collapsible drawer for an agent's tool calls — uses subtle
 * hairline separation instead of heavy nested bordered boxes.
 */
function ToolProcess({
  calls,
  results,
  live,
}: {
  calls: AgentBlock["tools"];
  results: AgentBlock["results"];
  live: boolean;
}): React.ReactNode {
  if (calls.length === 0) return null;

  const names = [...new Set(calls.map((call) => call.tool))];
  const pending = calls.some(
    (call) => !results.some((result) => result.callId === call.callId),
  );
  const okCount = results.filter((result) => result.ok).length;

  return (
    <details className="group/tools border-[#181412]/12 border-b border-dashed py-1.5">
      <summary className="flex cursor-pointer select-none items-center gap-2 rounded-[10px] px-2 py-1 text-[11px] font-bold text-[#4a433e] transition-colors hover:bg-[#fcf6e8] hover:text-[#181412]">
        <span className="relative flex size-5 shrink-0 items-center justify-center rounded-md bg-[#fff3c4] text-[#181412]">
          <Wrench aria-hidden className="size-3 stroke-[2.3]" />
          {live && pending ? (
            <StatusPulse
              className="absolute -top-0.5 -right-0.5 size-2 rounded-full border border-[#181412] bg-[#ef4423]"
              kind="opacity"
            />
          ) : null}
        </span>
        <span className="min-w-0 truncate font-mono font-bold text-[10.5px] text-[#181412]">
          Proses tool · {names.join(", ")}
        </span>
        <span className="ml-auto shrink-0 font-mono font-semibold text-[10px] text-[#5c534c] tabular-nums">
          {calls.length} panggilan{results.length > 0 ? ` · ${okCount} ok` : ""}
        </span>
        <ChevronRight
          aria-hidden
          className="size-3.5 shrink-0 text-[#5c534c] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-open/tools:rotate-90"
        />
      </summary>
      <div className="comic-drawer-body mt-2 flex flex-col divide-y divide-[#181412]/10 pl-7">
        {calls.map((call, idx) => {
          const result = results.find((item) => item.callId === call.callId);
          const Icon = TOOL_ICONS[call.tool] ?? Wrench;

          return (
            <div
              key={call.callId}
              style={{ animationDelay: `${Math.min(idx, 8) * 35}ms` }}
              className="min-w-0 py-2 first:pt-0 last:pb-1 motion-safe:animate-[trace-enter_220ms_ease-out_both]"
            >
              <div className="flex items-center gap-2">
                <Icon
                  aria-hidden
                  className="size-3.5 shrink-0 stroke-[2.2] text-[#f05a1a]"
                />
                <span className="font-mono font-bold text-[10.5px] text-[#181412]">
                  {call.tool}
                </span>
                {result ? (
                  <span
                    className={cn(
                      "ml-auto font-mono font-extrabold text-[10px] tabular-nums",
                      result.ok ? "text-[#15803d]" : "text-[#c62828]",
                    )}
                  >
                    {result.ok ? "ok" : "gagal"} · {result.ms} ms
                  </span>
                ) : (
                  <span className="ml-auto font-mono font-extrabold text-[#b45309] text-[10px]">
                    berjalan
                  </span>
                )}
              </div>
              <pre className="mt-1.5 max-h-32 overflow-auto whitespace-pre-wrap break-words rounded-[10px] bg-[#fcf6e8] px-2.5 py-2 font-mono text-[9.5px] text-[#4a433e] leading-relaxed">
                {result?.output || JSON.stringify(call.args, null, 2)}
              </pre>
            </div>
          );
        })}
      </div>
    </details>
  );
}

export function ProcessTrace({
  events,
  className,
  live = true,
  startedAt,
}: {
  events: OrchestratorEvent[];
  className?: string;
  live?: boolean;
  /** Epoch ms when the run left the client, for the commander's live counter. */
  startedAt?: number;
}) {
  const plan = events.find(
    (event): event is Extract<OrchestratorEvent, { type: "plan" }> =>
      event.type === "plan",
  );
  const synthesis = events.find(
    (event): event is Extract<OrchestratorEvent, { type: "synthesis_end" }> =>
      event.type === "synthesis_end",
  );
  const blocks = React.useMemo(() => groupAgents(events), [events]);
  const runStart = events.find((event) => event.type === "run_start");
  const commander = events.find(
    (event): event is Extract<OrchestratorEvent, { type: "commander_say" }> =>
      event.type === "commander_say",
  );
  const consensus = events.find(
    (event): event is Extract<OrchestratorEvent, { type: "consensus" }> =>
      event.type === "consensus",
  );
  const decision = events.find(
    (event): event is Extract<OrchestratorEvent, { type: "score_decision" }> =>
      event.type === "score_decision",
  );
  if (!runStart && !plan && blocks.length === 0) return null;

  const phase: CommanderPhase = synthesis
    ? "done"
    : !live
      ? "stopped"
      : plan
        ? blocks.length > 0
          ? "delegating"
          : "preparing"
        : commander
          ? "recognising"
          : "reading";

  const visibleBlocks = blocks.filter(
    (block) => block.end?.status !== "dilewati",
  );
  const stepCount = visibleBlocks.reduce(
    (total, block) => total + 1 + block.thoughts.length + block.tools.length,
    0,
  );

  return (
    <details
      open
      className={cn(
        "comic-scope group max-w-[94%] text-[12px] motion-safe:animate-[trace-enter_220ms_ease-out]",
        className,
      )}
    >
      {/* Slim unboxed toggle header — no repetitive heavy nested chrome */}
      <summary className="flex cursor-pointer select-none items-center gap-2.5 rounded-[14px] border-2 border-[#181412]/15 bg-[#fcf6e8]/85 px-3 py-2 font-bold transition-colors hover:border-[#181412]/35 hover:bg-[#fff8dc]">
        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[8px] border-[1.5px] border-[#181412] bg-[#ffd426] text-[#181412] shadow-[1.5px_1.5px_0_#181412]">
          <Workflow aria-hidden className="size-3.5 stroke-[2.5]" />
        </span>
        <span
          className={cn(
            "font-black text-[13.5px] leading-5 tracking-tight",
            live && !synthesis ? SHIMMER_TEXT_CLASS : "text-[#181412]",
          )}
        >
          Proses agen
        </span>
        {stepCount > 0 ? (
          <span className="tabular font-mono font-bold text-[#5c534c] text-[11px]">
            · {stepCount} langkah
          </span>
        ) : null}
        {synthesis ? (
          <span className="comic-stamp-pop ml-auto inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#181412] bg-[#22c55e] px-2.5 py-0.5 font-extrabold text-[10px] text-[#181412]">
            <Check aria-hidden className="size-3 stroke-[3]" /> selesai
          </span>
        ) : null}
        <ChevronRight
          aria-hidden
          className={cn(
            "size-4 text-[#181412] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
            synthesis ? "" : "ml-auto",
            "group-open:rotate-90",
          )}
        />
      </summary>

      <div className="comic-drawer-body mt-3.5 flex flex-col gap-4">
        <CommanderCard
          phase={phase}
          announcement={commander?.text}
          source={commander?.source}
          startedAt={startedAt}
        />

        {consensus?.groups[0] || decision ? (
          <section
            aria-label="Konsensus agen"
            className="flex items-start gap-3 rounded-[16px] border-2 border-[#181412] bg-[#fff8dc] px-4 py-3 shadow-[3px_3px_0_#181412]"
          >
            <span className="comic-num-tile mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-[9px] bg-[#181412] text-[#ffd426]">
              <Sparkles aria-hidden className="size-3.5 stroke-[2.4]" />
            </span>
            <div className="min-w-0 flex-1 space-y-0.5">
              {consensus?.groups[0] ? (
                <p className="font-bold text-[12px] text-[#4a433e]">
                  {consensus.groups[0].agents.length} agen sepakat ·{" "}
                  <span className="font-mono font-extrabold text-[#181412]">
                    {consensus.groups[0].pattern}
                  </span>
                </p>
              ) : null}
              {decision ? (
                <p className="font-black text-[12.5px] text-[#181412]">
                  Skor akhir {decision.result.score}/100 ·{" "}
                  <span className="font-bold text-[#f05a1a]">
                    {decision.source === "model"
                      ? "dinilai Lumina"
                      : "skor engine dipertahankan"}
                  </span>
                </p>
              ) : null}
            </div>
          </section>
        ) : null}

        {plan || blocks.length > 0 ? (
          <section
            aria-label="Agen di bawah komando Lumina"
            className="flex flex-col gap-4"
          >
            {visibleBlocks.length === 0 ? (
              <div className="rounded-[14px] border border-[#181412]/15 bg-[#fcf6e8] px-3.5 py-2.5 font-bold text-[12px] text-[#5c534c]">
                {blocks.length > 0
                  ? "Tidak ada agen yang sempat melapor."
                  : "Menyiapkan agen…"}
              </div>
            ) : null}

            {visibleBlocks.length > 0 ? (
              <ol className="flex flex-col gap-5">
                {visibleBlocks.map((block, index) => {
                  const agentId = block.start.agent;
                  const identity = AGENT_IDENTITIES[agentId];
                  const theme = AGENT_COMIC_THEME[agentId];
                  const running = !block.end;
                  const failed = block.end?.status === "gagal";
                  const headerText = theme.darkText
                    ? "text-[#181412]"
                    : "text-white";
                  const subText = theme.darkText
                    ? "text-[#181412]/75"
                    : "text-white/85";

                  return (
                    <li
                      key={agentId}
                      style={{
                        animationDelay: `${Math.min(index, 6) * 55}ms`,
                      }}
                      className="group/agent-card comic-card-pop relative flex flex-col overflow-hidden rounded-[22px] border-[2.5px] border-[#181412] bg-[#fffdf9] shadow-[4px_4px_0_#181412]"
                    >
                      {/* Illustrated Comic Scene Banner — Inspired by Simulasi Mission Artwork (Zero Checkered Strip) */}
                      <div
                        className={cn(
                          "comic-inset-header relative overflow-hidden px-4 py-3.5 sm:px-5",
                          theme.banner,
                        )}
                      >
                        <span
                          aria-hidden
                          className="comic-rivet absolute top-2.5 left-2.5 hidden sm:block"
                        />
                        <span
                          aria-hidden
                          className="comic-rivet absolute top-2.5 right-2.5 hidden sm:block"
                        />

                        {running ? (
                          <span
                            aria-hidden
                            className="comic-agent-scan pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                          />
                        ) : null}

                        <div className="relative flex items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <AgentInfoPopover
                              agent={agentId}
                              className="flex min-w-0 items-start gap-2.5 rounded-[12px] p-0.5 transition-colors hover:bg-black/10"
                            >
                              <span className="comic-portrait-tile relative size-11 shrink-0 overflow-hidden rounded-[13px] bg-white">
                                <Image
                                  src={identity.portrait}
                                  alt=""
                                  width={44}
                                  height={44}
                                  className="size-full object-cover"
                                />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="flex flex-wrap items-center gap-1.5">
                                  {running ? (
                                    <ActivityOrb className="size-3.5 shrink-0" />
                                  ) : null}
                                  <span
                                    className={cn(
                                      "font-black text-[15.5px] leading-tight tracking-tight",
                                      theme.darkText
                                        ? "text-[#181412]"
                                        : "comic-3d-header-white",
                                    )}
                                  >
                                    {identity.displayName}
                                  </span>
                                  <span
                                    data-agent-tone={agentId}
                                    className={cn(
                                      "comic-sticker rounded-[8px] px-2 py-0.5 font-extrabold text-[10px] leading-tight",
                                      theme.sticker,
                                    )}
                                  >
                                    {identity.field}
                                  </span>
                                  <AgentInfoHint
                                    className={cn(
                                      "size-3.5",
                                      theme.darkText
                                        ? "text-[#181412]/80 group-hover/info:text-[#181412]"
                                        : "text-white/90 group-hover/info:text-[#ffd426]",
                                    )}
                                  />
                                </span>
                                <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                  <span
                                    className={cn(
                                      "rounded-[5px] border border-current/25 px-1.5 py-0.5 font-mono font-bold text-[9.5px] leading-none",
                                      headerText,
                                      theme.darkText
                                        ? "bg-white/65"
                                        : "bg-black/20",
                                    )}
                                  >
                                    {agentId}
                                  </span>
                                  <span
                                    className={cn(
                                      "font-mono font-semibold text-[10px] leading-none",
                                      subText,
                                    )}
                                  >
                                    {block.start.label}
                                  </span>
                                  <span
                                    className={cn(
                                      "comic-sticker tabular inline-flex items-center rounded-full px-2 py-0.5 font-mono font-extrabold text-[9.5px] leading-none",
                                      block.end?.status === "selesai"
                                        ? "comic-stamp-pop bg-[#22c55e] text-[#181412]"
                                        : failed
                                          ? "comic-stamp-pop bg-[#ef4423] text-white"
                                          : "bg-[#ffd426] text-[#181412]",
                                    )}
                                  >
                                    {block.end?.status ?? "berjalan"}
                                    {block.end ? ` · ${block.end.ms} ms` : ""}
                                  </span>
                                </span>
                              </span>
                            </AgentInfoPopover>
                          </div>

                          {/* Rich Animated Custom SVG Art Scene per Sub-Agent */}
                          <div className="hidden shrink-0 sm:block">
                            <AgentSceneArt
                              agent={agentId}
                              className="h-[74px] w-[112px] drop-shadow-[0_3px_0_rgba(24,20,18,0.28)]"
                            />
                          </div>
                        </div>

                        {running ? (
                          <span
                            aria-hidden
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] overflow-hidden bg-black/20"
                          >
                            <span className="block h-full w-1/3 bg-gradient-to-r from-transparent via-[#ffd426] to-transparent motion-safe:animate-[live-sheen_1.4s_linear_infinite]" />
                          </span>
                        ) : null}
                      </div>

                      {/* Open Paper Stage — Zero Nested Boxes Inside Boxes */}
                      <div className="flex flex-1 flex-col bg-[#fffdf9] px-4 py-4 sm:px-5">
                        {/* Playful Comic Speech Bubble for the Agent's Summary */}
                        {block.end?.summary ? (
                          <div className="comic-bubble-pop relative mb-4">
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 18 10"
                              className="pointer-events-none ml-5 block h-2.5 w-4 overflow-visible"
                            >
                              <path
                                d="M2 10L9 1.5L16 10"
                                fill="#fcf6e8"
                                stroke="#181412"
                                strokeWidth="2"
                                strokeLinejoin="round"
                              />
                              <path
                                d="M3 10H15"
                                stroke="#fcf6e8"
                                strokeWidth="3"
                              />
                            </svg>
                            <p className="rounded-[16px] border-2 border-[#181412]/80 bg-[#fcf6e8] px-4 py-3 font-serif text-[15px] text-[#181412] leading-[1.7]">
                              {block.end.summary}
                            </p>
                          </div>
                        ) : null}

                        {/* Open Forensic Timeline for Poin Temuan — ZERO Container-Inside-Container */}
                        {block.end && block.end.points.length > 0 ? (
                          <div className="mt-1">
                            <div className="flex items-center justify-between gap-2 pb-2.5">
                              <div className="flex items-center gap-2">
                                <span
                                  aria-hidden
                                  className={cn(
                                    "inline-block size-2.5 rounded-full border-[1.5px] border-[#181412]",
                                    theme.swatch,
                                  )}
                                />
                                <p className="font-black text-[#181412] text-[11px] uppercase tracking-[0.12em]">
                                  Poin temuan
                                </p>
                              </div>
                              <span className="tabular font-mono font-bold text-[#5c534c] text-[10.5px]">
                                {block.end.points.length} sinyal teridentifikasi
                              </span>
                            </div>

                            <ul className="relative flex flex-col divide-y divide-[#181412]/10 border-[#181412]/15 border-t border-dashed">
                              {/* Vertical dashed forensic timeline spine */}
                              <span
                                aria-hidden
                                className="pointer-events-none absolute top-5 bottom-5 left-[15px] w-0 border-[#181412]/25 border-l-2 border-dashed"
                              />

                              {block.end.points.map((point, idx) => (
                                <li
                                  key={`${point.signal}-${idx}`}
                                  data-finding-point
                                  style={{
                                    animationDelay: `${Math.min(idx, 8) * 90}ms`,
                                  }}
                                  className="motion-safe:animate-[finding-in_420ms_ease-out_both] relative flex items-start gap-3.5 py-4 first:pt-3.5 last:pb-2"
                                >
                                  {/* Spine Index Node */}
                                  <span className="comic-num-tile tabular relative z-10 mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[#ffd426] font-mono font-black text-[12px] text-[#181412]">
                                    {idx + 1}
                                  </span>

                                  {/* Open Editorial Forensic Body */}
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-start justify-between gap-3">
                                      <div className="min-w-0 flex-1">
                                        <p className="font-bold font-serif text-[15px] text-[#181412] leading-snug">
                                          {point.point}
                                        </p>
                                        <p className="mt-1 font-mono font-bold text-[#5c534c] text-[10.5px]">
                                          {point.pattern}
                                        </p>
                                      </div>

                                      {/* Animated Pattern-Matched Custom SVG Emblem */}
                                      <FindingPatternArt
                                        pattern={point.pattern}
                                        signal={point.signal}
                                        className="size-11 shrink-0"
                                      />
                                    </div>

                                    <p className="mt-2 font-serif text-[13.5px] text-[#3d3530] leading-[1.68]">
                                      <span className="font-bold text-[#181412]">
                                        Alasan:{" "}
                                      </span>
                                      {point.reason}
                                    </p>

                                    {/* Unboxed soft tint highlight for Watchout — no heavy borders */}
                                    <p className="mt-2 rounded-[10px] bg-[#fff3f0] px-3 py-1.5 font-serif text-[13px] text-[#a61b12] leading-[1.6]">
                                      <span className="font-bold">
                                        Perhatikan:{" "}
                                      </span>
                                      {point.watchout}
                                    </p>

                                    {point.quote ? (
                                      <p className="mt-2 font-serif text-[12.5px] text-[#5c534c] italic leading-relaxed">
                                        Kutipan:{" "}
                                        <span className="text-[#181412]">
                                          “{point.quote}”
                                        </span>
                                      </p>
                                    ) : null}
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}

                        {block.end &&
                        block.end.points.length === 0 &&
                        block.end.findings.length > 0 ? (
                          <ul className="mt-1 flex list-disc flex-col gap-1.5 border-[#181412]/15 border-t border-dashed py-3 pl-5 font-serif text-[14px] text-[#181412] leading-[1.7]">
                            {block.end.findings.map((finding, idx) => (
                              <li
                                key={finding}
                                style={{
                                  animationDelay: `${Math.min(idx, 8) * 90}ms`,
                                }}
                                className="motion-safe:animate-[finding-in_360ms_ease-out_both]"
                              >
                                {finding}
                              </li>
                            ))}
                          </ul>
                        ) : null}

                        {failed ? (
                          <p className="mt-2.5 flex items-center gap-2 rounded-[12px] bg-[#fee2e2] px-3 py-2 font-bold text-[12.5px] text-[#b42318]">
                            <CircleAlert
                              aria-hidden
                              className="size-4 shrink-0"
                            />
                            Agen gagal; hasil ini tidak dipakai sebagai bukti.
                          </p>
                        ) : null}

                        {/* Lightweight Inline Collapsible Inspection Strips (Thoughts & Tools) */}
                        {block.thoughts.length > 0 || block.tools.length > 0 ? (
                          <div className="mt-3 border-[#181412]/15 border-t border-dashed pt-2">
                            {block.thoughts.length > 0 ? (
                              <details className="group/thought border-[#181412]/12 border-b border-dashed py-1.5 last:border-b-0">
                                <summary className="flex cursor-pointer select-none items-center gap-2 rounded-[10px] px-2 py-1 font-bold text-[11px] text-[#4a433e] transition-colors hover:bg-[#fcf6e8] hover:text-[#181412]">
                                  <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-[#dbeafe] text-[#1f64eb]">
                                    <Brain
                                      aria-hidden
                                      className="size-3 stroke-[2.4]"
                                    />
                                  </span>
                                  <span>Pemikiran agen</span>
                                  <span className="font-mono font-bold text-[#5c534c] text-[10px]">
                                    · {block.thoughts.length}
                                  </span>
                                  <ChevronRight
                                    aria-hidden
                                    className="ml-auto size-3.5 text-[#5c534c] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-open/thought:rotate-90"
                                  />
                                </summary>
                                <div className="comic-drawer-body mt-2 flex flex-col gap-1.5 pl-7 pb-1">
                                  {block.thoughts.map((thought, idx) => (
                                    <p
                                      key={`${thought.seq}-${idx}`}
                                      className="font-serif text-[13.5px] text-[#4a433e] leading-[1.7] italic"
                                    >
                                      {thought.text}
                                    </p>
                                  ))}
                                </div>
                              </details>
                            ) : null}

                            <ToolProcess
                              calls={block.tools}
                              results={block.results}
                              live={running}
                            />
                          </div>
                        ) : null}

                        {block.start.skills.length > 0 ? (
                          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-[#181412]/10 border-t pt-2.5 text-[10.5px] font-mono font-bold text-[#5c534c]">
                            {block.start.skills.map((skill) => (
                              <span key={skill}>skill:{skill}</span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : null}

            {plan ? (
              <details className="group/plan border-[#181412]/15 border-t border-dashed pt-2">
                <summary className="flex cursor-pointer select-none items-center justify-between gap-2 rounded-[10px] px-2.5 py-1.5 font-bold text-[11.5px] text-[#4a433e] transition-colors hover:bg-[#fcf6e8] hover:text-[#181412]">
                  <span>Alasan rencana</span>
                  <ChevronRight
                    aria-hidden
                    className="size-3.5 text-[#5c534c] transition-transform duration-200 group-open/plan:rotate-90"
                  />
                </summary>
                <p className="comic-drawer-body px-2.5 pt-2 pb-1 font-serif text-[14px] text-[#3d3530] leading-[1.7]">
                  {plan.rationale}
                </p>
              </details>
            ) : null}
          </section>
        ) : null}
      </div>
    </details>
  );
}
