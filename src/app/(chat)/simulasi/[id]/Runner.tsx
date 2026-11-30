"use client";

import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Coffee,
  FileWarning,
  Flag,
  KeyRound,
  LayoutGrid,
  Lightbulb,
  MessageSquare,
  Pause,
  Play,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Trophy,
  WifiOff,
  Wind,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Mascot } from "@/components/brand/mascot";
import { ChatBubble, ChatSystem } from "@/components/simulasi/chat/chat-bubble";
import {
  ChatComposer,
  ChatQuickReplies,
  ChatTyping,
} from "@/components/simulasi/chat/chat-composer";
import { ChatSurface } from "@/components/simulasi/chat/chat-surface";
import {
  getSimulasiMeta,
  SimulasiSceneArt,
} from "@/components/simulasi/simulasi-illustrations";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";
import type { SimulationContent } from "@/lib/content/schema";
import {
  startSimulationIntrusion,
  submitSimulation,
} from "@/lib/learning/actions";
import type { SimulationSubmission } from "@/lib/learning/validation";
import { messageClock } from "@/lib/simulasi/clock";
import type {
  ScenarioChoice,
  ScenarioNode,
  TacticId,
} from "@/lib/simulasi/types";
import { cn } from "@/lib/utils";

type Message = Extract<ScenarioNode, { type: "message" }>;
type Ending = Extract<ScenarioNode, { type: "ending" }>;
type Mode = "santai" | "tantangan";
type TranscriptEntry =
  | { kind: "message"; node: Message }
  | { kind: "reply"; id: string; text: string };

const CONFETTI_PIECES = [
  { id: "c1", left: "8%", color: "#ffd426", delay: 0.0, rotate: -18 },
  { id: "c2", left: "18%", color: "#ef4423", delay: 0.08, rotate: 24 },
  { id: "c3", left: "29%", color: "#2563eb", delay: 0.14, rotate: -32 },
  { id: "c4", left: "41%", color: "#22c55e", delay: 0.04, rotate: 15 },
  { id: "c5", left: "54%", color: "#ffd426", delay: 0.12, rotate: -22 },
  { id: "c6", left: "66%", color: "#ef4423", delay: 0.06, rotate: 28 },
  { id: "c7", left: "78%", color: "#2563eb", delay: 0.16, rotate: -16 },
  { id: "c8", left: "89%", color: "#22c55e", delay: 0.1, rotate: 20 },
] as const;

function ComicMeter({
  label,
  value,
  max,
  danger,
  start,
  end,
  statusLabel,
}: {
  label: string;
  value: number;
  max: number;
  danger?: boolean;
  start?: string;
  end?: string;
  statusLabel: string;
}) {
  const elevated = value >= 40 && !danger;
  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-[14px] border-2 border-[#181412] bg-[#fffaf0] p-2.5">
      <div className="flex items-center justify-between gap-1.5">
        <span className="font-black text-[#181412] text-[11px] uppercase tracking-[0.04em]">
          {label}
        </span>
        <span
          className={cn(
            "rounded-md border-[1.5px] border-[#181412] px-1.5 py-0.5 font-black text-[9px] uppercase tracking-[0.04em]",
            danger
              ? "bg-[#ef4423] text-white"
              : elevated
                ? "bg-[#ffd426] text-[#181412]"
                : "bg-[#22c55e] text-[#181412]",
          )}
        >
          {statusLabel}
        </span>
      </div>
      <Progress
        value={(value / max) * 100}
        max={100}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.round(value)}
        className={cn(
          "h-3 rounded-full border-2 border-[#181412] bg-white",
          danger
            ? "[&_[data-slot=progress-indicator]]:bg-[#ef4423]"
            : elevated
              ? "[&_[data-slot=progress-indicator]]:bg-[#f59e0b]"
              : "[&_[data-slot=progress-indicator]]:bg-[#22c55e]",
        )}
      />
      <div className="flex items-baseline justify-between gap-2 font-bold text-[#5c534c] text-[10px]">
        <span>{start}</span>
        <span className="tabular font-black text-[#181412]">
          {Math.round(value)}/{max}
        </span>
        <span>{end}</span>
      </div>
    </div>
  );
}

