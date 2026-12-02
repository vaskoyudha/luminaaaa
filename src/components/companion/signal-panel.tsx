"use client";

import {
  Activity,
  ChevronRight,
  CircleCheck,
  CircleDashed,
  CircleSlash,
  CircleX,
  Link2,
  Lock,
  Minus,
  Paperclip,
  PenLine,
  Plus,
  ScanSearch,
  Sparkles,
  TriangleAlert,
  Workflow,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import {
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  AgentInfoHint,
  AgentProfileDetails,
} from "@/components/companion/agent-info-popover";
import {
  AGENT_COMIC_THEME,
  AGENT_REGISTRY,
  type DetectorAgent,
} from "@/components/companion/agents";
import { buildPanelLedger } from "@/components/companion/panel-ledger";
import {
  CoverageGroup,
  CoverageStrip,
  FindingsSection,
  PanelIcon,
  PanelSectionHeading,
  SpawnedSection,
  TraceDisclosure,
} from "@/components/companion/panel-ledger-view";
import {
  buildPanelWires,
  type PanelWire,
  WIRE_METRICS,
  type WireHead,
  type WireTone,
} from "@/components/companion/panel-wires";
import { buildSpawnLedger } from "@/components/companion/spawn-ledger";
import { StatusPulse } from "@/components/companion/status-pulse";
import { ValidationNote } from "@/components/companion/validation-note";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyTitle } from "@/components/ui/empty";
import { type AgentTrace, STAGE_LABEL } from "@/lib/contracts/agent-run";
import type { EvidenceBundle } from "@/lib/contracts/evidence";
import type { OrchestratorEvent } from "@/lib/contracts/orchestrator";
import {
  type AgentId,
  RISK_LABEL,
  type Risk,
  type ScoreResult,
} from "@/lib/contracts/score";
import { shouldShowSecondOpinion } from "@/lib/contracts/semantic";
import type { LinkVerdict } from "@/lib/link-verify/urlvet";
import { MODUS_BY_ID } from "@/lib/modus";
import { cn } from "@/lib/utils";

/**
 * Right-hand evidence panel (§3) — drawn as the agent graph from the Cortex
 * reference: one verdict node, one branch node per detector, one synthesis node, joined by
 * an orthogonal fan rail and return rail over a dotted canvas.
 *
 * The graph is the structure the reference asked for, but every wire is backed
 * by data we actually have: a branch turns green only when its detector ran, a
 * skipped branch keeps its reason (`dilewati — …`) instead of a green tick, and
 * the finding count in the synthesis node is the engine's, never a static
 * label. The only interactive chrome is real: the canvas zoom and the community
 * link. There is no simulated pipeline to drift out of date.
 *
 * Honesty rule (§5 · A): a stage that did not run says so, and never wears a
 * green tick. Every state below is read from `AgentTrace` or from the signals
 * themselves — there is no static "agent is live" table.
 */

const RISK_TEXT: Record<Risk, string> = {
  bersih: "text-brand",
  rendah: "text-brand",
  mencurigakan: "text-warn",
  tinggi: "text-danger",
};

const NODE_DOT: Record<string, string> = {
  ran: "bg-[#059669]",
  live: "bg-[#f05a1a]",
  skipped: "bg-[#9e948c]",
  failed: "bg-[#e11d48]",
  pending: "bg-[#c8beb6]",
};

const NODE_LABEL: Record<string, string> = {
  ran: "Selesai",
  live: "Berjalan",
  skipped: "Dilewati",
  failed: "Gagal",
  pending: "Tanpa catatan",
};

/** Port fills follow the branch's measured status, not the wire's own guess. */
const PORT_IN: Record<NodeStatus, string> = {
  pending: "border-[#181412]",
  ran: "border-[#059669]",
  live: "border-[#f05a1a]",
  skipped: "border-[#9e948c]",
  failed: "border-[#e11d48]",
};

const PORT_OUT: Record<NodeStatus, string> = {
  pending: "bg-[#181412]",
  ran: "bg-[#059669]",
  live: "bg-[#f05a1a]",
  skipped: "bg-[#9e948c]",
  failed: "bg-[#e11d48]",
};

/**
 * The uppercase kind printed under each branch title, mirroring the
 * reference's `Q5 · MATCHING`. Each word is the stage's own subject, so the
 * line tells a reader what the branch does and nothing it does not.
 */
const BRANCH_KIND: Record<AgentId, string> = {
  email: "Email",
  injection: "Instruksi",
  message: "Urgensi",
  link: "Tautan",
  identity: "Identitas",
  conversation: "Eskalasi",
  job: "Lowongan",
  marketplace: "Jual-beli",
  qris: "QRIS",
  evidence: "Bukti",
  scoring: "Sintesis",
};

/**
 * Canvas node numbering, taken from the reference: the message node is Q4 and
 * the branches fan out Q5…Qn into a single synthesis node after them.
 */
const ROOT_CODE = "Q4";
const branchCode = (index: number) => `Q${5 + index}`;
const synthesisCode = (count: number) => `Q${5 + count}`;
const voiceCode = (count: number) => `Q${6 + count}`;

type NodeStatus = "ran" | "live" | "skipped" | "failed" | "pending";

const RISK_BAR: Record<Risk, string> = {
  bersih: "bg-brand",
  rendah: "bg-brand",
  mencurigakan: "bg-warn",
  tinggi: "bg-danger",
};

/** The agent's own portrait, falling back to its registry icon. */
function AgentMark({ agent }: { agent: DetectorAgent }) {
  const profile = AGENT_REGISTRY[agent];
  if (profile.portrait) {
    return (
      <Image
        alt=""
        className="size-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/node:scale-105"
        height={64}
        referrerPolicy="no-referrer"
        src={profile.portrait}
        width={64}
      />
    );
  }
  const Icon = profile.icon;
  return (
    <Icon
      aria-hidden
      className="size-[18px] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/node:scale-110"
      style={{ color: `var(${profile.identity})` }}
    />
  );
}

/** Entry pill + stem + port, cloned from the reference canvas. */
function EntryPort({ label }: { label: string }) {
  return (
    <div className="mb-1 flex flex-col items-center">
      <div className="inline-flex items-center gap-1.5 rounded-[9px] border-2 border-[#181412] bg-[#ffd426] px-2.5 py-1 font-mono text-[9.5px] font-black text-[#181412] uppercase tracking-[0.08em] shadow-[2px_2px_0_#181412]">
        <span aria-hidden className="size-1.5 rounded-full bg-[#181412]" />
        {label}
      </div>
      <div className="h-3.5 w-[2px] bg-[#181412]" />
      <div
        className="-mb-1.5 z-10 size-3 rounded-full border-2 border-[#181412] bg-[#ffd426]"
        data-node="entry"
        data-port="out"
      />
    </div>
  );
}

type PortPoint = {
  x: number;
  y: number;
  status?: string;
};

function sameWires(a: PanelWire[], b: PanelWire[]): boolean {
  return (
    a.length === b.length &&
    a.every((wire, index) => {
      const other = b[index];
      return (
        other != null &&
        wire.key === other.key &&
        wire.d === other.d &&
        wire.tone === other.tone &&
        wire.head?.x === other.head?.x &&
        wire.head?.y === other.head?.y &&
        wire.head?.dir === other.head?.dir
      );
    })
  );
}

/**
 * Every wire is measured from the ports the nodes actually render. The overlay
 * takes the canvas's own layout size as its viewBox, so the zoom transform moves
 * cards and wires together; `non-scaling-stroke` keeps the stroke honest while
 * the canvas scales.
 */
