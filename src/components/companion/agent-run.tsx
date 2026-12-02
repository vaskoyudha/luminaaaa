"use client";

import {
  Check,
  ChevronRight,
  Circle,
  EyeOff,
  Loader2,
  MinusCircle,
  PenLine,
  Workflow,
  XCircle,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import * as React from "react";
import {
  AGENT_COMIC_THEME,
  AGENT_REGISTRY,
  AGENT_SEQUENCE,
  type AgentProfile,
  type DetectorAgent,
  LUMINA_STEPS,
} from "@/components/companion/agents";
import { LinkVerify } from "@/components/companion/link-verify";
import { ValidationNote } from "@/components/companion/validation-note";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import type {
  AgentStage,
  AgentTrace,
  StageStatus,
} from "@/lib/contracts/agent-run";
import type { ScoreResult, Signal } from "@/lib/contracts/score";
import { cn } from "@/lib/utils";

const MS = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/**
 * A duration the row can print without wrapping. Detector stages finish in
 * milliseconds; the language stage can take seconds, and `10.923,0 ms` is both
 * harder to read and wider than the ms column.
 */
const durationText = (ms: number) =>
  ms >= 1000 ? `${MS.format(ms / 1000)} s` : `${MS.format(ms)} ms`;

const STATUS_WORD: Record<StageStatus, string> = {
  menunggu: "Menunggu",
  berjalan: "Berjalan",
  selesai: "Selesai",
  temuan: "Temuan",
  dilewati: "Dilewati",
  gagal: "Gagal",
};

// One shared variant so the motion tree never changes shape between renders.
const agentVariants = {
  hidden: { opacity: 0, y: 6 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 380, damping: 28 },
  },
} as const;

function isDetector(id: AgentStage["id"]): id is DetectorAgent {
  // Registry-driven, so a future non-detector stage cannot be indexed as one.
  return Object.hasOwn(AGENT_REGISTRY, id);
}

/**
 * Only these stages look for patterns in the message. `evidence` assembles
 * quotes and `voice` writes language, so neither may print "0 temuan" as if
 * it had run a detector and found nothing.
 */
const SIGNAL_AGENTS: ReadonlySet<AgentStage["id"]> = new Set([
  "message",
  "link",
  "identity",
  "conversation",
  "job",
  "marketplace",
  "qris",
  "email",
  "injection",
]);

function statusText(stage: AgentStage): string {
  if (!SIGNAL_AGENTS.has(stage.id)) return STATUS_WORD[stage.status];
  if (stage.status === "temuan") return `${stage.findings} temuan`;
  if (stage.status === "selesai" && stage.findings === 0) {
    return stage.id === "identity" ? "Tidak melapor" : "Selesai · 0 temuan";
  }
  return STATUS_WORD[stage.status];
}

type GlyphKind =
  | "spin"
  | "check"
  | "finding"
  | "failure"
  | "skip"
  | "quiet"
  | "pending";

function glyphKind(stage: AgentStage): GlyphKind {
  if (stage.status === "berjalan") return "spin";
  if (stage.status === "temuan") return "finding";
  if (stage.status === "selesai") {
    // Identity may decline to report. That is not a success.
    return stage.id === "identity" && stage.findings === 0 ? "quiet" : "check";
  }
  if (stage.status === "gagal") return "failure";
  if (stage.status === "dilewati") return "skip";
  return "pending";
}

