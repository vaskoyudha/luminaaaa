"use client";

import {
  ArrowRight,
  Check,
  Download,
  Link2,
  Maximize2,
  Minus,
  Plus,
  Sparkle,
  Sparkles,
  Users,
  Workflow,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import {
  type CSSProperties,
  Fragment,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { LuminaLogo } from "@/components/brand/lumina-logo";
import { FilterPill } from "@/components/belajar/modul-katalog";
import {
  AgentSceneArt,
  LuminaCommandRadarArt,
} from "@/components/companion/agent-illustrations";
import {
  AGENT_COMIC_THEME,
  AGENT_DISPLAY_NAME,
  AGENT_MECHANISM,
  AGENT_REGISTRY,
  COMMANDER_COMIC_THEME,
  CREW_SEQUENCE,
  type DetectorAgent,
  LUMINA_STEPS,
} from "@/components/companion/agents";
import {
  type AdvisorTrigger,
  ModusAdvisorPanel,
} from "@/components/companion/modus-advisor-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CrewId } from "@/lib/agents/identities";
import { isCrewId } from "@/lib/agents/modus-advisor";
import { STAGE_LABEL } from "@/lib/contracts/agent-run";
import { RISK_LABEL } from "@/lib/contracts/score";
import { MODUS_BY_ID } from "@/lib/modus";
import type { AgentRunSummary } from "@/lib/orchestrator/summary";
import { cn } from "@/lib/utils";

/**
 * Agents — the detector overview shown in the center column.
 *
 * The diagram is static: it answers who checks a message and what each one
 * looks for, and its connectors are decorative — they loop to show direction,
 * never to claim that a stage is running. The one live surface is the optional
 * latest-run summary above it, a content-free `AgentRunSummary` for the
 * signed-in account; no message and no trace is read here.
 *
 * Shape: Lumina sits at the top as the orchestrator and lays the detectors out
 * in a responsive grid, each dropping into its own mechanism lane. Reading
 * order is top-to-bottom between the tiers and left-to-right within the grid —
 * no horizontal chains between detectors, because none of them waits for
 * another.
 */

/**
 * One agent's face: the supplied portrait when it exists, otherwise the
 * registry icon. Reading both from the registry keeps art and icons in one
 * place as the crew grows.
 */
function AgentFace({ agent, size }: { agent: DetectorAgent; size: number }) {
  const profile = AGENT_REGISTRY[agent];
  if (profile.portrait) {
    return (
      <Image
        src={profile.portrait}
        alt=""
        width={size}
        height={size}
        className="size-full object-cover"
      />
    );
  }
  const Icon = profile.icon;
  return <Icon aria-hidden className="size-1/2 text-brand-ink" />;
}

export function AgentsView({
  onSelect,
  selected = null,
  onExport,
  onCopyLink,
  copied = false,
  latestRun = null,
  advisorTrigger = null,
}: {
  onSelect: (agent: DetectorAgent) => void;
  selected?: DetectorAgent | null;
  onExport: () => void;
  onCopyLink: () => void;
  copied?: boolean;
  latestRun?: AgentRunSummary | null;
  advisorTrigger?: AdvisorTrigger | null;
}) {
  const [recommendedAgents, setRecommendedAgents] = useState<CrewId[]>([]);
  const [slide, setSlide] = useState<"diagram" | "advisor">("diagram");
  const advisorNonce = advisorTrigger?.nonce ?? null;

  useEffect(() => {
    if (advisorNonce !== null) setSlide("advisor");
  }, [advisorNonce]);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto pr-1 pb-6 lg:overflow-hidden">
      <header className="shrink-0 pb-4 sm:pb-5">
        <div className="w-full">
          <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="comic-bob grid size-12 shrink-0 place-items-center rounded-[14px] border-[2.5px] border-[#181412] bg-[#f05a1a] text-[#ffd426] shadow-[3.5px_3.5px_0_#181412]">
                <Sparkle
                  aria-hidden
                  fill="currentColor"
                  strokeWidth={0}
                  className="size-[22px]"
                />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1
                    id="agen-pemeriksa-title"
                    className="comic-3d-section font-black text-[25px] uppercase leading-none tracking-[-0.02em] sm:text-[30px]"
                  >
                    Agen pemeriksa
                  </h1>
                  <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#181412] bg-[#181412] px-2.5 py-0.5 font-mono text-[9.5px] font-black text-[#ffd426] uppercase tracking-[0.1em] shadow-[2px_2px_0_#f05a1a]">
                    <span
                      aria-hidden
                      className="size-1.5 rounded-full bg-[#22c55e]"
                    />
                    {CREW_SEQUENCE.length} detektor aktif
                  </span>
                </div>
                <p className="mt-1.5 font-bold text-[#5c534c] text-xs sm:text-[13px]">
                  Bagan, satu skor deterministik.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 xl:flex-nowrap xl:gap-2.5">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={copied ? "Tautan disalin" : "Salin tautan"}
                onClick={onCopyLink}
                className="size-10 shrink-0 rounded-[12px] border-2 border-[#181412] bg-[#fffdf9] text-[#181412] shadow-[2.5px_2.5px_0_#181412] transition-all hover:-translate-y-0.5 hover:bg-[#ffd426] hover:shadow-[3.5px_3.5px_0_#181412] active:translate-y-0.5 active:shadow-[1px_1px_0_#181412]"
              >
                {copied ? (
                  <Check aria-hidden strokeWidth={2.4} className="size-4" />
                ) : (
                  <Link2 aria-hidden strokeWidth={2.2} className="size-4" />
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onExport}
                className="h-10 gap-1.5 rounded-[12px] border-2 border-[#181412] bg-[#fffdf9] px-4 text-xs font-extrabold text-[#181412] shadow-[2.5px_2.5px_0_#181412] transition-all hover:-translate-y-0.5 hover:bg-[#fcf6e8] hover:shadow-[3.5px_3.5px_0_#181412] active:translate-y-0.5 active:shadow-[1px_1px_0_#181412]"
              >
                <Download aria-hidden strokeWidth={2.2} className="size-3.5" />
                Ekspor percakapan
              </Button>
              <Button
                asChild
                size="sm"
                className="comic-btn-yellow h-10 rounded-[12px] px-4 text-xs font-black"
              >
                <Link href="/komunitas">
                  <Users aria-hidden strokeWidth={2.2} className="size-3.5" />
                  Komunitas
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {latestRun ? (
        <section
          aria-label="Pemeriksaan terakhir"
          className="comic-card mb-5 overflow-hidden bg-[#fffdf9] px-4 py-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-black text-[12.5px] text-[#181412]">
              Pemeriksaan terakhir
            </p>
            <span className="rounded-[8px] border-2 border-[#181412] bg-[#ffd426] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#181412]">
              {MODUS_BY_ID.get(latestRun.modus)?.nama ?? latestRun.modus}
            </span>
            <span className="text-[11px] font-bold text-[#5c534c]">
              {RISK_LABEL[latestRun.band]} ·{" "}
              {latestRun.totalMs >= 1000
                ? `${(latestRun.totalMs / 1000).toFixed(1).replace(".", ",")} s`
                : `${latestRun.totalMs} ms`}
            </span>
          </div>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {latestRun.agents.map((agent) => {
              const display =
                AGENT_DISPLAY_NAME[agent.id as keyof typeof AGENT_DISPLAY_NAME];
              return (
                <li
                  key={agent.id}
                  className="flex items-center gap-1.5 rounded-[8px] border-2 border-[#181412]/25 bg-[#fcf6e8] px-2 py-0.5 text-[10.5px]"
                >
                  <span className="font-extrabold text-[#181412]">
                    {display ?? agent.label}
                  </span>
                  <span className="text-[#5c534c]">{agent.status}</span>
                  <span className="font-mono text-[9.5px] text-[#5c534c] tabular-nums">
                    {agent.ms} ms
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <div
        role="group"
        aria-label="Pilih tampilan agen"
        className="mb-4 flex shrink-0 flex-wrap items-center gap-2"
      >
        <FilterPill
          active={slide === "diagram"}
          onClick={() => setSlide("diagram")}
        >
          Alur pekerjaan
        </FilterPill>
        <FilterPill
          active={slide === "advisor"}
          onClick={() => setSlide("advisor")}
        >
          Tanya modus
        </FilterPill>
      </div>

      <div className={cn("min-h-0 flex-1", slide !== "diagram" && "hidden")}>
        {/*
         * The diagram lives on its own pannable canvas — drag to move, wheel or
         * the controls to zoom. The field is present at every width so the
         * figure keeps its identity; below `lg` the canvas chrome disappears and
         * the diagram renders in normal document flow, so the wrapped grid stays
         * readable and page scrolling is never trapped.
         */}
        <DiagramCanvas>
          <LuminaCard />

          <FlowFanOut />

          {/*
           * Each column is one channel: the detector and the mechanisms it
           * checks live in the same tall card, so the agents read as parallel
           * lanes rather than disconnected boxes. Below `lg` the lanes stack and
           * a solid drop joins each card to the next; on desktop a shared bus
           * joins row one to row two, and the fan-in closes the tree into the
           * score. Every mark is solid: a wiring map, not a live flow.
           */}
          <ul className="mt-1 grid list-none grid-cols-1 gap-x-4 sm:grid-cols-2 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
            {CREW_SEQUENCE.map((agent, index) => (
              <Fragment key={agent}>
                <li className="flex min-w-0 flex-col">
                  <AgentLane
                    agent={agent}
                    index={index}
                    onSelect={onSelect}
                    recommended={
                      isCrewId(agent) && recommendedAgents.includes(agent)
                    }
                    selected={selected === agent}
                  />
                  <div className="flex justify-center lg:hidden">
                    {index < CREW_SEQUENCE.length - 1 ? (
                      <Rail className="h-9" />
                    ) : null}
                  </div>
                </li>
                {index === 3 ? (
                  <li aria-hidden className="hidden lg:col-span-4 lg:block">
                    <RowLink />
                  </li>
                ) : null}
              </Fragment>
            ))}
          </ul>

          <FlowFanIn />
          <ScoreNode />
        </DiagramCanvas>
      </div>

      <div
        className={cn(
          "min-h-0 flex-1 overflow-y-auto pr-1",
          slide !== "advisor" && "hidden",
        )}
      >
        <ModusAdvisorPanel
          externalTrigger={advisorTrigger}
          onRecommendedAgents={setRecommendedAgents}
        />
      </div>
    </div>
  );
}

const MIN_SCALE = 0.5;
const MAX_SCALE = 2;

/**
 * The pannable diagram surface.
 *
 * Modelled on the 9Router topology canvas: a white sheet with a faint technical
 * grid, a slim "Alur Pekerjaan" header carrying the + / − / fit controls, and a
 * lift under the result. Below `lg` the controls disappear and the diagram
 * renders in normal document flow, so the wrapped grid stays readable and page
 * scrolling is never trapped. Nothing here reads live state.
 */
function DiagramCanvas({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion() ?? false;
  const canvasRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const didPan = useRef(false);
  const [view, setView] = useState({ x: 0, y: 0, scale: 1 });
  const [fitScale, setFitScale] = useState(1);
  const [dragging, setDragging] = useState(false);

  const clamp = useCallback((x: number, y: number, scale: number) => {
    const canvas = canvasRef.current;
    const content = contentRef.current;
    if (!canvas || !content) return { x, y };
    const slackX =
      Math.max(0, (content.offsetWidth * scale - canvas.clientWidth) / 2) + 120;
    const slackY =
      Math.max(0, (content.offsetHeight * scale - canvas.clientHeight) / 2) +
      120;
    return {
      x: Math.max(-slackX, Math.min(slackX, x)),
      y: Math.max(-slackY, Math.min(slackY, y)),
    };
  }, []);

  const zoomBy = (factor: number) => {
    setView((current) => {
      const scale = Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, current.scale * factor),
      );
      const next = clamp(current.x, current.y, scale);
      return { x: next.x, y: next.y, scale };
    });
  };

  const reset = () => setView({ x: 0, y: 0, scale: 1 });

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (!media.matches) {
        drag.current = null;
        setDragging(false);
        setView({ x: 0, y: 0, scale: 1 });
      }
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const content = contentRef.current;
    if (!canvas || !content) return;

    const measure = () => {
      if (!window.matchMedia("(min-width: 1024px)").matches) {
        setFitScale(1);
        return;
      }
      const margin = 24;
      const byWidth = (canvas.clientWidth - margin) / content.offsetWidth;
      const byHeight = (canvas.clientHeight - margin) / content.offsetHeight;
      setFitScale(Math.max(MIN_SCALE, Math.min(1, byWidth, byHeight)));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (event: WheelEvent) => {
      if (!window.matchMedia("(min-width: 1024px)").matches) return;
      event.preventDefault();
      const factor = event.deltaY < 0 ? 1.08 : 0.925;
      setView((current) => {
        const scale = Math.min(
          MAX_SCALE,
          Math.max(MIN_SCALE, current.scale * factor),
        );
        const next = clamp(current.x, current.y, scale);
        return { x: next.x, y: next.y, scale };
      });
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [clamp]);

  useEffect(() => {
    if (!dragging) return;
    const onMove = (event: PointerEvent) => {
      const active = drag.current;
      if (!active) return;
      const dx = event.clientX - active.startX;
      const dy = event.clientY - active.startY;
      if (!active.moved && Math.hypot(dx, dy) > 4) {
        active.moved = true;
        didPan.current = true;
      }
      const next = clamp(active.originX + dx, active.originY + dy, view.scale);
      setView((current) => ({ ...current, x: next.x, y: next.y }));
    };
    const onEnd = () => {
      drag.current = null;
      setDragging(false);
      if (didPan.current) {
        window.setTimeout(() => {
          didPan.current = false;
        }, 0);
      }
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
    };
  }, [dragging, clamp, view.scale]);

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    if ((event.target as HTMLElement).closest("[data-no-pan]")) return;
    drag.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: view.x,
      originY: view.y,
      moved: false,
    };
    setDragging(true);
  };

  const onClickCapture = (event: ReactMouseEvent<HTMLElement>) => {
    if (!didPan.current) return;
    didPan.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const contentStyle: CSSProperties = {
    transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale * fitScale})`,
    transformOrigin: "center",
  };

  return (
    <section
      aria-label="Kanvas diagram alur agen"
      className={cn(
        "comic-agent-card relative flex h-auto flex-col overflow-hidden bg-[#fffdf9] lg:h-full",
        dragging && "lg:select-none",
      )}
    >
      <div
        data-no-pan
        className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-[#181412] border-b-2 bg-[#fcf6e8] px-4 py-2.5"
      >
        <div className="relative flex min-w-0 items-center gap-2.5 self-stretch pr-4">
          <span className="grid size-7 shrink-0 place-items-center rounded-[8px] border-2 border-[#181412] bg-[#ffd426] text-[#181412] shadow-[2px_2px_0_#181412]">
            <Workflow aria-hidden strokeWidth={2.2} className="size-3.5" />
          </span>
          <span className="truncate font-black text-[13.5px] text-[#181412] tracking-tight">
            Alur Pekerjaan
          </span>
        </div>

        <div className="hidden overflow-hidden rounded-[11px] border-2 border-[#181412] bg-[#fffdf9] shadow-[2.5px_2.5px_0_#181412] lg:flex lg:items-stretch">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Perbesar diagram"
            onClick={() => zoomBy(1.15)}
            className="rounded-none text-[#181412] hover:bg-[#ffd426]"
          >
            <Plus aria-hidden strokeWidth={2.4} className="size-3.5" />
          </Button>
          <span aria-hidden className="w-[2px] bg-[#181412]" />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Perkecil diagram"
            onClick={() => zoomBy(1 / 1.15)}
            className="rounded-none text-[#181412] hover:bg-[#ffd426]"
          >
            <Minus aria-hidden strokeWidth={2.4} className="size-3.5" />
          </Button>
          <span aria-hidden className="w-[2px] bg-[#181412]" />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Pusatkan diagram"
            onClick={reset}
            className="rounded-none text-[#181412] hover:bg-[#ffd426]"
          >
            <Maximize2 aria-hidden strokeWidth={2.2} className="size-3.5" />
          </Button>
        </div>
      </div>

      <div
        ref={canvasRef}
        onClickCapture={onClickCapture}
        onPointerDown={onPointerDown}
        className={cn(
          "cortex-dots relative min-h-0 flex-1 overflow-hidden p-4 sm:p-5 lg:p-0 lg:touch-none",
          dragging ? "lg:cursor-grabbing" : "lg:cursor-grab",
        )}
      >
        <div className="relative flex h-full lg:items-center lg:justify-center">
          <div
            ref={contentRef}
            className={cn(
              "mx-auto w-full max-w-[1160px] lg:px-8 lg:pt-12 lg:pb-8",
              !dragging &&
                !reduced &&
                "lg:transition-transform lg:duration-200 lg:ease-out",
            )}
            style={contentStyle}
          >
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * The orchestrator core: the warm command deck that drives the row below.
 *
 * The supplied mascots are shown as an overlapping crew stack on the right,
 * so the card reads as "one engine, every agent" rather than a generic banner.
 * The three steps reuse the chip grammar from the detectors but sit on a
 * darkened inset so they stay legible on orange.
 */
function LuminaCard() {
  return (
    <div className="group/agent-card relative mx-auto w-full max-w-[640px] pt-3">
      {/* Overlapping floating top comic pill (inspired by Belajar reference) */}
      <div className="pointer-events-none relative z-20 -mb-3.5 flex justify-center">
        <span className="comic-sticker inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-4 py-1 font-black text-[#181412] text-[10px] uppercase tracking-[0.12em]">
          <span
            aria-hidden
            className="size-1.5 rounded-full border border-[#181412] bg-white"
          />
          Orkestrator Deterministik
          <span
            aria-hidden
            className="size-1.5 rounded-full border border-[#181412] bg-white"
          />
        </span>
      </div>

      <Card
        data-agent="lumina"
        className="comic-agent-card comic-agent-card-lift relative gap-0 overflow-hidden py-0 ring-0"
      >
        <div
          aria-hidden
          className="comic-checker-strip h-[8px] w-full border-[#181412] border-b-2"
        />
        <div
          className={cn(
            "relative overflow-hidden pt-2",
            COMMANDER_COMIC_THEME.banner,
          )}
        >
          {/* Corner rivets */}
          <span
            aria-hidden
            className="comic-rivet absolute top-2.5 left-2.5 z-10"
          />
          <span
            aria-hidden
            className="comic-rivet absolute top-2.5 right-2.5 z-10"
          />
          <span
            aria-hidden
            className="comic-rivet absolute bottom-2.5 left-2.5 z-10"
          />
          <span
            aria-hidden
            className="comic-rivet absolute right-2.5 bottom-2.5 z-10"
          />

          <CardHeader className="relative z-10 flex flex-row items-center gap-3.5 px-5 pt-3 pb-3.5">
            <span className="comic-portrait-tile relative grid size-13 shrink-0 place-items-center bg-[#fffdf9]">
              <LuminaLogo variant="mark" className="size-9.5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="comic-3d-header-white font-black text-[20px] uppercase leading-tight tracking-[0.01em]">
                  Lumina
                </CardTitle>
                <Badge
                  variant="outline"
                  className="h-auto rounded-[8px] border-2 border-[#181412] bg-[#ffd426] px-2 py-0.5 font-mono text-[8.5px] font-black text-[#181412] uppercase tracking-[0.1em] shadow-[2px_2px_0_#181412]"
                >
                  Orkestrator
                </Badge>
              </div>
              <p className="mt-1 text-[11.5px] font-bold text-white/95 leading-snug drop-shadow-[0_1px_0_rgba(24,20,18,0.45)]">
                Satu engine deterministik yang menjalankan seluruh agen.
              </p>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex -space-x-1.5">
                  {CREW_SEQUENCE.map((agent) => (
                    <span
                      key={agent}
                      className="flex size-6 items-center justify-center overflow-hidden rounded-full border-2 border-[#181412] bg-[#fffdf9] shadow-[1.5px_1.5px_0_#181412]"
                    >
                      <AgentFace agent={agent} size={24} />
                    </span>
                  ))}
                </div>
                <span className="rounded-[6px] border border-[#181412] bg-[#181412] px-1.5 py-0.5 font-mono text-[8px] font-black text-[#ffd426] uppercase tracking-[0.12em] leading-none">
                  {String(CREW_SEQUENCE.length).padStart(2, "0")} agen
                </span>
              </div>
            </div>

            {/* Animated retro-comic Command Radar SVG */}
            <div className="hidden shrink-0 sm:block">
              <LuminaCommandRadarArt className="comic-bob h-[74px] w-[120px]" />
            </div>
          </CardHeader>
        </div>

        <CardContent className="comic-grid-paper relative border-[#181412] border-t-2 px-4 py-2.5">
          <ol className="flex list-none flex-wrap items-center justify-center gap-x-1.5 gap-y-1.5">
            {LUMINA_STEPS.map((step, index) => (
              <li key={step} className="flex items-center gap-1.5">
                <span className="flex items-center gap-1.5 rounded-[9px] border-2 border-[#181412] bg-[#fffdf9] px-2.5 py-1 shadow-[2px_2px_0_#181412]">
                  <span className="grid size-4.5 place-items-center rounded-[5px] bg-[#181412] font-mono text-[8.5px] font-black text-[#ffd426] tabular-nums leading-none">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[10.5px] font-extrabold text-[#181412] leading-none">
                    {step}
                  </span>
                </span>
                {index < LUMINA_STEPS.length - 1 ? (
                  <span
                    aria-hidden
                    className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-[#181412] bg-[#f05a1a] text-white shadow-[1.5px_1.5px_0_#181412]"
                  >
                    <ArrowRight strokeWidth={2.8} className="size-2.5" />
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}

/** Per-agent pip fill count for visual 5-dot comic meter (matches Simulasi mission cards). */
const AGENT_METER_PIPS: Record<DetectorAgent, number> = {
  message: 5,
  link: 5,
  identity: 4,
  conversation: 4,
  job: 4,
  marketplace: 4,
  qris: 5,
  evidence: 3,
  email: 4,
  injection: 4,
};

function AgentLane({
  agent,
  index,
  selected,
  recommended = false,
  onSelect,
}: {
  agent: DetectorAgent;
  index: number;
  selected: boolean;
  recommended?: boolean;
  onSelect: (agent: DetectorAgent) => void;
}) {
  const { label } = STAGE_LABEL[agent];
  const display = AGENT_DISPLAY_NAME[agent];
  const mechanisms = AGENT_MECHANISM[agent];
  const theme = AGENT_COMIC_THEME[agent];
  const reducedMotion = useReducedMotion();
  const pipCount = AGENT_METER_PIPS[agent] ?? 4;
  const orderCode = String(index + 1).padStart(2, "0");

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className="group/agent relative flex h-full flex-1 cursor-pointer flex-col"
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      transition={{
        delay: reducedMotion ? 0 : Math.min(index, 8) * 0.045,
        duration: 0.32,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <span
        aria-hidden
        className={cn(
          "absolute -top-[7px] left-1/2 z-20 grid size-3.5 -translate-x-1/2 place-items-center rounded-full border-2 border-[#181412]",
          selected
            ? "bg-[#ef4423]"
            : recommended
              ? "bg-[#ffd426]"
              : "bg-[#fffdf9]",
        )}
      />
      <Card
        data-agent={agent}
        data-selected={selected ? "true" : undefined}
        data-recommended={recommended ? "true" : undefined}
        className={cn(
          "comic-agent-card comic-agent-card-lift relative z-10 flex h-full flex-1 flex-col gap-0 overflow-hidden py-0 ring-0",
          selected &&
            "-translate-y-1 ring-3 ring-[#ef4423] shadow-[6px_6px_0_#181412]",
          !selected &&
            recommended &&
            "ring-3 ring-[#ffd426] shadow-[5px_5px_0_#181412]",
        )}
      >
        {/* Top racing / status accent strip: only the meaningful status
            tapes render; the plain swatch strip read as a stray edge. */}
        {selected || recommended ? (
          <div
            aria-hidden
            className={cn(
              "h-[7px] w-full border-[#181412] border-b-2",
              selected ? "comic-checker-strip" : "comic-hazard-strip",
            )}
          />
        ) : null}

        {/* Illustrated Halftone Comic Art Stage (matching Simulasi Misi cards!) */}
        <div
          className={cn(
            "relative overflow-hidden border-[#181412] border-b-2 px-3 pt-2.5 pb-2.5",
            recommended ? "comic-blueprint-panel" : theme.banner,
          )}
        >
          {/* Corner rivets */}
          <span
            aria-hidden
            className="comic-rivet absolute top-1.5 left-1.5 z-10 size-[6px]!"
          />
          <span
            aria-hidden
            className="comic-rivet absolute top-1.5 right-1.5 z-10 size-[6px]!"
          />
          {/* Soft sunburst rays on hover or selected */}
          <div
            aria-hidden
            className={cn(
              "comic-sunburst-rays pointer-events-none absolute -inset-10 opacity-0 transition-opacity duration-300 group-hover/agent:opacity-80",
              selected && "opacity-90",
            )}
          />
          {/* Top comic pill stamps */}
          <div className="relative z-10 flex items-center justify-between gap-1">
            <span className="rounded-[7px] border-2 border-[#181412] bg-[#181412] px-1.5 py-0.5 font-mono text-[8.5px] font-black text-[#ffd426] uppercase tabular-nums leading-none shadow-[1.5px_1.5px_0_rgba(24,20,18,0.4)]">
              AGEN {orderCode}
            </span>
            <span
              className={cn(
                "rounded-[7px] border-2 border-[#181412] px-1.5 py-0.5 font-mono text-[7px] font-black uppercase tracking-[0.08em] leading-none shadow-[1.5px_1.5px_0_#181412]",
                selected
                  ? "bg-[#ef4423] text-white"
                  : recommended
                    ? "bg-[#ffd426] text-[#181412]"
                    : "bg-[#fffdf9] text-[#181412]",
              )}
            >
              {selected ? "Aktif" : recommended ? "Rekomendasi" : "Detektor"}
            </span>
          </div>

          {/* Center Illustrated Comic SVG Scene + Overlapping Mascot Tile */}
          <div className="relative z-10 mt-2 flex items-center justify-between gap-1">
            <span className="comic-portrait-tile relative size-11 shrink-0 overflow-hidden bg-[#fffdf9]">
              <AgentFace agent={agent} size={44} />
            </span>
            <div className="relative flex flex-1 items-center justify-end">
              <AgentSceneArt
                agent={agent}
                className="comic-bob h-[68px] w-[104px] transition-transform duration-300 group-hover/agent:scale-108"
              />
            </div>
          </div>

          {/* Bold 3D Extruded Comic Agent Name + Giant Index Numeral */}
          <div className="relative z-10 mt-1 flex items-end justify-between gap-1">
            <CardTitle
              className={cn(
                "min-w-0 truncate font-black text-[18px] leading-none tracking-[-0.02em]",
                !recommended && theme.darkText
                  ? "comic-3d-header-gold"
                  : "comic-3d-header-white",
              )}
            >
              {display}
            </CardTitle>
            <span
              aria-hidden
              className={cn(
                "comic-3d-num shrink-0 font-black text-[17px] leading-none tabular-nums",
                !recommended && theme.darkText
                  ? "text-white"
                  : "text-[#ffd426]",
              )}
            >
              {orderCode}
            </span>
          </div>
        </div>

        {/* Rich Non-Plain Comic Grid Paper Body */}
        <div className="comic-grid-paper relative flex flex-1 flex-col">
          <div className="flex-1 px-3 py-2.5">
            {/* Category label + 5-pip comic meter (matching Simulasi Misi cards!) */}
            <div className="flex items-center justify-between gap-1.5">
              <span className="truncate font-mono text-[8px] font-black text-[#5c534c] uppercase tracking-[0.06em]">
                {label}
              </span>
              <span
                aria-hidden
                className="flex shrink-0 items-center gap-[3px]"
              >
                {Array.from({ length: 5 }).map((_, pipIndex) => (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: static 5-pip power meter
                    key={pipIndex}
                    className={cn(
                      "size-[7px] rounded-full border-[1.5px] border-[#181412]",
                      pipIndex < pipCount ? theme.swatch : "bg-[#fffdf9]",
                    )}
                  />
                ))}
              </span>
            </div>

            {/* Bordered 3-Column Comic Stat Capsule (like Simulasi & Podium cards!) */}
            <div className="mt-2 grid grid-cols-3 divide-x divide-[#181412]/25 rounded-[9px] border-2 border-[#181412] bg-[#fffdf9] py-1 text-center shadow-[1.5px_1.5px_0_#181412]">
              <div className="px-1">
                <span className="block font-mono text-[9.5px] font-black text-[#181412] tabular-nums leading-tight">
                  {String(mechanisms.length).padStart(2, "0")}
                </span>
                <span className="block font-mono text-[6.5px] font-bold text-[#5c534c] uppercase leading-tight">
                  Aturan
                </span>
              </div>
              <div className="px-1">
                <span className="block font-mono text-[9.5px] font-black text-[#181412] tabular-nums leading-tight">
                  #{orderCode}
                </span>
                <span className="block font-mono text-[6.5px] font-bold text-[#5c534c] uppercase leading-tight">
                  Jalur
                </span>
              </div>
              <div className="px-1">
                <span className="block font-mono text-[9.5px] font-black text-[#15803d] leading-tight">
                  ON
                </span>
                <span className="block font-mono text-[6.5px] font-bold text-[#5c534c] uppercase leading-tight">
                  Lokal
                </span>
              </div>
            </div>

            {/* Mechanisms list with crisp comic square pips */}
            <ul
              aria-label={`Mekanisme ${display}`}
              className="mt-2.5 list-none space-y-1.5"
            >
              {mechanisms.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-1.5 rounded-[7px] border border-[#181412]/15 bg-[#fffdf9]/90 px-2 py-1"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "mt-[3px] size-[6px] shrink-0 rounded-[2px] border border-[#181412]",
                      theme.swatch,
                    )}
                  />
                  <span className="text-[10px] font-extrabold text-[#181412] leading-snug">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Chunky Comic Footer with Square Arrow Button (matching Image 5 & 7!) */}
          <div className="mt-auto flex items-center justify-between border-[#181412] border-t-2 bg-[#fcf6e8] px-3 py-2">
            <span
              className={cn(
                "font-mono text-[8px] font-black uppercase tracking-[0.1em]",
                selected ? "text-[#ef4423]" : "text-[#181412]",
              )}
            >
              {selected ? "Sedang ditampilkan" : "Buka detail"}
            </span>
            <span
              aria-hidden
              className={cn(
                "grid size-6 place-items-center rounded-[8px] border-2 border-[#181412] shadow-[2px_2px_0_#181412] transition-all duration-200 group-hover/agent:-translate-y-0.5",
                selected
                  ? "bg-[#ef4423] text-white"
                  : "bg-[#ffd426] text-[#181412] group-hover/agent:bg-[#181412] group-hover/agent:text-[#ffd426]",
              )}
            >
              <ArrowRight
                strokeWidth={2.7}
                className="size-3 transition-transform duration-200 group-hover/agent:translate-x-0.5"
              />
            </span>
          </div>
        </div>
      </Card>

      {/*
       * Selecting a lane is a real action: it swaps the right pane to that
       * agent's full brief. An overlay button keeps the whole card clickable
       * without nesting a button around headings and paragraphs.
       */}
      <Button
        type="button"
        variant="ghost"
        aria-label={`Lihat detail ${display}`}
        aria-pressed={selected}
        onClick={() => onSelect(agent)}
        className="absolute inset-0 z-20 h-full w-full cursor-pointer rounded-[16px] p-0 opacity-0 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[#181412]"
      />
    </motion.div>
  );
}

/**
 * The pipeline's output: one deterministic score, not a sixth agent.
 *
 * Styled like the bold checkered Podium Championship base (Images 1 & 6):
 * dark halftone plate, corner rivets, extruded 3D 0–100 readout, and a
 * checkered racing finish bar underneath.
 */
function ScoreNode() {
  return (
    <div className="mt-0.5 flex justify-center">
      <div className="relative mx-auto w-full max-w-[640px]">
        <div className="comic-agent-card comic-agent-card-lift relative overflow-hidden">
          <div
            aria-hidden
            className="comic-hazard-strip h-[7px] w-full border-[#181412] border-b-2"
          />
          <div className="comic-halftone-slate relative flex items-center gap-3.5 px-5 py-4">
            <span aria-hidden className="comic-rivet absolute top-2 left-2" />
            <span aria-hidden className="comic-rivet absolute top-2 right-2" />
            <span className="comic-bob grid size-11 shrink-0 place-items-center rounded-[12px] border-2 border-[#181412] bg-[#ffd426] text-[#181412] shadow-[3px_3px_0_#181412]">
              <Sparkles aria-hidden strokeWidth={2.3} className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="comic-3d-header-white font-black text-[17px] uppercase leading-none">
                  Skor deterministik
                </p>
                <span className="rounded-full border border-[#ffd426]/60 bg-[#181412] px-2 py-0.5 font-mono text-[8px] font-black text-[#ffd426] uppercase tracking-[0.1em] leading-none">
                  • engine tunggal · tanpa model •
                </span>
              </div>
              {/* The 0–100 axis, drawn as ticks: a range, never a live value. */}
              <div className="mt-2.5 flex items-center gap-2">
                <span className="font-mono text-[8.5px] font-black text-white/80 tabular-nums leading-none">
                  0
                </span>
                <span aria-hidden className="relative h-2.5 flex-1">
                  <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-white/30" />
                  <span className="absolute inset-0 flex items-center justify-between">
                    {Array.from({ length: 11 }).map((_, tick) => (
                      <span
                        // biome-ignore lint/suspicious/noArrayIndexKey: fixed 0–100 tick marks, order never changes
                        key={tick}
                        className={cn(
                          "w-[2px] bg-white/60",
                          tick === 0 || tick === 10
                            ? "h-2.5 bg-[#ffd426]"
                            : "h-1.5",
                        )}
                      />
                    ))}
                  </span>
                </span>
                <span className="font-mono text-[8.5px] font-black text-white/80 tabular-nums leading-none">
                  100
                </span>
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-end border-white/20 border-l-2 pl-4">
              <span className="font-mono text-[7.5px] font-bold text-white/75 uppercase tracking-[0.16em] leading-none">
                Rentang
              </span>
              <span className="comic-3d-score mt-1 font-mono text-[28px] font-black text-[#ffd426] tabular-nums leading-none">
                0–100
              </span>
            </div>
          </div>
          <div
            aria-hidden
            className="comic-checker-strip h-[8px] w-full border-[#181412] border-y-2"
          />
          <div className="relative flex items-center justify-between bg-[#181412] px-4 py-2">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-1.5">
                {CREW_SEQUENCE.map((agent) => (
                  <span
                    key={agent}
                    className="flex size-5 items-center justify-center overflow-hidden rounded-full border-2 border-[#ffd426] bg-[#fffdf9]"
                  >
                    <AgentFace agent={agent} size={20} />
                  </span>
                ))}
              </div>
              <ArrowRight
                aria-hidden
                strokeWidth={2.6}
                className="size-3 text-[#ffd426]"
              />
              <span className="rounded-full border border-[#ffd426] bg-[#ffd426] px-2 py-0.5 font-mono text-[8px] font-black text-[#181412] uppercase tracking-[0.12em]">
                • 1 skor •
              </span>
            </div>
            <span className="font-mono text-[8.5px] font-bold text-[#ffd426]/90 uppercase tracking-[0.12em]">
              {CREW_SEQUENCE.length} agen · 3 langkah
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The lane centres used by the desktop bus; the card grid has four columns. */
const LANES = [0, 1, 2, 3] as const;

/**
 * Column centres for the four-lane grid with its 1.5rem gutter. Using `calc`
 * instead of a guessed percentage keeps every drop on the card's top dot at any
 * container width. `LANE_EDGE` is the centre of the first and last column.
 */
const LANE_EDGE = "calc((100% - 4.5rem) / 8)";
const LANE_EDGE_END = "calc(100% - (100% - 4.5rem) / 8)";
const LANE_MID_1 = "calc(37.5% - 0.1875rem)";
const LANE_MID_2 = "calc(62.5% + 0.1875rem)";

/**
 * A solid rail segment. The diagram is a wiring map, so the connectors are drawn
 * once and stay still: every line visibly joins the node above to the node
 * below, with no marching dots and no broken gaps.
 */
function Rail({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("block w-0.5 bg-brand/60", className)} />
  );
}

/** The horizontal collector shared by the row link. */
function RailBus() {
  return (
    <span aria-hidden className="relative block h-0.5">
      <span
        className="absolute h-0.5 bg-brand/60"
        style={{ left: LANE_EDGE, right: LANE_EDGE }}
      />
    </span>
  );
}

/** Four drops landing on the lane dots, laid out with the card grid. */
function LaneDrops({ height }: { height: string }) {
  return (
    <div className="grid grid-cols-4 gap-6">
      {LANES.map((lane) => (
        <div className="flex justify-center" key={lane}>
          <Rail className={height} />
        </div>
      ))}
    </div>
  );
}

/**
 * The shared collector drawn as an elbow bracket, so the outer lanes peel off
 * the bus on a rounded corner instead of a hard right angle. `down` opens the
 * bus at the top (fan-out); `up` opens it at the bottom (fan-in). The two inner
 * lanes leave through straight drops that meet the bus in a clean tee.
 */
function FanBracket({ direction }: { direction: "down" | "up" }) {
  return (
    <div aria-hidden className="relative h-4">
      <span
        className={cn(
          "absolute inset-y-0 border-brand/60 border-x-2",
          direction === "down"
            ? "rounded-t-[9px] border-t-2"
            : "rounded-b-[9px] border-b-2",
        )}
        style={{ left: LANE_EDGE, right: LANE_EDGE }}
      />
      <span
        className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-brand/60"
        style={{ left: LANE_MID_1 }}
      />
      <span
        className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-brand/60"
        style={{ left: LANE_MID_2 }}
      />
      <span
        className={cn(
          "absolute left-1/2 size-1.5 -translate-x-1/2 rounded-full border-2 border-brand bg-panel",
          direction === "down"
            ? "top-0 -translate-y-1/2"
            : "bottom-0 translate-y-1/2",
        )}
      />
    </div>
  );
}

/**
 * The orchestrator's fan-out: one stem leaves Lumina, the rounded collector
 * spreads it across the four lanes, and four drops land on the detector dots.
 */
function FlowFanOut() {
  return (
    <>
      <div className="flex justify-center py-1 lg:hidden">
        <Rail className="h-8" />
      </div>
      <div aria-hidden className="hidden lg:block">
        <div className="flex justify-center">
          <Rail className="h-4" />
        </div>
        <FanBracket direction="down" />
      </div>
    </>
  );
}

/** A small connector node that rounds off a junction. */
function JunctionNode({ left }: { left: string }) {
  return (
    <span
      className="absolute top-1/2 z-10 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand bg-panel"
      style={{ left }}
    />
  );
}

/**
 * The horizontal collector between the two detector rows. Each lane drops out
 * of the first row, meets the shared bus, and drops again into the row below,
 * so the two rows read as one continuous tree. Nodes cap the junctions so the
 * tee reads as a soft join rather than a bare right angle.
 */
function RowLink() {
  return (
    <div aria-hidden className="relative">
      <LaneDrops height="h-4" />
      <RailBus />
      <LaneDrops height="h-4" />
      <JunctionNode left={LANE_EDGE} />
      <JunctionNode left={LANE_MID_1} />
      <JunctionNode left={LANE_MID_2} />
      <JunctionNode left={LANE_EDGE_END} />
    </div>
  );
}

/**
 * The output side of the tree: the four lanes meet on one rounded collector and
 * a single stem drops into the deterministic score.
 */
function FlowFanIn() {
  return (
    <>
      <div className="flex justify-center py-1 lg:hidden">
        <Rail className="h-8" />
      </div>
      <div aria-hidden className="hidden lg:block">
        <FanBracket direction="up" />
        <div className="flex justify-center">
          <Rail className="h-4" />
        </div>
      </div>
    </>
  );
}