function useGraphWires(canvasRef: RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [wires, setWires] = useState<PanelWire[]>([]);

  const measure = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;
    if (width <= 0 || height <= 0) return;

    /*
     * Rects, not `offsetLeft`: every port carries its own `-translate-x-1/2`
     * (a 5px shift offsets cannot see), and the canvas itself is scaled by the
     * zoom control. Dividing by the measured scale converts screen pixels back
     * into the canvas's layout space, which is the SVG's viewBox.
     */
    const canvasRect = canvas.getBoundingClientRect();
    if (canvasRect.width <= 0 || canvasRect.height <= 0) return;
    const scaleX = canvasRect.width / width;
    const scaleY = canvasRect.height / height;

    const ports = new Map<string, PortPoint>();
    for (const element of canvas.querySelectorAll<HTMLElement>("[data-port]")) {
      const node = element.dataset.node;
      const port = element.dataset.port;
      if (!node || !port) continue;

      const rect = element.getBoundingClientRect();
      const x = (rect.left + rect.width / 2 - canvasRect.left) / scaleX;
      const y = (rect.top + rect.height / 2 - canvasRect.top) / scaleY;

      ports.set(`${node}:${port}`, {
        x,
        y,
        status: element.dataset.status,
      });
    }

    const agents = [...ports.keys()]
      .map((key) => key.split(":")[0])
      .filter(
        (node, index, all) =>
          node.startsWith("agent-") && all.indexOf(node) === index,
      );

    const next = buildPanelWires({
      width,
      rootOut: ports.get("root:out"),
      synthesisIn: ports.get("synthesis:in"),
      synthesisOut: ports.get("synthesis:out"),
      voiceIn: ports.get("voice:in"),
      agents: agents.map((id) => ({
        id,
        in: ports.get(`${id}:in`),
        out: ports.get(`${id}:out`),
      })),
    });

    setSize((prev) =>
      prev.width === width && prev.height === height ? prev : { width, height },
    );
    setWires((prev) => (sameWires(prev, next) ? prev : next));
  }, [canvasRef]);

  /*
   * A callback ref, not a dependency array on an effect: `SignalPanel` swaps
   * from the empty canvas to the result canvas when the first verdict arrives,
   * and the observer has to follow the new DOM node. React calls this only when
   * a canvas actually mounts, so there is no render loop to guard against.
   */
  const attachCanvas = useCallback(
    (node: HTMLDivElement | null) => {
      canvasRef.current = node;
      if (!node) return;

      const observer = new ResizeObserver(() => measure());
      observer.observe(node);
      for (const port of node.querySelectorAll("[data-port]")) {
        observer.observe(port);
      }
      measure();

      return () => observer.disconnect();
    },
    [canvasRef, measure],
  );

  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  /*
   * Tones are read from `data-status`, and a trace update does not necessarily
   * resize a port. Re-measure after every commit; the state setters bail when
   * the geometry and tones are unchanged, so this cannot loop.
   */
  useLayoutEffect(() => {
    measure();
  });

  return { attachCanvas, ...size, wires };
}

const WIRE_TONE: Record<
  WireTone,
  { fill: string; pulse: boolean; stroke: string; width: number }
> = {
  base: {
    fill: "fill-brand-edge",
    pulse: false,
    stroke: "stroke-brand-edge",
    width: 1.2,
  },
  ran: {
    fill: "fill-brand-strong",
    pulse: false,
    stroke: "stroke-brand-strong",
    width: 1.5,
  },
  live: {
    fill: "fill-brand-strong",
    pulse: true,
    stroke: "stroke-brand-strong",
    width: 2,
  },
  skipped: {
    fill: "fill-dot",
    pulse: false,
    stroke: "stroke-dot",
    width: 1.2,
  },
  failed: {
    fill: "fill-danger",
    pulse: false,
    stroke: "stroke-danger",
    width: 1.5,
  },
};

/** Filled triangle: tip on the port edge, base on the wire's own endpoint. */
function headPoints(head: WireHead): string {
  const length = WIRE_METRICS.head;
  const half = WIRE_METRICS.halfHead;
  if (head.dir === "right") {
    return `${head.x},${head.y} ${head.x - length},${head.y - half} ${head.x - length},${head.y + half}`;
  }
  return `${head.x},${head.y} ${head.x - half},${head.y - length} ${head.x + half},${head.y - length}`;
}