function Glyph({
  stage,
  reduced = false,
}: {
  stage: AgentStage;
  reduced?: boolean;
}) {
  const kind = glyphKind(stage);
  const glyph = (() => {
    switch (kind) {
      case "spin":
        return reduced ? (
          <Circle
            aria-hidden
            strokeWidth={2.4}
            className="size-3.5 fill-current"
          />
        ) : (
          <Loader2
            aria-hidden
            className="size-3.5 animate-spin motion-reduce:animate-none"
          />
        );
      case "check":
        return <Check aria-hidden strokeWidth={2.8} className="size-3.5" />;
      case "finding":
        // A filled dot, not a tick: this stage found something.
        return (
          <Circle
            aria-hidden
            strokeWidth={2.4}
            className="size-3.5 fill-current text-[#ef4423]"
          />
        );
      case "failure":
        return (
          <XCircle
            aria-hidden
            strokeWidth={2.2}
            className="size-3.5 text-white"
          />
        );
      case "skip":
        return (
          <MinusCircle
            aria-hidden
            strokeWidth={2.2}
            className="size-3.5 text-[#5c534c]"
          />
        );
      case "quiet":
        return (
          <EyeOff
            aria-hidden
            strokeWidth={2.2}
            className="size-3.5 text-[#5c534c]"
          />
        );
      default:
        return (
          <Circle
            aria-hidden
            strokeWidth={2.2}
            className="size-3.5 text-[#5c534c]"
          />
        );
    }
  })();

  return (
    <span data-glyph={kind} className="flex">
      <span
        key={kind}
        className="flex motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-90 motion-safe:duration-150"
      >
        {glyph}
      </span>
    </span>
  );
}

function signalsFor(
  result: ScoreResult | undefined,
  id: DetectorAgent,
): Signal[] {
  return (result?.signals ?? []).filter(
    (signal) => signal.weight > 0 && signal.agent === id,
  );
}

/** One agent's face in the crew grid: framed comic portrait tile or icon. */
function CrewFace({ profile }: { profile: AgentProfile }) {
  return (
    <span
      aria-hidden
      className="comic-portrait-tile flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-white text-[#181412]"
    >
      {profile.portrait ? (
        <Image
          src={profile.portrait}
          alt=""
          width={32}
          height={32}
          className="size-full object-cover"
        />
      ) : (
        <profile.icon className="size-4 stroke-[2.2]" />
      )}
    </span>
  );
}

function Chip({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone?: "danger" | "warn" | "ok";
}) {
  return (
    <span
      className={cn(
        "rounded-[7px] border-[1.5px] border-[#181412] px-2 py-0.5 font-mono font-extrabold text-[10px] leading-none shadow-[1.5px_1.5px_0_#181412]",
        tone === "danger"
          ? "bg-[#ef4423] text-white"
          : tone === "warn"
            ? "bg-[#ffd426] text-[#181412]"
            : tone === "ok"
              ? "bg-[#dcfce7] text-[#15803d]"
              : "bg-[#fcf6e8] text-[#181412]",
      )}
    >
      {children}
    </span>
  );
}

function crewBadgeTone(status: StageStatus): string {
  switch (status) {
    case "gagal":
      return "bg-[#ef4423] text-white";
    case "temuan":
      return "bg-[#ffd426] text-[#181412]";
    case "berjalan":
      return "bg-[#f05a1a] text-white";
    case "selesai":
      return "bg-[#dcfce7] text-[#15803d]";
    default:
      return "bg-[#fcf6e8] text-[#5c534c]";
  }
}

function statusPillTone(status: StageStatus): string {
  switch (status) {
    case "gagal":
      return "bg-[#ef4423] text-white";
    case "temuan":
      return "bg-[#ffd426] text-[#181412]";
    case "berjalan":
      return "bg-[#f05a1a] text-white";
    case "selesai":
      return "bg-[#dcfce7] text-[#15803d]";
    default:
      return "bg-[#fcf6e8] text-[#4a433e]";
  }
}