export function Runner({
  content,
  persist = true,
}: {
  content: SimulationContent;
  persist?: boolean;
}) {
  const {
    scenario,
    mission: MISSION,
    tactics: TACTICS,
    permissions: PERMISSIONS,
    reportArtifacts: REPORT_ARTIFACTS,
  } = content;
  const themeMeta = getSimulasiMeta(scenario.scenario.id);
  const defaultEnding = scenario.nodes.find(
    (node): node is Ending => node.type === "ending",
  ) as Ending;
  const [attemptId, setAttemptId] = useState("");
  const intrusionReceipt = useRef<Promise<unknown> | null>(null);
  const [steps, setSteps] = useState<SimulationSubmission["steps"]>([]);
  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [saveError, setSaveError] = useState("");
  const [mode, setMode] = useState<Mode>("santai");
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [activeId, setActiveId] = useState(scenario.start);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [decisions, setDecisions] = useState<ScenarioChoice[]>([]);
  const [panic, setPanic] = useState(scenario.hud.panic.start);
  const [intrusion, setIntrusion] = useState(scenario.hud.intrusion.start);
  const [compromised, setCompromised] = useState(false);
  const [isolated, setIsolated] = useState(false);
  const [breathingUsed, setBreathingUsed] = useState(false);
  const [breathingAt, setBreathingAt] = useState<number | undefined>();
  const [revoked, setRevoked] = useState<string[]>([]);
  const [proof, setProof] = useState<string[]>([]);
  const [unsafeNotice, setUnsafeNotice] = useState(false);
  const [attachmentOpen, setAttachmentOpen] = useState<string[]>([]);
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const active = scenario.nodes.find((node) => node.id === activeId);
  const activeRef = useRef(activeId);
  const pausedRef = useRef(paused);
  const revealClock = useRef<{ id: string; remaining: number } | null>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLHeadingElement>(null);
  const endingRef = useRef<HTMLHeadingElement>(null);
  activeRef.current = activeId;
  pausedRef.current = paused;
  const ended = !!failure || active?.type === "ending";

  const saveResult = useCallback(async () => {
    if (!persist || !ended || !attemptId) return;
    setSaveState("saving");
    try {
      if (failure && intrusionReceipt.current) await intrusionReceipt.current;
      const result = await submitSimulation({
        attemptId,
        scenarioId: scenario.scenario.id,
        mode,
        outcome: failure
          ? "failed"
          : active?.type === "ending"
            ? active.variant
            : "failed",
        steps,
        breathingAt,
      });
      if (result.ok) {
        setSaveState("saved");
        setSaveError("");
      } else {
        setSaveState("error");
        setSaveError(result.error);
      }
    } catch {
      setSaveState("error");
      setSaveError("Hasil belum tersimpan. Coba lagi.");
    }
  }, [
    persist,
    ended,
    attemptId,
    scenario.scenario.id,
    mode,
    failure,
    active,
    steps,
    breathingAt,
  ]);

  useEffect(() => {
    if (persist && ended) void saveResult();
  }, [persist, ended, saveResult]);

  const resultNotice = !persist ? (
    <Alert className="comic-card-sm mb-4 rounded-[16px] bg-[#fff8dc] text-[#181412]">
      <AlertDescription className="font-bold text-[#181412]">
        Latihan pola ini tidak menyimpan hasil. Progres belajar tetap tersimpan
        di akunmu.
      </AlertDescription>
    </Alert>
  ) : (
    <Alert className="comic-card-sm mb-4 rounded-[16px] bg-white text-[#181412]">
      <AlertDescription className="font-bold text-[#181412]">
        {saveState === "saved"
          ? "Hasil simulasi tersimpan di akunmu."
          : saveState === "saving"
            ? "Menyimpan hasil simulasi…"
            : saveError || "Hasil belum tersimpan."}
        {saveState === "error" && (
          <span className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="comic-btn-yellow inline-flex min-h-10 items-center rounded-[11px] px-3.5 font-black text-xs"
              onClick={() => void saveResult()}
            >
              Coba simpan lagi
            </button>
            <Link
              href="/masuk"
              className="comic-btn-blue inline-flex min-h-10 items-center rounded-[11px] px-3.5 font-black text-xs"
            >
              Masuk
            </Link>
          </span>
        )}
      </AlertDescription>
    </Alert>
  );

  const tactics = [
    ...new Set(
      decisions
        .map((choice) => choice.tactic)
        .filter((id): id is TacticId => !!id),
    ),
  ];
  const latest = decisions.at(-1);
  const latestTactic = TACTICS.find((tactic) => tactic.id === latest?.tactic);

  const reveal = useCallback((node: Message) => {
    if (activeRef.current !== node.id || pausedRef.current) return;
    activeRef.current = node.next;
    setTranscript((current) =>
      current.some(
        (item) => item.kind === "message" && item.node.id === node.id,
      )
        ? current
        : [...current, { kind: "message", node }],
    );
    setActiveId(node.next);
  }, []);

  useEffect(() => {
    if (!started || paused || ended || active?.type !== "message") return;
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (revealClock.current?.id !== active.id) {
      revealClock.current = {
        id: active.id,
        remaining: reduced ? 0 : (active.delay_ms ?? 0),
      };
    }
    const startedAt = Date.now();
    const timeout = window.setTimeout(
      () => reveal(active),
      revealClock.current.remaining,
    );
    return () => {
      window.clearTimeout(timeout);
      if (revealClock.current?.id === active.id) {
        revealClock.current.remaining = Math.max(
          0,
          revealClock.current.remaining - (Date.now() - startedAt),
        );
      }
    };
  }, [active, ended, paused, reveal, started]);

  useEffect(() => {
    if (
      !started ||
      paused ||
      ended ||
      mode !== "tantangan" ||
      !compromised ||
      isolated
    )
      return;
    const interval = window.setInterval(
      () =>
        setIntrusion((current) =>
          Math.min(
            scenario.hud.intrusion.max,
            current + scenario.hud.intrusion.rate_per_second,
          ),
        ),
      1000,
    );
    return () => window.clearInterval(interval);
  }, [
    started,
    paused,
    ended,
    mode,
    compromised,
    isolated,
    scenario.hud.intrusion.max,
    scenario.hud.intrusion.rate_per_second,
  ]);

  useEffect(() => {
    if (started && !ended && intrusion >= scenario.hud.intrusion.max)
      setFailure(scenario.hud.intrusion.fail_message);
  }, [
    started,
    ended,
    intrusion,
    scenario.hud.intrusion.max,
    scenario.hud.intrusion.fail_message,
  ]);

  useEffect(() => {
    if (!started || ended) return;
    function onVisibility() {
      if (document.hidden) {
        pausedRef.current = true;
        setPaused(true);
      }
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [started, ended]);

  useEffect(() => {
    if (transcript.length && transcriptRef.current)
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
  }, [transcript]);

  useEffect(() => {
    if (!started) return;
    if (ended) endingRef.current?.focus();
    else if (active?.type === "choice" || active?.type === "tool_task")
      promptRef.current?.focus();
  }, [active?.type, ended, started]);

  function choose(choice: ScenarioChoice) {
    if (
      paused ||
      ended ||
      active?.type !== "choice" ||
      activeRef.current !== active.id
    )
      return;
    setSteps((current) => [
      ...current,
      { nodeId: active.id, choiceIndex: active.choices.indexOf(choice) },
    ]);
    activeRef.current = choice.next;
    setTranscript((current) => [
      ...current,
      { kind: "reply", id: active.id, text: choice.label },
    ]);
    setDecisions((current) => [...current, choice]);
    if (choice.compromisesDevice) {
      if (persist && mode === "tantangan" && !intrusionReceipt.current) {
        intrusionReceipt.current = startSimulationIntrusion({
          attemptId,
          scenarioId: scenario.scenario.id,
        }).catch(() => undefined);
      }
      setCompromised(true);
    }
    const nextPanic = Math.min(
      scenario.hud.panic.max,
      panic + (choice.panic ?? 0),
    );
    setPanic(nextPanic);
    if (nextPanic >= scenario.hud.panic.fail_at) {
      setFailure(scenario.hud.panic.fail_message);
      return;
    }
    setActiveId(choice.next);
  }

  function advance(next: string) {
    if (!paused && !ended) {
      if (active?.type === "tool_task")
        setSteps((current) => [...current, { nodeId: active.id }]);
      activeRef.current = next;
      setActiveId(next);
    }
  }

  function reset() {
    intrusionReceipt.current = null;
    setAttemptId("");
    setSteps([]);
    setSaveState("idle");
    setSaveError("");
    activeRef.current = scenario.start;
    pausedRef.current = false;
    revealClock.current = null;
    setStarted(false);
    setPaused(false);
    setActiveId(scenario.start);
    setTranscript([]);
    setDecisions([]);
    setPanic(scenario.hud.panic.start);
    setIntrusion(scenario.hud.intrusion.start);
    setCompromised(false);
    setIsolated(false);
    setBreathingUsed(false);
    setBreathingAt(undefined);
    setRevoked([]);
    setProof([]);
    setUnsafeNotice(false);
    setAttachmentOpen([]);
    setCollectionOpen(false);
    setFailure(null);
  }

  function toggle(list: string[], value: string) {
    return list.includes(value)
      ? list.filter((item) => item !== value)
      : [...list, value];
  }

  const tacticCards = tactics.length
    ? TACTICS.filter((tactic) => tactics.includes(tactic.id))
    : [];

  const collection = (
    <Collapsible open={collectionOpen} onOpenChange={setCollectionOpen}>
      <CollapsibleTrigger asChild>
        <button
          type="button"
          data-pressable
          className="comic-btn-white flex h-11 w-full items-center justify-between rounded-[14px] px-3.5 font-black text-[#181412] text-xs"
        >
          <span className="flex min-w-0 items-center gap-2">
            <Flag
              aria-hidden="true"
              className="size-4 shrink-0 text-[#ef4423]"
            />
            <span className="truncate">
              Pola penipuan · {tactics.length} ditemukan
            </span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-4 shrink-0 text-[#181412] transition-transform",
              collectionOpen && "rotate-180",
            )}
          />
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2.5 flex flex-col gap-2.5">
        {tacticCards.length ? (
          tacticCards.map((tactic) => (
            <div
              key={tactic.id}
              className="comic-card-sm rounded-[14px] bg-[#fff8dc] p-3.5"
            >
              <p className="font-black text-[#181412] text-sm">{tactic.name}</p>
              <p className="mt-0.5 font-bold text-[#d42b08] text-xs italic">
                “{tactic.quote}”
              </p>
              <p className="mt-1.5 font-medium text-[#3a312a] text-xs leading-relaxed">
                {tactic.lesson}
              </p>
            </div>
          ))
        ) : (
          <p className="rounded-[14px] border-2 border-[#181412]/30 border-dashed bg-[#fffaf0] p-3.5 font-bold text-[#6b6158] text-xs">
            Pola yang kamu temukan akan muncul di sini.
          </p>
        )}
      </CollapsibleContent>
    </Collapsible>
  );

  // =========================================================================
  // STAGE 1: RETRO-COMIC MISSION BRIEFING
  // =========================================================================
  if (!started)
    return (
      <div className="comic-scope grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
        <div className="flex min-w-0 flex-col gap-5">
          <header className="comic-card overflow-hidden rounded-[24px] bg-white">
            <div
              aria-hidden="true"
              className="comic-checker-strip h-3 w-full"
            />
            <div className="comic-inset-header comic-blueprint-panel relative border-[#181412] border-b-[2.5px] px-5 py-6 text-white sm:px-7">
              <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,1fr)_185px]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="comic-sticker inline-flex items-center gap-1.5 rounded-full bg-[#ffd426] px-3 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-[0.05em]">
                      <ShieldCheck aria-hidden="true" className="size-3.5" />
                      {persist
                        ? `Misi · Level ${scenario.scenario.level}`
                        : `Latihan modul ${content.moduleNo ?? ""}`.trim()}
                    </span>
                    <span className="comic-sticker rounded-full bg-white px-2.5 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-[0.05em]">
                      {persist ? "Fiktif" : "Latihan"}
                    </span>
                    <span className="comic-sticker rounded-full bg-[#181412] px-2.5 py-1 font-black text-[#ffd426] text-[10px] uppercase tracking-[0.06em]">
                      {themeMeta.stamp}
                    </span>
                  </div>
                  <h1 className="comic-title-pop mt-3 font-black text-2xl text-white leading-tight tracking-tight sm:text-[32px]">
                    {MISSION.title}
                  </h1>
                  <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-extrabold text-[#fff8dc] text-xs">
                    <span>{MISSION.duration}</span>
                    <span aria-hidden="true">·</span>
                    <span>{MISSION.chapters.length} babak</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {
                        scenario.nodes.filter((node) => node.type === "ending")
                          .length
                      }{" "}
                      kemungkinan akhir
                    </span>
                  </p>
                </div>

                <div className="comic-card-sm mx-auto flex aspect-[220/148] w-full max-w-[195px] items-center justify-center rounded-[16px] bg-[#fffaf0] p-2.5">
                  <SimulasiSceneArt
                    scenarioId={scenario.scenario.id}
                    className="comic-bob h-full w-full"
                  />
                </div>
              </div>
            </div>

            {!persist && (
              <div className="border-[#181412] border-b-2 bg-[#fff8dc] px-5 py-3.5 sm:px-7">
                <p className="flex items-center gap-2 font-black text-[#181412] text-xs uppercase tracking-[0.04em]">
                  <ShieldCheck
                    aria-hidden="true"
                    className="size-4 text-[#2563eb]"
                  />
                  Latihan dari modul
                </p>
                <p className="mt-1 font-semibold text-[#3a312a] text-xs">
                  Ini latihan keputusan dari modul yang sudah kamu selesaikan.
                  Hasilnya tidak disimpan sebagai misi.
                </p>
              </div>
            )}

            <div className="flex flex-col gap-5 bg-white p-5 sm:p-7">
              <div>
                <p className="font-black text-[#2563eb] text-[11px] uppercase tracking-[0.1em]">
                  Briefing misi
                </p>
                <h2 className="mt-1 font-black text-[#181412] text-xl">
                  Siap jadi pemeran utama?
                </h2>
                <p className="mt-2 font-medium text-[#3a312a] text-sm leading-relaxed">
                  <strong className="font-black text-[#181412]">
                    {MISSION.role}
                  </strong>{" "}
                  · {MISSION.context}
                </p>
              </div>

              <div className="rounded-[16px] border-2 border-[#181412] bg-[#fff8dc] px-4 py-3.5 shadow-[3px_3px_0_#181412]">
                <p className="font-black text-[#d42b08] text-xs uppercase tracking-[0.06em]">
                  Tujuan misi
                </p>
                <p className="mt-1 font-bold text-[#181412] text-sm leading-relaxed">
                  {MISSION.objective}
                </p>
              </div>

              <div>
                <h2 className="font-black text-[#181412] text-[15px]">
                  Pilih cara bermain
                </h2>
                <p className="mt-0.5 font-semibold text-[#6b6158] text-xs">
                  Bisa diubah sebelum misi dimulai.
                </p>
                <fieldset className="mt-3 grid gap-3 sm:grid-cols-2">
                  <legend className="sr-only">Pilih cara bermain</legend>
                  <button
                    type="button"
                    data-pressable
                    aria-pressed={mode === "santai"}
                    data-mode="santai"
                    className={cn(
                      "flex items-center gap-3 rounded-[16px] p-4 text-left transition-all",
                      mode === "santai"
                        ? "comic-btn-yellow"
                        : "comic-btn-white",
                    )}
                    onClick={() => setMode("santai")}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-[11px] border-2 border-[#181412] bg-white text-[#181412]">
                      <Coffee aria-hidden="true" className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-black text-[#181412] text-sm">
                        Santai
                      </span>
                      <span className="mt-0.5 block font-semibold text-[#3a312a] text-xs">
                        Tanpa tekanan waktu otomatis
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    data-pressable
                    aria-pressed={mode === "tantangan"}
                    data-mode="tantangan"
                    className={cn(
                      "flex items-center gap-3 rounded-[16px] p-4 text-left transition-all",
                      mode === "tantangan"
                        ? "comic-btn-yellow"
                        : "comic-btn-white",
                    )}
                    onClick={() => setMode("tantangan")}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-[11px] border-2 border-[#181412] bg-[#ef4423] text-white">
                      <Zap aria-hidden="true" className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-black text-[#181412] text-sm">
                        Tantangan
                      </span>
                      <span className="mt-0.5 block font-semibold text-[#3a312a] text-xs">
                        Tekanan naik jika akses aplikasi terbuka
                      </span>
                    </span>
                  </button>
                </fieldset>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-[#181412]/15 border-t-2 pt-5">
                <button
                  type="button"
                  data-pressable
                  className="comic-btn-red inline-flex h-12 items-center gap-2 rounded-[14px] px-6 font-black text-sm"
                  onClick={() => {
                    setAttemptId(crypto.randomUUID());
                    setStarted(true);
                  }}
                >
                  {persist ? "Mulai misi" : "Mulai latihan"}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </button>
                <Link
                  href={
                    content.moduleNo
                      ? `/belajar/${content.moduleNo}`
                      : "/belajar"
                  }
                  data-pressable
                  className="comic-btn-white inline-flex h-12 items-center gap-2 rounded-[14px] px-5 font-black text-sm"
                >
                  <BookOpen aria-hidden="true" className="size-4" />
                  Pelajari polanya dulu
                </Link>
              </div>

              <p className="font-semibold text-[#6b6158] text-xs">
                Semua pesan dan alat di sini fiktif. Latihan tidak mengubah
                perangkat atau mengirim laporan ke mana pun.
              </p>
            </div>
          </header>
        </div>

        <aside
          aria-label="Ringkasan briefing"
          className="flex flex-col gap-4 lg:sticky lg:top-0"
        >
          <section className="comic-card overflow-hidden rounded-[22px] bg-white">
            <div className="border-[#181412] border-b-[2.5px] bg-[#181412] px-4 py-3">
              <h2 className="font-black text-[#ffd426] text-[12px] uppercase tracking-[0.1em]">
                Ringkasan misi
              </h2>
            </div>
            <div className="p-4">
              <dl className="grid grid-cols-3 gap-2">
                {[
                  ["Babak", MISSION.chapters.length],
                  [
                    "Akhir",
                    scenario.nodes.filter((node) => node.type === "ending")
                      .length,
                  ],
                  ["Menit", "3–5"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex flex-col items-center rounded-[12px] border-2 border-[#181412] bg-[#fffaf0] py-2"
                  >
                    <dt className="order-2 mt-0.5 font-extrabold text-[#6b6158] text-[9.5px] uppercase leading-none">
                      {label}
                    </dt>
                    <dd className="order-1 tabular font-black text-[#181412] text-base">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 font-medium text-[#5c534c] text-xs leading-relaxed">
                Pilihanmu mengubah meter panik dan akses asing. Penilaian
                mengikuti aturan skenario, bukan model.
              </p>
            </div>
          </section>

          <section className="comic-card overflow-hidden rounded-[22px] bg-white">
            <div className="comic-inset-header comic-halftone-yellow border-[#181412] border-b-2 px-4 py-2.5">
              <h2 className="font-black text-[#181412] text-[12px] uppercase tracking-[0.06em]">
                Cara dinilai
              </h2>
            </div>
            <ul className="flex flex-col gap-2 p-4 font-semibold text-[#3a312a] text-xs leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="mt-1 size-2 shrink-0 rounded-full bg-[#ef4423]" />
                <span>Setiap pilihan punya konsekuensi tetap pada cerita.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 size-2 shrink-0 rounded-full bg-[#2563eb]" />
                <span>
                  Meter panik dan akses asing bergerak dari keputusanmu, bukan
                  tebakan.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 size-2 shrink-0 rounded-full bg-[#22c55e]" />
                <span>
                  Bukti yang dibagikan harus aman; kode rahasia ditolak.
                </span>
              </li>
            </ul>
          </section>

          <section className="comic-card-sm flex items-start gap-3 rounded-[18px] bg-[#fff8dc] p-3.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-[12px] border-2 border-[#181412] bg-white">
              <Mascot className="size-8" />
            </span>
            <div className="min-w-0">
              <p className="font-black text-[#181412] text-[11.5px] leading-tight">
                Latihan, bukan pemindaian perangkat
              </p>
              <p className="mt-1 font-medium text-[#4a3728] text-[10.5px] leading-snug">
                Semua pesan, lampiran, dan alat di sini fiktif. Latihan tidak
                mengubah perangkat atau mengirim laporan ke mana pun.
              </p>
            </div>
          </section>
        </aside>
      </div>
    );

  if (!active)
    return (
      <Alert variant="destructive" data-tone="danger">
        <AlertTitle>Skenario tidak tersedia</AlertTitle>
      </Alert>
    );

  // =========================================================================
  // STAGE 3: CELEBRATORY COMIC DEBRIEF & OUTCOME STAMP
  // =========================================================================
  if (ended) {
    const ending = active.type === "ending" ? active : defaultEnding;
    const emergency = Boolean(failure) || ending.variant === "compromised";
    const isSuccess = !failure && ending.variant === "success";
    const safeSteps = decisions.filter((choice) => choice.verdict === "benar");
    const riskySteps = decisions.filter((choice) => choice.verdict === "salah");
    const proofItems = REPORT_ARTIFACTS.filter((item) =>
      proof.includes(item.id),
    );

    const bannerStyle = emergency
      ? "comic-halftone-red text-white"
      : isSuccess
        ? "comic-halftone-green text-[#181412]"
        : "comic-halftone-yellow text-[#181412]";

    const stampText = failure
      ? "JALUR BERHENTI"
      : isSuccess
        ? "MISI AMAN!"
        : ending.variant === "recovery"
          ? "KENDALI PULIH"
          : "DARURAT AKUN";

    return (
      <div className="comic-scope">
        {resultNotice}
        <div
          className="flex flex-col gap-5"
          data-outcome={failure ? "failure" : ending.variant}
        >
          <header className="comic-card relative overflow-hidden rounded-[24px] bg-white">
            <div
              aria-hidden="true"
              className="comic-checker-strip h-3 w-full"
            />
            <div
              className={cn(
                "comic-inset-header relative overflow-hidden px-5 py-6 sm:px-7 sm:py-7",
                bannerStyle,
              )}
            >
              {/* Confetti celebration burst for safe mission completion */}
              {isSuccess && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  {CONFETTI_PIECES.map((piece) => (
                    <motion.span
                      key={piece.id}
                      initial={{ y: -24, opacity: 0, rotate: piece.rotate }}
                      animate={{
                        y: [0, 75, 130],
                        opacity: [1, 1, 0],
                        rotate: piece.rotate * 3,
                      }}
                      transition={{
                        duration: 1.5,
                        delay: piece.delay,
                        ease: "easeOut",
                      }}
                      style={{
                        left: piece.left,
                        backgroundColor: piece.color,
                      }}
                      className="absolute top-0 h-3.5 w-2.5 rounded-[3px] border border-[#181412]"
                    />
                  ))}
                </div>
              )}

              <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="comic-sticker rounded-full bg-[#181412] px-3 py-1 font-black text-[#ffd426] text-[10.5px] uppercase tracking-[0.06em]">
                      {failure
                        ? persist
                          ? "Misi dihentikan"
                          : "Latihan dihentikan"
                        : persist
                          ? "Misi selesai"
                          : "Latihan selesai"}
                    </span>
                    <span
                      className={cn(
                        "comic-sticker rounded-full px-3 py-1 font-black text-[10.5px] uppercase tracking-[0.05em]",
                        emergency
                          ? "bg-white text-[#b91c1c]"
                          : "bg-white text-[#181412]",
                      )}
                    >
                      {failure
                        ? "Jalur berhenti"
                        : ending.variant === "success"
                          ? "Kamu aman"
                          : ending.variant === "recovery"
                            ? "Awal pemulihan"
                            : "Akun perlu diamankan"}
                    </span>
                  </div>

                  <h1
                    ref={endingRef}
                    tabIndex={-1}
                    className={cn(
                      "mt-3 font-black text-2xl leading-tight tracking-tight outline-none sm:text-[32px]",
                      emergency
                        ? "comic-title-pop text-white"
                        : "text-[#181412]",
                    )}
                  >
                    {failure ? "Berhenti dan ambil langkah aman" : ending.title}
                  </h1>
                  <p
                    className={cn(
                      "mt-2 max-w-2xl font-semibold text-sm leading-relaxed",
                      emergency ? "text-white/95" : "text-[#2c2520]",
                    )}
                  >
                    {failure ?? ending.text}
                  </p>
                </div>

                {/* Mascot + Rotated Comic Stamp */}
                <div className="flex shrink-0 flex-row items-center gap-3 sm:flex-col">
                  <div className="comic-card-sm grid size-20 place-items-center rounded-[20px] bg-white">
                    <Mascot className="size-14" />
                  </div>
                  <span
                    className={cn(
                      "comic-stamp inline-flex items-center gap-1 rounded-[10px] bg-white px-3 py-1 font-black text-[11px] uppercase tracking-[0.08em]",
                      emergency
                        ? "text-[#d42b08]"
                        : isSuccess
                          ? "text-[#15803d]"
                          : "text-[#b45309]",
                    )}
                  >
                    {isSuccess ? (
                      <Trophy aria-hidden="true" className="size-3.5" />
                    ) : (
                      <Sparkles aria-hidden="true" className="size-3.5" />
                    )}
                    {stampText}
                  </span>
                </div>
              </div>
            </div>
          </header>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
            <div className="flex min-w-0 flex-col gap-5 lg:col-start-1 lg:row-start-1">
              <section className="comic-card flex flex-col gap-5 rounded-[22px] bg-white p-5 sm:p-6">
                {latest?.rationale && (
                  <div className="rounded-[16px] border-2 border-[#181412] bg-[#fff1ed] px-4 py-3.5 shadow-[3px_3px_0_#181412]">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-[9px] border-2 border-[#181412] bg-[#ef4423] text-white">
                        <ShieldAlert aria-hidden="true" className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-black text-[#b91c1c] text-xs uppercase tracking-[0.04em]">
                          {failure
                            ? "Penjelasan pilihan"
                            : latestTactic
                              ? `Pola terakhir: ${latestTactic.name}`
                              : "Penjelasan pilihan terakhir"}
                        </p>
                        <p className="mt-1 font-semibold text-[#181412] text-xs leading-relaxed">
                          {latest.rationale}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <section className="flex flex-col gap-2.5">
                  <h2 className="flex items-center gap-2 font-black text-[#181412] text-base">
                    <span className="comic-num-tile grid size-7 place-items-center rounded-[8px] bg-[#ffd426] text-[#181412]">
                      <Lightbulb aria-hidden="true" className="size-4" />
                    </span>
                    Empat hal untuk diingat
                  </h2>
                  <ol className="mt-1 flex list-none flex-col gap-2 p-0">
                    {ending.debrief.map((line, index) => (
                      <li
                        key={line}
                        className="flex items-start gap-2.5 rounded-[12px] border-2 border-[#181412] bg-[#fffaf0] px-3 py-2.5"
                      >
                        <span className="comic-num-tile grid size-6 shrink-0 place-items-center rounded-[7px] bg-[#2563eb] font-black text-white text-[11px]">
                          {index + 1}
                        </span>
                        <p className="flex-1 font-semibold text-[#181412] text-[13px] leading-snug">
                          {line}
                        </p>
                      </li>
                    ))}
                  </ol>
                </section>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-[16px] border-2 border-[#181412] bg-[#dcfce7] p-3.5 shadow-[3px_3px_0_#181412]">
                    <span className="grid size-8 shrink-0 place-items-center rounded-[10px] border-2 border-[#181412] bg-[#22c55e] text-[#181412]">
                      <CheckCircle2 aria-hidden="true" className="size-4" />
                    </span>
                    <div>
                      <p className="font-black text-[#181412] text-xs uppercase tracking-[0.04em]">
                        Langkah aman
                      </p>
                      <p className="mt-0.5 font-semibold text-[#14532d] text-xs leading-snug">
                        {safeSteps.length} dari {decisions.length} keputusan
                        menjaga kendali akun.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-[16px] border-2 border-[#181412] bg-[#fee2e2] p-3.5 shadow-[3px_3px_0_#181412]">
                    <span className="grid size-8 shrink-0 place-items-center rounded-[10px] border-2 border-[#181412] bg-[#ef4423] text-white">
                      <ShieldAlert aria-hidden="true" className="size-4" />
                    </span>
                    <div>
                      <p className="font-black text-[#181412] text-xs uppercase tracking-[0.04em]">
                        Langkah berisiko
                      </p>
                      <p className="mt-0.5 font-semibold text-[#7f1d1d] text-xs leading-snug">
                        {riskySteps.length} keputusan membuka celah. Pelajari
                        ulang alasannya.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[16px] border-2 border-[#181412] bg-[#fffaf0] p-4">
                  <p className="flex items-center gap-2 font-black text-[#181412] text-xs uppercase tracking-[0.04em]">
                    <FileWarning
                      aria-hidden="true"
                      className="size-4 text-[#2563eb]"
                    />
                    Bukti latihan yang dipilih
                  </p>
                  <div className="mt-2 flex flex-col gap-1.5">
                    {proofItems.length > 0 ? (
                      proofItems.map((item) => (
                        <span
                          key={item.id}
                          className="flex items-center gap-2 font-bold text-[#181412] text-xs"
                        >
                          <CheckCircle2
                            aria-hidden="true"
                            className="size-4 shrink-0 fill-[#22c55e] text-[#181412]"
                          />
                          {item.label}
                        </span>
                      ))
                    ) : (
                      <span className="font-semibold text-[#6b6158] text-xs">
                        Belum ada bukti yang dipilih pada jalur ini.
                      </span>
                    )}
                  </div>
                </div>

                <section className="flex flex-col gap-2.5 border-[#181412]/15 border-t-2 pt-4">
                  <h2 className="font-black text-[#181412] text-base">
                    Jejak keputusan
                  </h2>
                  <div className="flex flex-col gap-2.5">
                    {decisions.map((choice, index) => (
                      <div
                        key={`${index}-${choice.label}`}
                        className="rounded-[14px] border-2 border-[#181412] bg-white p-3.5"
                      >
                        <p className="font-bold text-[#181412] text-xs">
                          <strong
                            className={cn(
                              "font-black uppercase",
                              choice.verdict === "benar"
                                ? "text-[#15803d]"
                                : "text-[#d42b08]",
                            )}
                          >
                            {choice.verdict === "benar"
                              ? "Langkah aman"
                              : "Langkah berisiko"}
                            :
                          </strong>{" "}
                          {choice.label}
                        </p>
                        <p className="mt-1 font-medium text-[#5c534c] text-xs leading-relaxed">
                          {choice.rationale}
                        </p>
                      </div>
                    ))}
                    {decisions.length === 0 && (
                      <p className="font-semibold text-[#6b6158] text-sm">
                        Belum ada keputusan.
                      </p>
                    )}
                  </div>
                </section>
              </section>
            </div>

            <aside
              aria-label="Ringkasan hasil misi"
              className="order-first flex flex-col gap-4 lg:order-none lg:sticky lg:top-0 lg:col-start-2 lg:row-start-1"
            >
              <section className="comic-card overflow-hidden rounded-[22px] bg-white">
                <div className="flex items-center justify-between gap-2 border-[#181412] border-b-[2.5px] bg-[#181412] px-4 py-3">
                  <h2 className="font-black text-[#ffd426] text-[12px] uppercase tracking-[0.1em]">
                    Ringkasan Misi
                  </h2>
                  <span className="rounded-full bg-[#ffd426] px-2.5 py-0.5 font-black text-[#181412] text-[10px]">
                    Level {scenario.scenario.level}
                  </span>
                </div>
                <div className="p-4">
                  <dl className="grid grid-cols-3 gap-2">
                    {[
                      ["Keputusan", decisions.length],
                      ["Pola", tactics.length],
                      ["Bukti", proof.length],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="flex flex-col items-center rounded-[12px] border-2 border-[#181412] bg-[#fffaf0] py-2"
                      >
                        <dt className="order-2 mt-0.5 font-extrabold text-[#6b6158] text-[9.5px] uppercase leading-none">
                          {label}
                        </dt>
                        <dd className="order-1 tabular font-black text-[#181412] text-base">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-3 rounded-[12px] border-2 border-[#181412] bg-[#fff8dc] p-2.5 font-semibold text-[#3a312a] text-[11px] leading-relaxed">
                    {tactics.length > 0
                      ? `Kamu menemukan ${tactics.length} pola dari jalur ini. Coba jalur lain untuk melengkapi koleksi.`
                      : "Belum ada pola yang terkumpul. Coba jalur lain untuk menemukan pola yang bisa dipelajari."}
                  </p>
                </div>
              </section>

              <section className="comic-card overflow-hidden rounded-[22px] bg-white p-4">
                <h2 className="font-black text-[#181412] text-xs uppercase tracking-[0.06em]">
                  Langkah berikutnya
                </h2>
                <div className="mt-3 flex flex-col gap-2.5">
                  {emergency && (
                    <Link
                      href="/komunitas"
                      data-pressable
                      className="comic-btn-red inline-flex h-11 items-center justify-center gap-2 rounded-[13px] font-black text-xs"
                    >
                      <MessageSquare aria-hidden="true" className="size-4" />
                      Diskusikan pola ini
                    </Link>
                  )}
                  <button
                    type="button"
                    data-pressable
                    className={cn(
                      "inline-flex h-11 items-center justify-center gap-2 rounded-[13px] font-black text-xs",
                      emergency ? "comic-btn-white" : "comic-btn-red",
                    )}
                    onClick={reset}
                  >
                    <Shuffle aria-hidden="true" className="size-4" />
                    Coba jalur lain
                  </button>
                  <Link
                    href={
                      content.moduleNo
                        ? `/belajar/${content.moduleNo}`
                        : "/belajar"
                    }
                    data-pressable
                    className="comic-btn-yellow inline-flex h-11 items-center justify-center gap-2 rounded-[13px] font-black text-xs"
                  >
                    <BookOpen aria-hidden="true" className="size-4" />
                    Pelajari pola ini
                  </Link>
                  {!emergency && (
                    <Link
                      href="/komunitas"
                      data-pressable
                      className="comic-btn-white inline-flex h-11 items-center justify-center gap-2 rounded-[13px] font-black text-xs"
                    >
                      <MessageSquare aria-hidden="true" className="size-4" />
                      Diskusikan pola ini
                    </Link>
                  )}
                  <Link
                    href="/simulasi"
                    data-pressable
                    className="comic-btn-dark inline-flex h-11 items-center justify-center gap-2 rounded-[13px] font-black text-xs"
                  >
                    <LayoutGrid aria-hidden="true" className="size-4" />
                    Semua simulasi
                  </Link>
                </div>
                <p className="mt-3 font-medium text-[#6b6158] text-[10.5px] leading-relaxed">
                  Diskusi adalah tempat berbagi pengalaman. Bila kasus sedang
                  berlangsung, hubungi bank atau penyedia akun melalui kanal
                  resmi.
                </p>
                <div className="mt-3 border-[#181412]/15 border-t-2 pt-3">
                  {collection}
                </div>
              </section>
            </aside>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STAGE 2: FULL COMIC-BOOK CHAT THEATER + ARCADE HUD + DEVICE CONTROL DECK
  // =========================================================================
  const task = active.type === "tool_task" ? active : null;
  const tool = task && (
    <section className="comic-card overflow-hidden rounded-[22px] bg-white">
      <div
        className={cn(
          "comic-inset-header flex items-center gap-2.5 border-[#181412] border-b-[2.5px] px-5 py-3.5",
          task.tool === "isolation"
            ? "comic-halftone-red text-white"
            : task.tool === "permissions"
              ? "comic-halftone-yellow text-[#181412]"
              : "comic-blueprint-panel text-white",
        )}
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-[10px] border-2 border-[#181412] bg-white text-[#181412]">
          {task.tool === "isolation" ? (
            <WifiOff aria-hidden="true" className="size-4 text-[#ef4423]" />
          ) : task.tool === "permissions" ? (
            <KeyRound aria-hidden="true" className="size-4 text-[#b45309]" />
          ) : (
            <FileWarning aria-hidden="true" className="size-4 text-[#2563eb]" />
          )}
        </span>
        <div className="min-w-0">
          <h2
            ref={promptRef}
            tabIndex={-1}
            className={cn(
              "font-black text-base outline-none",
              task.tool === "permissions" ? "text-[#181412]" : "text-white",
            )}
          >
            {scenario.tools.find((item) => item.id === task.tool)?.name}
          </h2>
          <p
            className={cn(
              "font-semibold text-xs",
              task.tool === "permissions" ? "text-[#3a312a]" : "text-white/95",
            )}
          >
            {task.prompt}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 p-5">
        {task.tool === "isolation" && (
          <button
            type="button"
            data-pressable
            className="comic-btn-red inline-flex h-12 w-full items-center justify-center gap-2 rounded-[14px] font-black text-sm"
            disabled={paused}
            onClick={() => {
              setIsolated(true);
              advance(task.on_success);
            }}
          >
            <WifiOff aria-hidden="true" className="size-4" />
            Aktifkan mode pesawat
          </button>
        )}

        {task.tool === "permissions" && (
          <>
            <p className="font-bold text-[#181412] text-sm">
              Cabut kedua izin pada perangkat latihan.
            </p>
            {PERMISSIONS.map((permission) => {
              const isRevoked = revoked.includes(permission.id);
              return (
                <div key={permission.id} className="flex flex-col gap-1">
                  <button
                    type="button"
                    data-pressable
                    className={cn(
                      "flex h-auto items-center justify-between gap-2 whitespace-normal rounded-[13px] px-4 py-3 text-left font-black text-xs",
                      isRevoked ? "comic-btn-green" : "comic-btn-white",
                    )}
                    disabled={paused}
                    aria-pressed={isRevoked}
                    onClick={() => setRevoked(toggle(revoked, permission.id))}
                  >
                    <span>Cabut izin {permission.label}</span>
                    {isRevoked && (
                      <Check aria-hidden="true" className="size-4" />
                    )}
                  </button>
                  <p className="px-1 font-medium text-[#5c534c] text-xs">
                    {permission.detail}
                  </p>
                </div>
              );
            })}
            <button
              type="button"
              data-pressable
              className="comic-btn-blue inline-flex h-12 w-full items-center justify-center rounded-[14px] font-black text-sm disabled:opacity-50"
              disabled={paused || revoked.length !== PERMISSIONS.length}
              onClick={() => advance(task.on_success)}
            >
              Selesai memeriksa izin
            </button>
          </>
        )}

        {task.tool === "report" && (
          <>
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-[#5c534c] text-xs">
                Jangan masukkan data nyata atau kode rahasia.
              </p>
              <p
                className="rounded-full border-2 border-[#181412] bg-[#ffd426] px-2.5 py-0.5 font-black text-[#181412] text-xs"
                aria-live="polite"
              >
                {proof.length}/2 bukti aman dipilih
              </p>
            </div>
            {REPORT_ARTIFACTS.map((item) => {
              const picked = proof.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  data-pressable
                  className={cn(
                    "flex h-auto items-center gap-2.5 whitespace-normal rounded-[13px] px-4 py-3 text-left font-black text-xs",
                    picked ? "comic-btn-green" : "comic-btn-white",
                  )}
                  aria-pressed={picked}
                  disabled={paused}
                  onClick={() => {
                    if (!item.safe) {
                      setUnsafeNotice(true);
                      return;
                    }
                    setUnsafeNotice(false);
                    setProof(toggle(proof, item.id));
                  }}
                >
                  {picked && (
                    <Check aria-hidden="true" className="size-4 shrink-0" />
                  )}
                  <span className="min-w-0">{item.label}</span>
                </button>
              );
            })}
            {unsafeNotice && (
              <Alert
                role="status"
                variant="destructive"
                className="rounded-[14px] border-2 border-[#181412] bg-[#fee2e2] text-[#7f1d1d]"
              >
                <AlertTitle className="font-black text-[#b91c1c]">
                  Kode rahasia tidak aman disimpan sebagai bukti
                </AlertTitle>
                <AlertDescription className="font-semibold text-[#7f1d1d]">
                  Jangan sertakan OTP atau PIN dalam laporan.
                </AlertDescription>
              </Alert>
            )}
            <button
              type="button"
              data-pressable
              className="comic-btn-red inline-flex h-12 w-full items-center justify-center rounded-[14px] font-black text-sm disabled:opacity-50"
              disabled={paused || proof.length < 2}
              onClick={() => advance(task.on_success)}
            >
              Siapkan bukti
            </button>
          </>
        )}
      </div>
    </section>
  );

  const awaitingMessage =
    started && !paused && !ended && active.type === "message";
  const typing =
    awaitingMessage &&
    active.type === "message" &&
    active.speaker === MISSION.contact;

  const panicStatus =
    panic >= 70 ? "Kritis" : panic >= 40 ? "Waspada" : "Tenang";
  const intrusionStatus =
    intrusion >= 70 ? "Bocor" : intrusion > 0 ? "Aktif" : "Aman";

  return (
    <div className="comic-scope flex flex-col gap-4">
      <h1 className="sr-only">{MISSION.title}</h1>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
        {/* STICKY ARCADE HUD RAIL */}
        <aside
          aria-label="Status misi"
          className="sticky top-0 z-20 lg:col-start-2 lg:row-start-1"
        >
          <section className="comic-card overflow-hidden rounded-[22px] bg-white">
            <div className="flex items-center justify-between gap-2 border-[#181412] border-b-[2.5px] bg-[#181412] px-4 py-3 text-white">
              <span className="inline-flex items-center gap-1.5 font-black text-[11.5px] uppercase tracking-[0.06em]">
                <Shield aria-hidden="true" className="size-4 text-[#ffd426]" />
                Mode simulasi
              </span>
              <span className="rounded-full bg-[#ffd426] px-2.5 py-0.5 font-black text-[#181412] text-[10px] uppercase">
                {mode === "santai" ? "Santai" : "Tantangan"}
              </span>
            </div>

            <div className="flex flex-col gap-3.5 p-4">
              <div className="flex items-start justify-between gap-2.5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md border-[1.5px] border-[#181412] bg-[#fff8dc] px-2 py-0.5 font-black text-[#181412] text-[10px] uppercase">
                      {paused ? "Dijeda" : "Berlangsung"}
                    </span>
                    {compromised && (
                      <span
                        className={cn(
                          "rounded-md border-[1.5px] border-[#181412] px-2 py-0.5 font-black text-[10px] uppercase",
                          isolated
                            ? "bg-[#dcfce7] text-[#14532d]"
                            : "bg-[#ef4423] text-white",
                        )}
                      >
                        {isolated ? "Terputus" : "Akses terbuka"}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 font-extrabold text-[#181412] text-xs">
                    Babak {active.chapter ?? 1} dari {MISSION.chapters.length} ·{" "}
                    <span className="text-[#2563eb]">
                      {MISSION.chapters[(active.chapter ?? 1) - 1]}
                    </span>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    data-pressable
                    className={cn(
                      "inline-flex h-10 items-center gap-1.5 rounded-[11px] px-3 font-black text-xs",
                      paused ? "comic-btn-green" : "comic-btn-white",
                    )}
                    aria-label={paused ? "Lanjutkan misi" : "Jeda"}
                    onClick={() => {
                      pausedRef.current = !paused;
                      setPaused(!paused);
                    }}
                  >
                    {paused ? (
                      <Play aria-hidden="true" className="size-3.5" />
                    ) : (
                      <Pause aria-hidden="true" className="size-3.5" />
                    )}
                    <span className="hidden lg:inline">
                      {paused ? "Lanjutkan misi" : "Jeda"}
                    </span>
                  </button>
                  <button
                    type="button"
                    data-pressable
                    className="comic-btn-yellow grid h-10 w-10 shrink-0 place-items-center rounded-[11px] disabled:opacity-45 lg:hidden"
                    aria-label="Kurangi panik"
                    title="Tarik napas · kurangi panik 15"
                    disabled={paused || breathingUsed}
                    onClick={() => {
                      setBreathingAt(steps.length);
                      setPanic(Math.max(0, panic - 15));
                      setBreathingUsed(true);
                    }}
                  >
                    <Wind aria-hidden="true" className="size-4" />
                  </button>
                </div>
              </div>

              {/* Chapter Progress Bars */}
              <div className="hidden gap-1.5 lg:flex" aria-hidden="true">
                {MISSION.chapters.map((chapter, index) => {
                  const step = index + 1;
                  const current = (active.chapter ?? 1) === step;
                  const done = step < (active.chapter ?? 1);
                  return (
                    <span
                      key={chapter}
                      className={cn(
                        "h-2 flex-1 rounded-full border border-[#181412]",
                        done
                          ? "bg-[#22c55e]"
                          : current
                            ? "bg-[#ffd426]"
                            : "bg-[#f3ece0]",
                      )}
                    />
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-1">
                <ComicMeter
                  label="Panik"
                  value={panic}
                  max={scenario.hud.panic.max}
                  danger={panic >= 70}
                  start="Tenang"
                  end="Panik"
                  statusLabel={panicStatus}
                />
                <ComicMeter
                  label="Akses asing"
                  value={intrusion}
                  max={scenario.hud.intrusion.max}
                  danger={intrusion >= 70}
                  start="Aman"
                  end="Bocor"
                  statusLabel={intrusionStatus}
                />
              </div>

              <p className="font-bold text-[#5c534c] text-[11px] leading-snug">
                {!compromised
                  ? "Belum ada akses"
                  : isolated
                    ? "Terputus"
                    : "Akses aplikasi terbuka"}{" "}
                {mode === "santai"
                  ? "· tekanan waktu mati"
                  : "· mode Tantangan"}
              </p>

              <button
                type="button"
                data-pressable
                className="comic-btn-yellow hidden h-11 items-center justify-center gap-2 rounded-[13px] font-black text-xs disabled:opacity-45 lg:flex"
                disabled={paused || breathingUsed}
                onClick={() => {
                  setBreathingAt(steps.length);
                  setPanic(Math.max(0, panic - 15));
                  setBreathingUsed(true);
                }}
              >
                <Wind aria-hidden="true" className="size-4" />
                Tarik napas{" "}
                {breathingUsed ? "· sudah digunakan" : "· kurangi panik 15"}
              </button>
            </div>
          </section>

          {paused && (
            <Alert
              role="status"
              className="comic-card-sm mt-3 rounded-[16px] bg-[#fff8dc] text-[#181412]"
            >
              <AlertTitle className="font-black text-[#181412]">
                Misi dijeda
              </AlertTitle>
              <AlertDescription className="font-semibold text-[#3a312a]">
                Pesan dan tekanan berhenti hingga kamu melanjutkan.
              </AlertDescription>
            </Alert>
          )}
        </aside>

        {/* FULL COMIC-BOOK CHAT THEATER + COACH CALLOUT + DEVICE TOOLS */}
        <div className="flex min-w-0 flex-col gap-4 lg:col-start-1 lg:row-start-1">
          <ChatSurface
            contactName={MISSION.contact}
            status={typing ? "mengetik…" : "online"}
            notice={MISSION.contactDetail}
            bodyRef={transcriptRef}
            footer={
              <>
                {active.type === "choice" && (
                  <ChatQuickReplies
                    prompt={active.prompt}
                    promptRef={promptRef}
                    choices={active.choices}
                    disabled={paused}
                    onChoose={choose}
                  />
                )}
                <ChatComposer
                  hint={
                    active.type === "choice"
                      ? "Pilih balasan di atas"
                      : "Menunggu pesan berikutnya"
                  }
                />
              </>
            }
          >
            {transcript.map((entry, index) =>
              entry.kind === "reply" ? (
                <ChatBubble
                  key={`reply-${entry.id}`}
                  direction="outgoing"
                  text={entry.text}
                  time={messageClock(index)}
                  ticks
                />
              ) : entry.node.speaker === MISSION.contact ? (
                <ChatBubble
                  key={entry.node.id}
                  direction="incoming"
                  text={entry.node.text}
                  time={messageClock(index)}
                  attachment={
                    entry.node.attachment
                      ? {
                          name: entry.node.attachment.name,
                          detail: entry.node.attachment.detail,
                          action: (
                            <>
                              <button
                                type="button"
                                disabled={paused}
                                aria-expanded={attachmentOpen.includes(
                                  entry.node.id,
                                )}
                                onClick={() =>
                                  setAttachmentOpen(
                                    toggle(attachmentOpen, entry.node.id),
                                  )
                                }
                              >
                                Periksa lampiran · {entry.node.attachment.name}
                              </button>
                              {attachmentOpen.includes(entry.node.id) && (
                                <p className="wa-file__note">
                                  {entry.node.attachment.detail}. Ini contoh,
                                  tidak ada unduhan.
                                </p>
                              )}
                            </>
                          ),
                        }
                      : undefined
                  }
                />
              ) : (
                <ChatSystem
                  key={entry.node.id}
                  text={`${entry.node.speaker}: ${entry.node.text}`}
                  time={messageClock(index)}
                />
              ),
            )}
            {awaitingMessage && <ChatTyping />}

            {active.type === "message" && (
              <div className="mt-1 flex justify-center">
                <button
                  type="button"
                  disabled={paused}
                  className="wa-reveal"
                  onClick={() => reveal(active)}
                >
                  Tampilkan pesan sekarang
                </button>
              </div>
            )}
          </ChatSurface>

          {/* Expressive Lumina Mascot Coach Callout */}
          {latest?.rationale && (
            <motion.div
              key={`${decisions.length}-${latest.label}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={cn(
                "comic-card-sm flex items-start gap-3 rounded-[18px] p-4",
                latest.verdict === "salah" ? "bg-[#fee2e2]" : "bg-[#dcfce7]",
              )}
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-[12px] border-2 border-[#181412] bg-white">
                <Mascot className="size-8" />
              </span>
              <div className="min-w-0">
                <p
                  className={cn(
                    "flex items-center gap-1.5 font-black text-xs uppercase tracking-[0.04em]",
                    latest.verdict === "salah"
                      ? "text-[#b91c1c]"
                      : "text-[#15803d]",
                  )}
                >
                  <ShieldAlert aria-hidden="true" className="size-4" />
                  {latestTactic
                    ? `Pelatih · Pola penipuan: ${latestTactic.name}`
                    : "Pelatih · penjelasan pilihan"}
                </p>
                <p className="mt-1 font-semibold text-[#181412] text-[13px] leading-relaxed">
                  {latest.rationale}
                </p>
              </div>
            </motion.div>
          )}

          {tool}
          {collection}
        </div>
      </div>
    </div>
  );
}