function GraphWires({
  height,
  width,
  wires,
  highlightedAgent,
}: {
  height: number;
  width: number;
  wires: PanelWire[];
  highlightedAgent?: DetectorAgent | null;
}) {
  if (width <= 0 || height <= 0) return null;

  const highlightNode = highlightedAgent ? `agent-${highlightedAgent}` : null;

  return (
    <svg
      className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
      fill="none"
      role="presentation"
      preserveAspectRatio="none"
      viewBox={`0 0 ${width} ${height}`}
    >
      {wires.map((wire) => {
        const isHighlighted =
          highlightNode != null && wire.key.endsWith(`:${highlightNode}`);
        const tone = isHighlighted ? WIRE_TONE.live : WIRE_TONE[wire.tone];
        const isRail = wire.key === "rail:fan" || wire.key === "rail:return";
        const showFlow =
          isRail ||
          isHighlighted ||
          wire.tone === "live" ||
          wire.tone === "ran";

        return (
          <g data-tone={wire.tone} data-wire={wire.key} key={wire.key}>
            <path
              className={cn(
                "transition-[stroke,stroke-width,opacity] duration-200",
                tone.stroke,
                tone.pulse && !isHighlighted && "motion-safe:animate-pulse",
              )}
              d={wire.d}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={tone.width}
              vectorEffect="non-scaling-stroke"
            />
            {showFlow ? (
              <path
                className={cn(
                  isHighlighted || wire.tone === "live"
                    ? "panel-wire-pulse--live stroke-brand-strong opacity-90"
                    : "panel-wire-pulse stroke-brand opacity-55",
                )}
                d={wire.d}
                strokeWidth={isHighlighted || wire.tone === "live" ? 2.1 : 1.5}
                vectorEffect="non-scaling-stroke"
              />
            ) : null}
            {wire.head ? (
              <polygon
                className={cn("transition-colors duration-200", tone.fill)}
                points={headPoints(wire.head)}
              />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * One branch card, in the reference's three bands: header (badge, title,
 * `Q5 · URGENSI`), the `Then → Qn` routing row that carries the output
 * port, and the status row underneath. Nothing here is decorative: the status
 * dot, its label, and the signal count all come from the trace.
 *
 * The outer `<li>` stays fixed in layout space so the SVG wire ports remain
 * pixel-locked while the inner card surface animates smoothly.
 */
function AgentNode({
  code,
  kind,
  label,
  nextCode,
  nodeId,
  status,
  note,
  count,
  index = 0,
  highlighted = false,
  onHover,
  onSelect,
}: {
  code: string;
  kind: string;
  label: string;
  nextCode: string;
  nodeId: DetectorAgent;
  status: NodeStatus;
  note?: string;
  count: number;
  index?: number;
  highlighted?: boolean;
  onHover?: (agent: DetectorAgent | null) => void;
  onSelect?: (agent: DetectorAgent) => void;
}) {
  const skipped = status === "skipped";
  const live = status === "live";
  const profile = AGENT_REGISTRY[nodeId];
  const theme = AGENT_COMIC_THEME[nodeId];
  const reducedMotion = useReducedMotion();

  return (
    <li
      className="group/node relative"
      data-live={live ? "true" : undefined}
      data-node={`agent-${nodeId}`}
      data-status={status}
      onMouseEnter={() => onHover?.(nodeId)}
      onMouseLeave={() => onHover?.(null)}
    >
      <span className="absolute top-[26px] -left-[4px] z-20 flex items-center">
        <StatusPulse
          kind="ping"
          className={cn(
            "size-3 rounded-full border-2 bg-[#fffdf9] transition-all duration-200",
            highlighted
              ? "scale-115 border-[#181412] bg-[#ffd426]"
              : PORT_IN[status],
          )}
          data-live={live ? "true" : undefined}
          data-node={`agent-${nodeId}`}
          data-port="in"
          data-status={status}
        />
      </span>

      <motion.div
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className={cn(
          "comic-agent-card-sm comic-agent-card-sm-lift relative overflow-hidden",
          live && "ring-2 ring-[#f05a1a]/35",
          highlighted && "ring-2 ring-[#ffd426]",
        )}
        data-highlighted={highlighted ? "true" : undefined}
        initial={reducedMotion ? false : { opacity: 0, scale: 0.985, y: 10 }}
        transition={{
          delay: reducedMotion ? 0 : Math.min(index, 10) * 0.04,
          duration: 0.34,
          ease: [0.22, 1, 0.36, 1],
        }}
        whileTap={reducedMotion ? undefined : { scale: 0.99 }}
      >
        <div
          aria-hidden
          className={cn(
            "h-[6px] w-full border-[#181412] border-b-2",
            live ? "comic-hazard-strip" : theme.swatch,
          )}
        />

        <button
          aria-label={`Tampilkan info ${profile.displayName} (${profile.label})`}
          className={cn(
            "relative block w-full cursor-pointer px-3.5 pt-2.5 pb-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#181412] focus-visible:ring-inset",
            theme.banner,
          )}
          onClick={() => onSelect?.(nodeId)}
          type="button"
        >
          {live ? <span aria-hidden className="comic-agent-scan" /> : null}
          <div className="relative z-10 flex items-center gap-3">
            <span className="comic-portrait-tile relative flex size-9 shrink-0 items-center justify-center overflow-hidden bg-[#fffdf9]">
              <AgentMark agent={nodeId} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p
                  className={cn(
                    "truncate font-black text-[13.5px] leading-snug tracking-[-0.015em]",
                    theme.darkText
                      ? "text-[#181412]"
                      : "text-white drop-shadow-[1px_1px_0_#181412]",
                  )}
                >
                  {profile.displayName}
                </p>
                <ChevronRight
                  aria-hidden
                  className={cn(
                    "size-3.5 shrink-0 transition-transform duration-200 group-hover/node:translate-x-0.5",
                    theme.darkText ? "text-[#181412]" : "text-white",
                  )}
                />
              </div>
              <p
                className={cn(
                  "truncate text-[10.5px] font-bold leading-snug",
                  theme.darkText ? "text-[#181412]/80" : "text-white/90",
                )}
              >
                <span>{label}</span>
                {skipped ? (
                  <span className="opacity-85">
                    {" "}
                    dilewati
                    {note ? ` — ${note}` : "."}
                  </span>
                ) : null}
              </p>
            </div>
          </div>
          <p
            className={cn(
              "tabular relative z-10 mt-2 inline-flex items-center gap-1.5 rounded-[6px] border border-[#181412] px-1.5 py-0.5 font-mono text-[9px] font-black uppercase tracking-[0.08em]",
              theme.darkText
                ? "bg-[#181412] text-[#ffd426]"
                : "bg-[#181412]/80 text-white",
            )}
          >
            <span>{code}</span>
            <span aria-hidden>·</span>
            <span>{kind}</span>
          </p>
        </button>

        <div className="relative flex items-center justify-between border-[#181412] border-t-2 bg-[#fcf6e8] px-3.5 py-1.5 text-[11px] text-[#4a433d] transition-colors duration-200 group-hover/node:bg-[#fff8dc]">
          <span className="font-extrabold uppercase tracking-[0.06em] text-[10px]">
            Then
          </span>
          <span className="tabular inline-flex items-center gap-1 font-mono text-[10.5px] font-black text-[#181412] transition-transform duration-200 group-hover/node:translate-x-0.5">
            <span aria-hidden className="text-[#f05a1a]">
              →
            </span>
            {nextCode}
          </span>
        </div>

        <div className="flex items-center justify-between border-[#181412]/20 border-t bg-[#fffdf9] px-3.5 py-2">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "size-2.5 rounded-full border border-[#181412] transition-transform duration-200 group-hover/node:scale-110",
                NODE_DOT[status],
              )}
            />
            <span className="font-bold text-[11px] text-[#181412]">
              {NODE_LABEL[status]}
            </span>
          </div>
          {count > 0 ? (
            <span className="comic-stamp-pop tabular rounded-[7px] border-2 border-[#181412] bg-[#ffd426] px-2 py-0.5 font-mono font-black text-[10px] text-[#181412] shadow-[1.5px_1.5px_0_#181412]">
              {count} sinyal
            </span>
          ) : null}
        </div>
      </motion.div>

      <StatusPulse
        kind="ping"
        className={cn(
          "absolute right-[-5px] bottom-[45px] z-20 size-3 rounded-full border-2 border-[#181412] transition-all duration-200",
          highlighted ? "scale-115 bg-[#ffd426]" : PORT_OUT[status],
        )}
        data-live={live ? "true" : undefined}
        data-node={`agent-${nodeId}`}
        data-port="out"
        data-status={status}
      />
    </li>
  );
}

/**
 * The branch column. It draws no connector of its own: every wire lives in the
 * single overlay so there is exactly one geometry to keep in sync.
 */
function BranchList({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <ol aria-label={label} className="relative space-y-3 px-3">
      {children}
    </ol>
  );
}

/**
 * The root node's rule list. Each row prints what the branch reads — the same
 * `task` string the trace records — and the node it leads to. `MEMBACA` is
 * deliberate: most detectors run on every message, so a conditional `IF` would
 * promise a gate the engine does not have. `active` marks the branches that
 * actually reported this run.
 */
function RoutingRow({
  agent,
  active,
  highlighted = false,
  target,
  index = 0,
  onHover,
  onSelect,
}: {
  agent: DetectorAgent;
  active: boolean;
  highlighted?: boolean;
  target: string;
  index?: number;
  onHover?: (agent: DetectorAgent | null) => void;
  onSelect?: (agent: DetectorAgent) => void;
}) {
  const profile = AGENT_REGISTRY[agent];
  const theme = AGENT_COMIC_THEME[agent];
  return (
    <li
      className="motion-safe:animate-[trace-enter_260ms_ease-out_both]"
      onMouseEnter={() => onHover?.(agent)}
      onMouseLeave={() => onHover?.(null)}
      style={{ animationDelay: `${Math.min(index, 10) * 26}ms` }}
    >
      <button
        aria-label={`Lihat ${profile.displayName} (${STAGE_LABEL[agent].label})`}
        className={cn(
          "group/row flex w-full cursor-pointer items-center justify-between px-3.5 py-2 text-left outline-none transition-colors duration-150 hover:bg-[#fff8dc] focus-visible:bg-[#fff8dc] focus-visible:ring-2 focus-visible:ring-[#181412] focus-visible:ring-inset",
          (active || highlighted) && "bg-[#fff8dc]",
        )}
        onClick={() => onSelect?.(agent)}
        type="button"
      >
        <div className="flex min-w-0 items-center gap-2 pr-2">
          <span
            className={cn(
              "shrink-0 rounded-[6px] border border-[#181412] px-1.5 py-0.5 font-mono font-black text-[9px] tracking-[0.04em] transition-colors duration-150",
              active || highlighted
                ? "bg-[#f05a1a] text-white shadow-[1px_1px_0_#181412]"
                : "bg-[#fcf6e8] text-[#181412] group-hover/row:bg-[#ffd426]",
            )}
          >
            MEMBACA
          </span>
          <span
            className={cn(
              "truncate text-[11.5px] transition-colors duration-150",
              active || highlighted
                ? "font-bold text-[#181412]"
                : "font-medium text-[#5c534c] group-hover/row:text-[#181412]",
            )}
          >
            {STAGE_LABEL[agent].task}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="tabular inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#5c534c] transition-transform duration-150 group-hover/row:translate-x-0.5 group-hover/row:text-[#181412]">
            <span aria-hidden className="text-[#f05a1a]">
              →
            </span>
            {target}
          </span>
          <span
            className={cn(
              "size-2.5 rounded-full border border-[#181412] transition-transform duration-150",
              theme.swatch,
              active || highlighted
                ? "scale-115"
                : "opacity-80 group-hover/row:scale-110 group-hover/row:opacity-100",
            )}
          />
        </div>
      </button>
    </li>
  );
}

function RootNode({
  title,
  code,
  kind,
  port = true,
  scanning = false,
  children,
}: {
  title: ReactNode;
  code?: string;
  kind?: string;
  port?: boolean;
  scanning?: boolean;
  children: ReactNode;
}) {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative">
      <motion.div
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="comic-agent-card relative overflow-hidden"
        initial={reducedMotion ? false : { opacity: 0, scale: 0.988, y: 8 }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          aria-hidden
          className={cn(
            "h-[7px] w-full border-[#181412] border-b-2",
            scanning ? "comic-hazard-strip" : "comic-checker-strip",
          )}
        />
        <div className="comic-halftone-orange relative px-4 pt-3 pb-3">
          {scanning ? <span aria-hidden className="comic-agent-scan" /> : null}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-[10px] border-2 border-[#181412] bg-[#ffd426] text-[#181412] shadow-[2px_2px_0_#181412]">
                <ScanSearch aria-hidden className="size-4" strokeWidth={2.4} />
              </span>
              <div className="min-w-0 text-white drop-shadow-[1px_1px_0_#181412] [&_*]:text-white">
                {title}
              </div>
            </div>
            {code && kind ? (
              <span className="tabular shrink-0 rounded-[7px] border-2 border-[#181412] bg-[#181412] px-2 py-0.5 font-mono text-[9.5px] font-black text-[#ffd426] uppercase tracking-[0.08em]">
                {code} · {kind}
              </span>
            ) : null}
          </div>
        </div>
        <div className="bg-[#fffdf9]">{children}</div>
      </motion.div>
      {port ? (
        <span
          aria-hidden
          className="absolute -bottom-[6px] left-1/2 z-10 size-3 -translate-x-1/2 rounded-full border-2 border-[#181412] bg-[#ffd426]"
          data-node="root"
          data-port="out"
        />
      ) : null}
    </div>
  );
}

/**
 * The terminal language node. It is the one stage that genuinely runs while the
 * answer is being written, so the graph has an honest state to light up during
 * a check. Its port is the top-centre dot the synthesis wire lands on.
 */
function VoiceNode({
  code,
  note,
  port = true,
  status,
}: {
  code?: string;
  note?: string;
  port?: boolean;
  status: NodeStatus;
}) {
  const live = status === "live";
  const skipped = status === "skipped";
  const reducedMotion = useReducedMotion();

  return (
    <div
      className="relative"
      data-live={live ? "true" : undefined}
      data-node="voice"
      data-status={status}
    >
      {port ? (
        <StatusPulse
          aria-hidden
          kind="ping"
          className={cn(
            "absolute -top-[6px] left-1/2 z-20 size-3 -translate-x-1/2 rounded-full border-2 bg-[#fffdf9]",
            PORT_IN[status],
          )}
          data-live={live ? "true" : undefined}
          data-node="voice"
          data-port="in"
          data-status={status}
        />
      ) : null}
      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "comic-agent-card-sm comic-agent-card-sm-lift relative overflow-hidden",
          live && "ring-2 ring-[#f05a1a]/35",
        )}
        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          aria-hidden
          className={cn(
            "h-[6px] w-full border-[#181412] border-b-2",
            live ? "comic-hazard-strip" : "bg-[#1f64eb]",
          )}
        />
        <div className="relative px-3.5 py-3">
          {live ? <span aria-hidden className="comic-agent-scan" /> : null}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <PanelIcon icon={PenLine} />
              <div className="min-w-0">
                <p className="truncate font-black text-[12.5px] text-[#181412] leading-snug">
                  Penyusun bahasa
                </p>
                <p className="tabular font-mono text-[9.5px] font-bold text-[#5c534c] uppercase tracking-[0.08em]">
                  {code ? `${code} · Bahasa` : "Bahasa"}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 rounded-[8px] border-2 border-[#181412] bg-[#fcf6e8] px-2 py-0.5">
              <span
                className={cn(
                  "size-2 rounded-full border border-[#181412]",
                  NODE_DOT[status],
                )}
              />
              <span className="font-extrabold text-[10.5px] text-[#181412]">
                {NODE_LABEL[status]}
              </span>
            </div>
          </div>
          {skipped && note ? (
            <p className="mt-2 rounded-[8px] border border-[#181412]/15 bg-[#fcf6e8] px-2.5 py-1.5 text-[11px] font-medium text-[#5c534c] leading-snug">
              dilewati — {note}
            </p>
          ) : null}
          {live ? (
            <p className="mt-2 rounded-[8px] border-2 border-[#181412] bg-[#fff8dc] px-2.5 py-1.5 text-[11px] font-bold text-[#181412] leading-snug">
              Menulis jawaban dari temuan, bukan menilai ulang.
            </p>
          ) : null}
        </div>
        {live ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] overflow-hidden bg-[#181412]/15"
          >
            <span className="block h-full w-1/3 bg-[#f05a1a] motion-safe:animate-[live-sheen_1.4s_linear_infinite]" />
          </span>
        ) : null}
      </motion.div>
    </div>
  );
}

function LinkAgentRow({
  status,
  score,
}: {
  status: "waiting" | "done";
  score?: number;
}) {
  return (
    <div className="comic-agent-card-sm overflow-hidden">
      <div
        aria-hidden
        className={cn(
          "h-[6px] w-full border-[#181412] border-b-2",
          status === "waiting" ? "comic-hazard-strip" : "bg-[#1f64eb]",
        )}
      />
      <div className="flex items-start gap-2.5 px-3.5 py-3">
        <PanelIcon className="size-8" icon={Link2} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-1.5 font-black text-[12.5px] text-[#181412]">
            Bubu
            <span className="font-bold text-[#5c534c]">· Link Agent</span>
            <span className="tabular ml-auto shrink-0 rounded-[7px] border-2 border-[#181412] bg-[#ffd426] px-2 py-0.5 font-mono font-black text-[10px] text-[#181412]">
              {status === "waiting"
                ? "menunggu izin"
                : `selesai · ${score}/100`}
            </span>
          </p>
          <p className="mt-1 font-mono text-[10px] font-bold text-[#5c534c] uppercase tracking-[0.06em]">
            Sub-agen tautan · url.vet
          </p>
        </div>
      </div>
    </div>
  );
}

export function SignalPanel({
  result,
  sequence,
  evidence,
  trace,
  orchestration,
  link,
  linkPending,
  running = false,
  waitingForAgents = false,
  titleId = "panel-bukti-title",
  className,
  action,
  onSelectEvidence,
}: {
  result: ScoreResult | null;
  sequence: readonly DetectorAgent[];
  /** What the Evidence Agent assembled, when this surface has produced one. */
  evidence?: EvidenceBundle | null;
  /** What the pipeline actually did. Omit on surfaces that do not measure. */
  trace?: AgentTrace | null;
  /** The orchestrator's own events: the only source of spawn truth. */
  orchestration?: readonly OrchestratorEvent[] | null;
  /** A completed manual link scan; shown instead of the message pipeline. */
  link?: LinkVerdict | null;
  /** A link waiting for the reader's approval; no URL has been sent yet. */
  linkPending?: { url: string } | null;
  /** True while the language stage is still streaming its answer. */
  running?: boolean;
  /** True while an orchestrated check is still waiting for its specialists. */
  waitingForAgents?: boolean;
  /** Unique per surface: the chat renders the panel in a column and a sheet. */
  titleId?: string;
  /** Lets the caller drop the card frame when the shell already draws one. */
  className?: string;
  /** Header control supplied by the host, e.g. the sheet's close button. */
  action?: ReactNode;
  /** Selects a finding's exact quote in the conversation. */
  onSelectEvidence?: (evidence: string) => void;
}) {
  const [zoom, setZoom] = useState(100);
  const [selectedAgent, setSelectedAgent] = useState<DetectorAgent | null>(
    null,
  );
  const [hoveredAgent, setHoveredAgent] = useState<DetectorAgent | null>(null);
  const reducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const { attachCanvas, height, width, wires } = useGraphWires(canvasRef);
  const findings = result
    ? result.signals.filter((signal) => signal.weight > 0)
    : [];
  const ledger = buildPanelLedger(sequence, trace, findings);
  const spawned = buildSpawnLedger(orchestration);
  const linkView = !result && link ? link : null;
  const linkPendingView = !result && !link && linkPending ? linkPending : null;
  const linkSurface = Boolean(linkView || linkPendingView);
  const linkTone =
    linkView?.verdict === "Risky"
      ? "text-danger"
      : linkView?.verdict === "Suspicious"
        ? "text-warn"
        : "text-brand-ink";

  const headerTone: "brand" | "warn" | "danger" | "muted" = result
    ? result.risk === "tinggi"
      ? "danger"
      : result.risk === "mencurigakan"
        ? "warn"
        : "brand"
    : linkView
      ? linkView.verdict === "Risky"
        ? "danger"
        : linkView.verdict === "Suspicious"
          ? "warn"
          : "brand"
      : linkPendingView
        ? "brand"
        : "brand";

  const header = (
    <CardHeader className="shrink-0 border-[#181412] border-b-2 bg-[#fcf6e8] px-3.5 pt-3 pb-2.5 [.border-b]:pb-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2.5">
          <PanelIcon icon={ScanSearch} size="lg" tone={headerTone} />
          <div className="min-w-0">
            <CardTitle>
              <h2
                className="flex items-center gap-1.5 font-black text-[13.5px] text-[#181412] leading-snug tracking-[-0.015em]"
                id={titleId}
              >
                {linkSurface ? "Verifikasi tautan" : "Panel bukti"}
              </h2>
            </CardTitle>
            <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[10.5px] font-bold text-[#5c534c]">
              {!linkSurface && result == null ? (
                <StatusPulse
                  className="size-1.5 shrink-0 rounded-full bg-[#f05a1a]"
                  kind="opacity"
                />
              ) : null}
              <span className="truncate">
                {linkView
                  ? "Diperiksa oleh url.vet"
                  : linkPendingView
                    ? "Menunggu persetujuan pengiriman URL"
                    : waitingForAgents
                      ? "Agen memeriksa · skor menunggu semua agen"
                      : running
                        ? "Skor awal · pemeriksaan berjalan"
                        : result == null
                          ? "Menunggu pesan untuk diperiksa"
                          : trace
                            ? "Pemeriksaan terakhir selesai"
                            : "Diperbarui setelah pemeriksaan terakhir"}
              </span>
            </p>
            {result ? <CoverageStrip ledger={ledger} /> : null}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="tabular rounded-[8px] border-2 border-[#181412] bg-[#ffd426] px-2 py-0.5 font-mono font-black text-[10px] text-[#181412] shadow-[2px_2px_0_#181412]">
            {result
              ? `${findings.length} temuan`
              : linkSurface
                ? "1 tautan"
                : `${sequence.length} agen`}
          </span>
          {action}
        </div>
      </div>
    </CardHeader>
  );

  if (linkPendingView) {
    return (
      <Card
        aria-labelledby={titleId}
        className={cn(
          "flex h-full min-h-0 flex-col gap-0 overflow-hidden rounded-none bg-transparent py-0 ring-0",
          className,
        )}
      >
        {header}
        <CardContent className="panel-canvas-dots flex flex-1 flex-col gap-3 px-4 py-4">
          <LinkAgentRow status="waiting" />
          <div className="comic-agent-card-sm flex flex-col gap-2 p-3.5">
            <p className="font-black text-[13px] text-[#181412]">
              Tautan belum dikirim ke pemindai.
            </p>
            <p className="break-all rounded-[9px] border-2 border-[#181412] bg-[#fcf6e8] px-2.5 py-1.5 font-mono text-[11px] font-bold text-[#181412]">
              {linkPendingView.url}
            </p>
            <p className="text-[11px] font-medium leading-relaxed text-[#5c534c]">
              Setujui kartu konfirmasi di percakapan. Sebelum disetujui, tidak
              ada URL yang dikirim ke url.vet dan agen pemeriksa pesan tidak
              dijalankan untuk tautan ini.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (linkView) {
    return (
      <Card
        aria-labelledby={titleId}
        className={cn(
          "flex h-full min-h-0 flex-col gap-0 overflow-hidden rounded-none bg-transparent py-0 ring-0",
          className,
        )}
      >
        {header}
        <CardContent className="panel-canvas-dots flex flex-1 flex-col gap-3 px-4 py-4">
          <LinkAgentRow status="done" score={linkView.score} />
          <div className="comic-agent-card-sm flex flex-col gap-2.5 p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn("font-black text-[16px]", linkTone)}>
                {linkView.verdict === "Risky"
                  ? "Berisiko"
                  : linkView.verdict === "Suspicious"
                    ? "Mencurigakan"
                    : "Aman"}
              </span>
              <span className="tabular rounded-[7px] border-2 border-[#181412] bg-[#fcf6e8] px-2 py-0.5 font-mono text-[11.5px] font-black text-[#181412]">
                {linkView.score}/100
              </span>
            </div>
            {linkView.domain ? (
              <p className="break-all rounded-[9px] border-2 border-[#181412] bg-[#fcf6e8] px-2.5 py-1.5 font-mono text-[11px] font-bold text-[#181412]">
                {linkView.domain}
              </p>
            ) : null}
            {linkView.badReasons.length > 0 ? (
              <ul className="flex list-disc flex-col gap-1 pl-4 text-[12px] font-medium text-[#181412]">
                {linkView.badReasons.slice(0, 5).map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            ) : null}
            {linkView.incomplete ? (
              <p className="text-[11px] font-bold text-warn">
                Sebagian pemeriksaan tidak selesai; ulangi bila perlu.
              </p>
            ) : null}
            <p className="text-[10.5px] font-medium text-[#5c534c]">
              Hanya tautan ini yang dikirim ke pemindai. Pesan yang diperiksa
              tetap di perangkat.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const toolbar = (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-3.5">
      <div className="pointer-events-auto flex items-center gap-0.5 rounded-[12px] border-2 border-[#181412] bg-[#fffdf9] px-2 py-1 shadow-[3px_3px_0_#181412]">
        <PanelIcon icon={Workflow} size="sm" />
        <span className="mx-1 h-4 w-[2px] bg-[#181412]/15" />
        <Button
          aria-label="Perkecil kanvas"
          className="size-6 rounded-[7px] text-[#181412] hover:bg-[#ffd426]"
          disabled={zoom <= 85}
          onClick={() => setZoom((value) => Math.max(85, value - 5))}
          size="icon-xs"
          type="button"
          variant="ghost"
        >
          <Minus />
        </Button>
        <button
          aria-label="Reset zoom ke 100%"
          className="tabular min-w-9 cursor-pointer rounded-[7px] px-1 py-0.5 text-center font-mono font-black text-[10.5px] text-[#181412] transition-colors hover:bg-[#ffd426]"
          onClick={() => setZoom(100)}
          title="Reset ke 100%"
          type="button"
        >
          {zoom}%
        </button>
        <Button
          aria-label="Perbesar kanvas"
          className="size-6 rounded-[7px] text-[#181412] hover:bg-[#ffd426]"
          disabled={zoom >= 115}
          onClick={() => setZoom((value) => Math.min(115, value + 5))}
          size="icon-xs"
          type="button"
          variant="ghost"
        >
          <Plus />
        </Button>
      </div>
    </div>
  );

  const agentDetail = selectedAgent ? (
    <div className="shrink-0 border-[#181412] border-b-2 bg-[#fcf6e8] px-3.5 py-3 motion-safe:animate-[panel-slide-down_220ms_cubic-bezier(0.22,1,0.36,1)_both]">
      <div className="relative">
        <AgentProfileDetails agent={selectedAgent} />
        <Button
          aria-label="Tutup detail agen"
          className="absolute top-2.5 right-2.5 z-20 size-7 rounded-[9px] border-2 border-[#181412] bg-[#fffdf9] text-[#181412] shadow-[2px_2px_0_#181412] hover:bg-[#ffd426]"
          onClick={() => setSelectedAgent(null)}
          size="icon-xs"
          type="button"
          variant="ghost"
        >
          <X aria-hidden className="size-3.5" strokeWidth={2.5} />
        </Button>
      </div>
    </div>
  ) : null;

  if (!result) {
    return (
      <Card
        aria-labelledby={titleId}
        className={cn(
          "flex h-full min-h-0 flex-col gap-0 overflow-hidden rounded-none bg-transparent py-0 ring-0",
          className,
        )}
      >
        {header}
        {agentDetail}
        <div className="relative flex min-h-0 flex-1 flex-col">
          <CardContent className="panel-canvas-dots flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-3.5 pt-3.5 pb-16">
            <SpawnedSection
              agents={spawned}
              onSelectAgent={setSelectedAgent}
              titleId={titleId}
            />
            {waitingForAgents ? (
              <div className="comic-agent-card relative mt-3 overflow-hidden">
                <div
                  aria-hidden
                  className="comic-hazard-strip h-[7px] w-full border-[#181412] border-b-2"
                />
                <div className="relative px-4 py-3.5">
                  <span aria-hidden className="comic-agent-scan" />
                  <p className="relative z-10 font-black text-[13.5px] text-[#181412]">
                    Agen sedang memeriksa
                  </p>
                  <p className="relative z-10 mt-1 text-[11px] font-medium text-[#5c534c] leading-relaxed">
                    Skor dan temuan muncul setelah semua sub-agen selesai. Panel
                    ini terisi otomatis; pesan tidak diubah.
                  </p>
                </div>
              </div>
            ) : (
              <div
                className="relative origin-top transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                ref={attachCanvas}
                style={{ transform: `scale(${zoom / 100})` }}
              >
                <GraphWires
                  height={height}
                  highlightedAgent={hoveredAgent}
                  width={width}
                  wires={wires}
                />
                <EntryPort label="Masukan pesan · menunggu" />

                <RootNode
                  code={ROOT_CODE}
                  kind="Masukan"
                  scanning={running}
                  title={
                    <EmptyTitle className="truncate font-semibold text-[13.5px] text-ink tracking-[-0.015em]">
                      Belum ada yang diperiksa
                    </EmptyTitle>
                  }
                >
                  {/*
                   * The routing map, drawn before anything has run. Each row is
                   * the condition that would send the message down that branch —
                   * a description of the pipeline, never a claim that it ran.
                   */}
                  <ul className="divide-y divide-edge-soft/85 border-edge-soft/90 border-t">
                    {sequence.map((agent, index) => (
                      <RoutingRow
                        active={false}
                        agent={agent}
                        highlighted={hoveredAgent === agent}
                        index={index}
                        key={agent}
                        onHover={setHoveredAgent}
                        onSelect={setSelectedAgent}
                        target={branchCode(index)}
                      />
                    ))}
                  </ul>
                </RootNode>

                <div aria-hidden className="h-11" />

                <BranchList label="Agent yang akan memeriksa">
                  {sequence.map((agent, index) => (
                    <AgentNode
                      code={branchCode(index)}
                      count={0}
                      highlighted={hoveredAgent === agent}
                      index={index}
                      key={agent}
                      kind={BRANCH_KIND[agent]}
                      label={STAGE_LABEL[agent].label}
                      nextCode={synthesisCode(sequence.length)}
                      nodeId={agent}
                      onHover={setHoveredAgent}
                      onSelect={setSelectedAgent}
                      status="pending"
                    />
                  ))}
                </BranchList>

                <div aria-hidden className="h-9" />

                <div
                  className="relative"
                  data-node="synthesis"
                  data-status="pending"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "absolute -top-[6px] left-1/2 z-20 size-3 -translate-x-1/2 rounded-full border-2 bg-[#fffdf9]",
                      PORT_IN.pending,
                    )}
                    data-node="synthesis"
                    data-port="in"
                    data-status="pending"
                  />
                  <span
                    aria-hidden
                    className={cn(
                      "absolute -bottom-[6px] left-1/2 z-20 size-3 -translate-x-1/2 rounded-full border-2 border-[#181412]",
                      PORT_OUT.pending,
                    )}
                    data-node="synthesis"
                    data-port="out"
                    data-status="pending"
                  />
                  <motion.div
                    animate={{ opacity: 1, y: 0 }}
                    className="comic-agent-card-sm comic-agent-card-sm-lift flex items-center justify-between px-3.5 py-3"
                    initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <PanelIcon icon={Sparkles} />
                      <div className="min-w-0">
                        <p className="truncate font-black text-[12.5px] text-[#181412] leading-snug">
                          Sintesis temuan
                        </p>
                        <p className="font-mono text-[9.5px] font-bold text-[#5c534c] uppercase tracking-[0.08em]">
                          Menunggu giliran
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[8px] border-2 border-[#181412] bg-[#fcf6e8] px-2 py-0.5 font-mono font-black text-[10px] text-[#181412]">
                      <span className="size-1.5 rounded-full bg-[#181412]/50" />
                      Idle
                    </span>
                  </motion.div>
                </div>

                <div className="mt-6">
                  <VoiceNode
                    code={voiceCode(sequence.length)}
                    status="pending"
                  />
                </div>

                <p className="mt-3.5 flex items-start gap-2 rounded-[12px] border-2 border-[#181412]/25 bg-[#fcf6e8] px-3 py-2 text-[10.5px] font-medium text-[#5c534c] leading-snug">
                  <Lock
                    aria-hidden
                    className="mt-0.5 size-3 shrink-0 text-[#181412]"
                  />
                  Pemeriksaan detektor berjalan di perangkat; jika agen AI
                  aktif, teks yang kamu kirim dapat dibaca untuk menyusun
                  temuan.
                </p>
              </div>
            )}
          </CardContent>
          {toolbar}
        </div>
      </Card>
    );
  }

  const style = RISK_TEXT[result.risk];
  const modusName = MODUS_BY_ID.get(result.modus)?.nama ?? "Belum dikenali";
  const secondOpinion = shouldShowSecondOpinion(result)
    ? (result.semantic ?? null)
    : null;
  const artifacts = evidence?.artifacts ?? [];

  /**
   * One row per *kind* of evidence, not per value. A prize message quantifies
   * two amounts, and listing "Nominal uang yang disebut" twice reads like a
   * rendering bug to anyone scanning the panel. The bundle keeps them as
   * separate artifacts because the PDF cites each one.
   */
  const artifactGroups = [
    ...artifacts
      .reduce((groups, artifact) => {
        const seen = groups.get(artifact.label);
        groups.set(artifact.label, {
          label: artifact.label,
          values: seen ? [...seen.values, artifact.value] : [artifact.value],
        });
        return groups;
      }, new Map<string, { label: string; values: string[] }>())
      .values(),
  ];

  const voiceStage = trace?.stages.find((stage) => stage.id === "voice");
  const voiceStatus: NodeStatus = !trace
    ? "pending"
    : voiceStage?.status === "berjalan"
      ? "live"
      : voiceStage?.status === "selesai"
        ? "ran"
        : voiceStage?.status === "gagal"
          ? "failed"
          : voiceStage?.status === "dilewati"
            ? "skipped"
            : "pending";
  const coverageDefaultOpen = findings.length === 0;

  return (
    <Card
      aria-labelledby={titleId}
      className={cn(
        "flex h-full min-h-0 flex-col gap-0 overflow-hidden rounded-none bg-transparent py-0 ring-0",
        className,
      )}
    >
      {header}

      {agentDetail}

      <div className="relative flex min-h-0 flex-1 flex-col">
        <CardContent className="panel-canvas-dots flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-3.5 pt-3.5 pb-4">
          <ValidationNote trace={trace} />
          <RootNode
            port={false}
            scanning={running}
            title={
              <p className="truncate font-semibold text-[13.5px] text-ink tracking-[-0.015em]">
                Pesan yang diperiksa
              </p>
            }
          >
            {/* 1 · Verdict. The only live region: findings must not each announce. */}
            <output
              aria-atomic="true"
              aria-live="polite"
              className="block border-[#181412] border-t-2 px-4 py-3.5"
            >
              <div className="flex flex-wrap items-baseline gap-2">
                <p
                  className={cn(
                    "tabular font-black text-[2.2rem] leading-none tracking-[-0.03em]",
                    style,
                  )}
                >
                  {result.score}
                  <span className="ms-0.5 font-bold text-[#5c534c] text-xs tracking-normal">
                    /100
                  </span>
                </p>
                <Badge
                  variant="outline"
                  className={cn(
                    "rounded-[8px] border-2 border-[#181412] bg-[#fcf6e8] px-2 py-0.5 font-black text-[10.5px] shadow-[1.5px_1.5px_0_#181412]",
                    style,
                  )}
                >
                  {findings.length === 0
                    ? "Belum dikenali"
                    : RISK_LABEL[result.risk]}
                </Badge>
                {running ? (
                  <Badge
                    variant="outline"
                    className="rounded-[8px] border-2 border-[#181412] bg-[#ffd426] font-black text-[10px] text-[#181412]"
                  >
                    Skor awal
                  </Badge>
                ) : null}
              </div>
              <div
                aria-hidden
                className="mt-2.5 h-2.5 w-full overflow-hidden rounded-[6px] border-2 border-[#181412] bg-[#fcf6e8]"
              >
                <motion.div
                  animate={{
                    scaleX: Math.max(0.02, Math.min(1, result.score / 100)),
                  }}
                  className={cn("h-full origin-left", RISK_BAR[result.risk])}
                  initial={reducedMotion ? false : { scaleX: 0 }}
                  transition={{
                    duration: 0.7,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              </div>
              <p className="mt-2.5 font-black text-[13px] text-[#181412]">
                {modusName}
              </p>
              {running ? (
                <p className="mt-1 text-[10.5px] font-medium text-[#5c534c] leading-snug">
                  Detektor lokal sudah menghitung angka ini; agen AI masih
                  berjalan.
                </p>
              ) : null}
              {result.hardOverride ? (
                <p className="mt-1.5 flex items-center gap-1.5 rounded-[8px] border-2 border-[#181412] bg-[#ffe4e6] px-2.5 py-1.5 text-[11px] font-bold text-[#be123c]">
                  <TriangleAlert aria-hidden className="size-3.5 shrink-0" />
                  Permintaan OTP, PIN, atau password memaksa risiko tinggi.
                </p>
              ) : null}
              {result.advice[0] && result.risk !== "bersih" ? (
                <p className="mt-1.5 text-[#4a433d] text-[11.5px] font-medium leading-snug">
                  {result.advice[0]}
                </p>
              ) : null}
              {findings.length === 0 ? (
                <p className="mt-1.5 text-[#5c534c] text-[11px] font-medium leading-snug">
                  0/100 berarti tidak ada aturan yang cocok, bukan jaminan aman.
                  Verifikasi lewat kanal resmi.
                </p>
              ) : null}
              {secondOpinion ? (
                <div className="mt-2.5 rounded-[11px] border-2 border-[#181412] bg-[#fff8dc] px-2.5 py-2 shadow-[2px_2px_0_#181412]">
                  <div className="flex flex-wrap items-baseline gap-1.5">
                    <span className="font-mono text-[10px] font-black text-[#181412] uppercase tracking-wide">
                      Opini kedua
                    </span>
                    <span className="tabular font-black text-[14px] text-[#b45309]">
                      {secondOpinion.score}/100
                    </span>
                    <Badge
                      variant="outline"
                      className="rounded-[6px] border-2 border-[#181412] bg-[#ffd426] text-[10px] font-black text-[#181412]"
                    >
                      Perlu ditinjau
                    </Badge>
                    <span className="text-[10px] font-bold text-[#5c534c]">
                      keyakinan {Math.round(secondOpinion.confidence * 100)}%
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-[#181412] leading-snug">
                    {secondOpinion.rationale}
                  </p>
                  <ul className="mt-1 flex flex-col gap-0.5">
                    {secondOpinion.signals.slice(0, 2).map((signal) => (
                      <li
                        key={`${signal.label}-${signal.quote}`}
                        className="text-[10.5px] text-[#5c534c] leading-snug"
                      >
                        {signal.label}: “{signal.quote}”
                      </li>
                    ))}
                  </ul>
                  <p className="mt-1 text-[10px] font-medium text-[#5c534c] leading-snug">
                    Skor engine tetap {result.score}/100; ini indikasi tambahan,
                    bukan pengganti skor.
                  </p>
                </div>
              ) : null}
            </output>
          </RootNode>

          <SpawnedSection
            agents={spawned}
            onSelectAgent={setSelectedAgent}
            titleId={titleId}
          />

          <FindingsSection
            agents={ledger.findingAgents}
            onSelectAgent={setSelectedAgent}
            onSelectEvidence={onSelectEvidence}
            titleId={titleId}
          />

          <div className="mt-3 flex flex-col gap-2">
            <CoverageGroup
              agents={ledger.cleanAgents}
              defaultOpen={coverageDefaultOpen}
              icon={CircleCheck}
              label="Diperiksa, nihil"
              onSelectAgent={setSelectedAgent}
            />
            <CoverageGroup
              agents={ledger.noObjectAgents}
              defaultOpen={coverageDefaultOpen}
              icon={CircleSlash}
              label="Tanpa objek"
              onSelectAgent={setSelectedAgent}
            />
            <CoverageGroup
              agents={ledger.pendingAgents}
              defaultOpen={
                findings.length === 0 &&
                ledger.cleanAgents.length === 0 &&
                ledger.noObjectAgents.length === 0
              }
              icon={CircleDashed}
              label="Belum tercatat"
              onSelectAgent={setSelectedAgent}
            />
          </div>

          {ledger.failedAgents.length > 0 ? (
            <section aria-labelledby={`${titleId}-failed`} className="mt-3">
              <PanelSectionHeading
                icon={CircleX}
                id={`${titleId}-failed`}
                tone="danger"
              >
                Gagal · {ledger.failedAgents.length}
              </PanelSectionHeading>
              <ul className="mt-2 flex flex-col gap-2">
                {ledger.failedAgents.map((agent) => (
                  <li
                    className="rounded-[12px] border-2 border-[#181412] bg-[#ffe4e6] px-3 py-2 shadow-[2.5px_2.5px_0_#181412]"
                    key={agent.agent}
                  >
                    <button
                      aria-label={`Tampilkan info ${STAGE_LABEL[agent.agent].label}`}
                      className="group/info inline-flex cursor-pointer items-center gap-1 rounded-[6px] text-left outline-none transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-[#181412]"
                      onClick={() => setSelectedAgent(agent.agent)}
                      type="button"
                    >
                      <span className="font-black text-[11.5px] text-[#be123c]">
                        {STAGE_LABEL[agent.agent].label} gagal
                      </span>
                      <AgentInfoHint className="size-2.5" />
                    </button>
                    <p className="mt-0.5 text-[10.5px] font-medium text-[#5c534c] leading-snug">
                      {agent.note ?? "Tidak ada catatan."}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {ledger.liveAgents.length > 0 ? (
            <section aria-labelledby={`${titleId}-live`} className="mt-3">
              <PanelSectionHeading icon={Activity} id={`${titleId}-live`}>
                Berjalan · {ledger.liveAgents.length}
              </PanelSectionHeading>
              <ul className="mt-2 flex flex-col gap-2">
                {ledger.liveAgents.map((agent) => (
                  <li
                    className="flex items-center gap-2 rounded-[12px] border-2 border-[#181412] bg-[#fff8dc] px-3 py-2 shadow-[2.5px_2.5px_0_#181412]"
                    key={agent.agent}
                  >
                    <StatusPulse
                      className="size-2 rounded-full bg-[#f05a1a]"
                      kind="opacity"
                    />
                    <button
                      aria-label={`Tampilkan info ${STAGE_LABEL[agent.agent].label}`}
                      className="group/info flex min-w-0 cursor-pointer items-center gap-1.5 rounded-[6px] text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#181412]"
                      onClick={() => setSelectedAgent(agent.agent)}
                      type="button"
                    >
                      <span className="font-bold text-[11.5px] text-[#181412]">
                        {STAGE_LABEL[agent.agent].label}
                      </span>
                      <AgentInfoHint className="size-2.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section
            aria-labelledby={`${titleId}-synthesis`}
            className="comic-agent-card-sm mt-3.5 overflow-hidden px-3.5 py-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <PanelSectionHeading
                  icon={Sparkles}
                  id={`${titleId}-synthesis`}
                >
                  Sintesis temuan
                </PanelSectionHeading>
                <p className="mt-0.5 ps-9 font-mono text-[9.5px] font-bold text-[#5c534c] uppercase tracking-[0.08em]">
                  {findings.length === 0
                    ? "Tidak ada temuan"
                    : `${ledger.findingAgents.length} agen menemukan`}
                </p>
              </div>
              <span className="tabular shrink-0 rounded-[8px] border-2 border-[#181412] bg-[#ffd426] px-2 py-0.5 font-mono font-black text-[10px] text-[#181412] shadow-[1.5px_1.5px_0_#181412]">
                {findings.length} temuan
              </span>
            </div>

            {ledger.otherFindings.length > 0 ? (
              <ul
                aria-label="Temuan sintesis"
                className="mt-2.5 flex flex-col gap-1.5"
              >
                {ledger.otherFindings.map((signal) => (
                  <li
                    className="rounded-[10px] border-2 border-[#181412]/20 bg-[#fcf6e8] px-3 py-2"
                    key={`${signal.label}-${signal.evidence}`}
                  >
                    <p className="font-bold text-[11.5px] text-[#181412]">
                      {signal.label}
                    </p>
                    {signal.evidence ? (
                      <p className="mt-0.5 text-[10.5px] font-medium text-[#5c534c]">
                        “{signal.evidence}”
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}

            {trace ? (
              <div className="mt-2.5 border-[#181412]/15 border-t pt-2">
                <TraceDisclosure trace={trace} />
              </div>
            ) : null}
          </section>

          <div className="mt-3">
            <VoiceNode
              note={voiceStage?.note}
              port={false}
              status={voiceStatus}
            />
          </div>

          {/* 2 · Proof. Artifacts are chips, not a second list of findings. */}
          {artifactGroups.length > 0 ? (
            <section
              aria-labelledby={`${titleId}-artifacts`}
              className="mt-3.5"
            >
              <PanelSectionHeading icon={Paperclip} id={`${titleId}-artifacts`}>
                Bukti tercatat
              </PanelSectionHeading>
              <ul className="mt-2 flex flex-col gap-2">
                {artifactGroups.slice(0, 3).map((group) => (
                  <li
                    className="comic-agent-card-sm px-3 py-2.5"
                    key={group.label}
                  >
                    <span className="block font-mono text-[9.5px] font-bold text-[#5c534c] uppercase tracking-[0.06em]">
                      {group.label}
                    </span>
                    <span className="mt-0.5 block break-words font-bold text-[11.5px] text-[#181412]">
                      {group.values.join(" · ")}
                    </span>
                  </li>
                ))}
              </ul>
              {artifactGroups.length > 3 ? (
                <p className="mt-1.5 text-[10.5px] font-bold text-[#5c534c]">
                  +{artifactGroups.length - 3} jenis bukti lain dalam bundel
                </p>
              ) : null}
            </section>
          ) : null}
        </CardContent>
      </div>

      <div className="shrink-0 border-[#181412] border-t-2 bg-[#fcf6e8] px-3.5 pt-2.5 pb-3">
        <p className="text-[10.5px] font-medium text-[#5c534c] leading-snug">
          Skor dihitung di perangkat oleh{" "}
          <span className="font-extrabold text-[#181412]">scoring.ts</span>{" "}
          (deterministik).
        </p>
        <p className="mt-1 text-[10.5px] text-[#5c534c] leading-snug">
          Jika agen AI aktif, teks yang diperiksa—termasuk teks gambar—dapat
          diproses untuk menyusun jawaban; isi tidak disimpan di server.
        </p>
        {result.risk === "tinggi" ? (
          <Button
            asChild
            className="comic-btn-red mt-2.5 h-9 w-full rounded-[11px] text-[12px] font-black"
            size="sm"
          >
            <Link data-pressable href="/komunitas">
              Buka komunitas
            </Link>
          </Button>
        ) : null}
      </div>
    </Card>
  );
}