function AgentBubble({
  stage,
  result,
  live = false,
  reduced = false,
}: {
  stage: AgentStage;
  result?: ScoreResult;
  live?: boolean;
  reduced?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const profile = isDetector(stage.id) ? AGENT_REGISTRY[stage.id] : null;
  const theme = profile ? AGENT_COMIC_THEME[profile.id] : null;
  const signals = profile ? signalsFor(result, profile.id) : [];
  const explain = stage.status === "dilewati" || stage.status === "gagal";
  const note = stage.note ?? (explain ? "Tidak ada alasan tercatat." : null);
  const showFlavor = live || open;
  const running = stage.status === "berjalan";

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <div
        data-testid={`agent-${stage.id}`}
        data-status={stage.status}
        aria-busy={running || undefined}
        className={cn(
          "group/agent-card comic-agent-card-sm comic-agent-card-sm-lift relative min-w-0 overflow-hidden rounded-[16px] bg-white",
          stage.status === "gagal" && "bg-[#fff5f3]",
        )}
      >
        {/* Crisp top accent band keyed to the agent's comic swatch or hazard tape */}
        <div
          aria-hidden
          className={cn(
            "w-full",
            stage.status === "gagal" || stage.status === "temuan"
              ? "comic-hazard-strip !h-1.5"
              : cn(
                  "h-1.5 border-[#181412] border-b",
                  theme?.swatch ?? "bg-[#f05a1a]",
                ),
          )}
        />

        {running ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] overflow-hidden bg-[#181412]/10"
          >
            <span className="block h-full w-1/3 bg-gradient-to-r from-transparent via-[#f05a1a] to-transparent motion-safe:animate-[live-sheen_1.4s_linear_infinite]" />
          </span>
        ) : null}

        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="flex min-h-[48px] w-full min-w-0 items-center gap-2.5 px-3 py-2 text-left transition-colors hover:bg-[#fcf6e8]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f05a1a] focus-visible:ring-inset"
          >
            <span
              aria-hidden
              className="comic-portrait-tile flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-white text-[#181412]"
            >
              {profile?.portrait ? (
                <Image
                  src={profile.portrait}
                  alt=""
                  width={32}
                  height={32}
                  className="size-full object-cover"
                />
              ) : profile ? (
                <profile.icon className="size-4 stroke-[2.2]" />
              ) : (
                <PenLine className="size-4 stroke-[2.2] text-[#f05a1a]" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex min-w-0 items-baseline gap-1.5">
                <span className="truncate font-extrabold text-[12.5px] text-[#181412]">
                  {profile?.displayName ?? stage.label}
                </span>
                {profile ? (
                  <span className="sr-only sm:not-sr-only sm:shrink-0 sm:font-mono sm:font-semibold sm:text-[10px] sm:text-[#5c534c]">
                    {stage.label}
                  </span>
                ) : null}
              </span>
              {showFlavor ? (
                <span className="line-clamp-1 font-medium text-[11px] text-[#5c534c] leading-snug">
                  {profile?.flavor ?? stage.task}
                </span>
              ) : null}
              {note && !open ? (
                <span className="line-clamp-2 font-medium text-[11px] text-[#5c534c] leading-snug">
                  {note}
                </span>
              ) : null}
            </span>
            <span
              className={cn(
                "flex shrink-0 items-center gap-1 rounded-[8px] border-[1.5px] border-[#181412] px-2 py-0.5 font-extrabold text-[10.5px] leading-tight",
                statusPillTone(stage.status),
              )}
            >
              <Glyph stage={stage} reduced={reduced} />
              <span>{statusText(stage)}</span>
            </span>
            <span className="tabular w-12 shrink-0 whitespace-nowrap text-right font-mono font-bold text-[10px] text-[#4a433e]">
              {running ? "…" : durationText(stage.ms)}
            </span>
            <ChevronRight
              aria-hidden
              className={cn(
                "size-4 shrink-0 text-[#181412] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                open && "rotate-90",
              )}
            />
          </button>
        </CollapsibleTrigger>

        {/*
          Radix unmounts closed content, so task, mechanisms, caveat, and
          evidence never sit in the accessibility tree while the row is
          collapsed. The trigger keeps the honest note for skipped/failed
          stages visible without expanding.
        */}
        <CollapsibleContent className="overflow-hidden">
          <div className="comic-drawer-body flex flex-col gap-2.5 border-[#181412] border-t-2 bg-[#fcf6e8] px-3.5 py-3">
            <p className="font-semibold text-[11.5px] text-[#181412]">
              {stage.task}
            </p>
            {note ? (
              <p className="font-medium text-[11px] text-[#4a433e] [overflow-wrap:anywhere]">
                {note}
              </p>
            ) : null}
            {profile ? (
              <div className="flex flex-col gap-1.5">
                <p className="font-mono font-extrabold text-[9.5px] text-[#5c534c] uppercase tracking-[0.12em]">
                  Ciri yang dicek
                </p>
                <ul className="flex flex-wrap gap-1.5">
                  {profile.mechanism.map((chip) => (
                    <li
                      key={chip}
                      className="rounded-[7px] border-[1.5px] border-[#181412] bg-white px-2 py-0.5 font-bold text-[10px] text-[#181412]"
                    >
                      {chip}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {profile?.caveat ? (
              <p className="rounded-[8px] border border-[#181412]/30 bg-[#fff8dc] px-2.5 py-1.5 font-semibold text-[11px] text-[#4a433e]">
                {profile.caveat}
              </p>
            ) : null}
            {signals.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {signals.map((signal) => (
                  <li
                    key={signal.label}
                    className="rounded-[10px] border-[1.5px] border-[#181412] bg-white p-2 text-[11.5px] text-[#181412] shadow-[2px_2px_0_#181412]"
                  >
                    <span className="font-extrabold">{signal.label}</span>
                    {signal.evidence ? (
                      <span className="mt-1 block rounded-[6px] border border-[#181412]/20 bg-[#fcf6e8] px-2 py-1 text-[#4a433e] [overflow-wrap:anywhere]">
                        “{signal.evidence}”
                      </span>
                    ) : null}
                    {stage.id === "link" && signal.evidence ? (
                      <LinkVerify url={signal.evidence} />
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}
            {SIGNAL_AGENTS.has(stage.id) &&
            stage.status === "selesai" &&
            stage.findings === 0 &&
            !stage.note ? (
              <p className="font-medium text-[11px] text-[#5c534c]">
                Agen ini selesai dan tidak menemukan pola yang dikenali.
              </p>
            ) : null}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}

function runState(stages: readonly AgentStage[]): StageStatus {
  if (stages.some((stage) => stage.status === "gagal")) return "gagal";
  // A stage that is still running is never reported as finished, even when the
  // caller's `live` flag has already moved on (a stale trace must not lie).
  if (stages.some((stage) => stage.status === "berjalan")) return "berjalan";
  if (stages.some((stage) => stage.status === "temuan")) return "temuan";
  return "selesai";
}

/**
 * The one sentence a screen reader hears when a run settles.
 *
 * Exported so the chat shell can keep announcing while the Agents view has
 * replaced the transcript and unmounted this component.
 */
export function runAnnouncement(trace: AgentTrace): string {
  const byId = new Map(trace.stages.map((stage) => [stage.id, stage]));
  const voice = byId.get("voice");
  const specialists = AGENT_SEQUENCE.map((id) => byId.get(id)).filter(
    (stage): stage is AgentStage => Boolean(stage),
  );
  const findings = specialists.reduce((sum, stage) => sum + stage.findings, 0);
  const completed = specialists.filter(
    (stage) => stage.status === "selesai" || stage.status === "temuan",
  ).length;
  const skipped = specialists.filter(
    (stage) => stage.status === "dilewati",
  ).length;
  const failed = specialists.filter((stage) => stage.status === "gagal").length;
  const language =
    voice?.status === "dilewati"
      ? " Jawaban disusun dari templat."
      : voice?.status === "gagal"
        ? " Penyusun bahasa gagal."
        : "";
  const search = byId.get("job-search");
  const searched = search?.note ? ` ${search.note}.` : "";

  if (runState(trace.stages) === "gagal") {
    return `Sebagian pemeriksaan gagal: ${failed} agen gagal, ${completed} selesai, ${skipped} dilewati, ${findings} temuan.${language}${searched}`;
  }
  return `${completed} agen selesai, ${skipped} dilewati, ${findings} temuan.${language}${searched}`;
}

export function AgentRun({
  trace,
  result,
  live = false,
  announce = true,
}: {
  trace: AgentTrace;
  result?: ScoreResult;
  live?: boolean;
  /** The chat shell owns the live region; standalone use keeps its own. */
  announce?: boolean;
}) {
  const byId = new Map(trace.stages.map((stage) => [stage.id, stage]));
  const scoring = byId.get("scoring");
  const voice = byId.get("voice");
  const jobSearch = byId.get("job-search");
  const specialists = AGENT_SEQUENCE.map((id) => byId.get(id)).filter(
    (stage): stage is AgentStage => Boolean(stage),
  );
  const findings = specialists.reduce((sum, stage) => sum + stage.findings, 0);
  const engineMs = Math.max(
    0,
    trace.totalMs - (voice?.ms ?? 0) - (jobSearch?.ms ?? 0),
  );
  const voiceLive = live && voice?.status === "berjalan";
  const state = runState(trace.stages);
  const idle = specialists.length === 0;
  const reduce = useReducedMotion();
  const animated = live && !reduce;
  const clean = specialists.filter(
    (stage) => stage.status === "selesai",
  ).length;
  const withFindings = specialists.filter(
    (stage) => stage.status === "temuan",
  ).length;
  // Statuses never overlap: clean + withFindings + skipped + failed = agents.
  const completed = clean + withFindings;
  const skipped = specialists.filter(
    (stage) => stage.status === "dilewati",
  ).length;
  const failed = specialists.filter((stage) => stage.status === "gagal").length;
  const [announcement, setAnnouncement] = React.useState("");
  const wasLive = React.useRef(live);

  React.useEffect(() => {
    if (!announce) return;
    if (live) {
      wasLive.current = true;
      return;
    }
    if (wasLive.current) setAnnouncement(runAnnouncement(trace));
  }, [announce, live, trace]);

  return (
    <section
      className="comic-scope flex w-full flex-col gap-3"
      data-live={voiceLive ? "true" : undefined}
      data-run-state={state}
    >
      <motion.div
        data-testid="agent-summary"
        className="comic-agent-card overflow-hidden rounded-[20px] bg-[#fffdf9]"
        initial={animated ? { opacity: 0, y: 6 } : false}
        animate={animated ? { opacity: 1, y: 0 } : false}
        transition={{ duration: 0.18, ease: "easeOut" }}
      >
        <div
          aria-hidden
          className={cn(
            "w-full",
            state === "gagal" || withFindings > 0
              ? "comic-hazard-strip !h-2.5"
              : "comic-checker-strip !h-2",
          )}
        />

        <div className="comic-blueprint-panel comic-inset-header relative overflow-hidden px-4 py-3 text-white">
          {state === "berjalan" ? (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent comic-agent-scan"
            />
          ) : null}

          <div className="relative flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <span className="flex items-center gap-2.5">
              <span className="comic-num-tile flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-[#ffd426] text-[#181412]">
                <Workflow aria-hidden strokeWidth={2.4} className="size-4.5" />
              </span>
              <span className="comic-3d-header-white font-black text-[16px] leading-snug">
                Orkestrator
              </span>
            </span>
            <span className="comic-sticker rounded-[8px] bg-[#181412] px-2 py-0.5 font-mono font-extrabold text-[#ffd426] text-[10.5px]">
              {AGENT_SEQUENCE.length} agen{idle ? " siap" : ""}
            </span>
            {idle ? (
              <span className="font-bold text-[11.5px] text-white/90">
                Belum ada pemeriksaan
              </span>
            ) : state === "berjalan" ? (
              <span className="rounded-[8px] border border-[#181412] bg-[#ffd426] px-2 py-0.5 font-extrabold text-[11px] text-[#181412]">
                {completed} agen selesai ·{" "}
                {voiceLive ? "menyusun jawaban…" : "berjalan…"}
              </span>
            ) : null}
          </div>
        </div>

        <div className="bg-[#fffdf9] px-4 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {failed > 0 ? <Chip tone="danger">{failed} gagal</Chip> : null}
            <Chip tone="ok">{clean} selesai</Chip>
            {withFindings > 0 ? (
              <Chip tone="warn">{withFindings} dengan temuan</Chip>
            ) : null}
            <Chip>{skipped} dilewati</Chip>
            <Chip>{findings} temuan</Chip>
            <Chip>{durationText(engineMs)}</Chip>
            {voice?.status === "dilewati" ? (
              <Chip>jawaban dari templat</Chip>
            ) : voice?.status === "gagal" ? (
              <Chip tone="danger">penyusun bahasa gagal</Chip>
            ) : null}
          </div>

          <ol className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[10.5px] font-bold text-[#4a433e]">
            {LUMINA_STEPS.map((step, index) => (
              <li key={step} className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-[6px] border-[1.5px] border-[#181412] font-mono font-black text-[9.5px]",
                    index < 2 || scoring
                      ? "bg-[#ffd426] text-[#181412]"
                      : "bg-[#fcf6e8] text-[#5c534c]",
                  )}
                >
                  {index + 1}
                </span>
                <span className="text-[#181412]">{step}</span>
                {index === 2 && scoring ? (
                  <span className="tabular font-mono font-bold text-[10px] text-[#5c534c]">
                    {durationText(scoring.ms)}
                  </span>
                ) : null}
                {index < 2 ? (
                  <span aria-hidden className="font-black text-[#181412]/50">
                    →
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </motion.div>

      <ul
        aria-label="Agen yang bertugas"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {AGENT_SEQUENCE.map((id) => {
          const profile = AGENT_REGISTRY[id];
          const theme = AGENT_COMIC_THEME[id];
          const stage = byId.get(id);
          const status = stage?.status ?? "menunggu";
          return (
            <li
              key={id}
              data-testid={`agent-card-${id}`}
              data-status={status}
              className={cn(
                "group/agent-card comic-agent-card-sm comic-agent-card-sm-lift relative flex min-w-0 flex-col overflow-hidden rounded-[14px] bg-white",
                status === "gagal" && "bg-[#fff5f3]",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "h-1.5 w-full border-[#181412] border-b",
                  status === "gagal" ? "bg-[#ef4423]" : theme.swatch,
                )}
              />
              <div className="flex min-w-0 items-center gap-2 px-2.5 py-2">
                <CrewFace profile={profile} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-1">
                    <span className="truncate font-extrabold text-[11.5px] text-[#181412]">
                      {profile.displayName}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 rounded-[5px] border border-[#181412] px-1.5 py-0.5 font-extrabold text-[9px] leading-none",
                        crewBadgeTone(status),
                      )}
                    >
                      {STATUS_WORD[status]}
                    </span>
                  </span>
                  <span className="mt-1 flex items-center justify-between gap-1">
                    <span className="truncate font-mono font-bold text-[8.5px] text-[#5c534c] uppercase tracking-[0.08em]">
                      {profile.label}
                    </span>
                    {stage && stage.status !== "berjalan" ? (
                      <span className="tabular shrink-0 font-mono font-bold text-[9px] text-[#4a433e]">
                        {durationText(stage.ms)}
                      </span>
                    ) : null}
                  </span>
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      <motion.ol
        className="flex flex-col gap-2"
        data-motion-list={animated ? "true" : "false"}
        initial={animated ? "hidden" : false}
        animate={animated ? "show" : false}
        variants={{
          show: { transition: { staggerChildren: 0.04, delayChildren: 0.08 } },
        }}
      >
        {specialists.map((stage) => (
          <motion.li
            key={stage.id}
            variants={agentVariants}
            className="min-w-0"
          >
            <AgentBubble
              stage={stage}
              result={result}
              live={live && stage.status === "berjalan"}
              reduced={reduce ?? false}
            />
          </motion.li>
        ))}
        {voice ? (
          <motion.li
            key={voice.id}
            variants={agentVariants}
            className="min-w-0"
          >
            <AgentBubble
              stage={voice}
              result={result}
              live={live}
              reduced={reduce ?? false}
            />
          </motion.li>
        ) : null}
      </motion.ol>

      <ValidationNote trace={trace} />
      {trace.stages
        .filter((s) => s.id === "verify" || s.id === "verify-plan")
        .map((s) => (
          <p key={s.id} className="font-semibold text-[#4a433e] text-sm">
            {s.label}: {s.note}
          </p>
        ))}
      {announce ? (
        <output className="sr-only" aria-live="polite">
          {announcement}
        </output>
      ) : null}
    </section>
  );
}
