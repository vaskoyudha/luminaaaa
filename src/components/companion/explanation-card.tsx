"use client";

import {
  ArrowRight,
  BookOpen,
  Bot,
  Check,
  ChevronDown,
  Circle,
  ExternalLink,
  Gamepad2,
  Mail,
  MessageSquare,
  MessageSquareText,
  Phone,
  SearchCheck,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import {
  ActionTileArt,
  FindingPatternArt,
} from "@/components/companion/agent-illustrations";
import {
  AGENT_REGISTRY,
  type AgentProfile,
  type DetectorAgent,
} from "@/components/companion/agents";
import { ReportTemplate } from "@/components/companion/report-template";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { REPORT_CONTACTS, type ReportContact } from "@/data/report-contacts";
import type { Explanation, TacticExplained } from "@/lib/companion/explain";
import type { SuggestedAction } from "@/lib/companion/reply";
import type { ScoreResult } from "@/lib/contracts/score";
import {
  DETERMINISTIC_REPORT_REASON,
  type ReportPoint,
  type SelfCheck,
} from "@/lib/orchestrator/report";
import { cn } from "@/lib/utils";

/**
 * ExplanationCard — unified 3D retro-comic teaching & action deck.
 *
 * Preserves the exact four-section pedagogical order:
 *   1. Kenapa ini mencurigakan? — expandable tactic forensics
 *   2. Pola: <scheme>           — live specialist findings or anatomy
 *   3. Periksa sendiri          — interactive self-check list (+ Learn/Simulasi tiles)
 *   4. Kalau sudah terlanjur    — verified official reporting channels + report template
 */

function contactHref(contact: ReportContact): string | null {
  if (contact.kind === "tel") return `tel:${contact.value}`;
  if (contact.kind === "wa") return `https://wa.me/${contact.value}`;
  if (contact.kind === "email") return `mailto:${contact.value}`;
  if (
    contact.kind === "form" &&
    (contact.value.startsWith("https://") ||
      contact.value.startsWith("http://"))
  ) {
    return contact.value;
  }
  return null;
}

function contactDisplay(contact: ReportContact): string {
  if (contact.kind === "tel") return `${contact.label} ${contact.value}`;
  if (contact.kind === "wa") return `${contact.label} resmi`;
  if (contact.kind === "email") return contact.value;
  return contact.label;
}

function ContactIcon({ kind }: { kind: ReportContact["kind"] }) {
  if (kind === "tel") return <Phone aria-hidden className="size-3.5" />;
  if (kind === "wa") return <MessageSquare aria-hidden className="size-3.5" />;
  if (kind === "email") return <Mail aria-hidden className="size-3.5" />;
  return <ExternalLink aria-hidden className="size-3.5" />;
}

function TacticRow({
  tactic,
  index = 0,
}: {
  tactic: TacticExplained;
  index?: number;
}) {
  return (
    <li
      data-tactic-row
      style={{ animationDelay: `${Math.min(index, 8) * 80}ms` }}
      className="motion-safe:animate-[finding-in_360ms_ease-out_both] py-2.5 first:pt-0 last:pb-0"
    >
      <Collapsible>
        <CollapsibleTrigger
          className={cn(
            "group flex w-full cursor-pointer items-start gap-3 rounded-[12px] px-2.5 py-2 text-left transition-colors",
            "hover:bg-[#fcf6e8] focus-visible:bg-[#fcf6e8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f64eb]",
          )}
        >
          <span
            aria-hidden
            className="comic-num-tile mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-[#ffd426] font-mono text-[11px] font-black text-[#181412] tabular-nums"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center justify-between gap-2">
              <span className="font-black text-[14.5px] text-[#181412] leading-snug">
                {tactic.nama}
              </span>
              <ChevronDown
                aria-hidden
                strokeWidth={2.5}
                className="size-4 shrink-0 text-[#5c534c] transition-transform duration-150 group-data-[state=open]:rotate-180 motion-reduce:transition-none"
              />
            </span>
            {tactic.evidence ? (
              <span className="mt-1 inline-block rounded-[7px] border border-[#181412]/25 bg-[#fff3c4] px-2 py-0.5 font-semibold text-[#181412] text-xs leading-snug">
                Kutipan: “{tactic.evidence}”
              </span>
            ) : null}
            <span className="mt-1.5 line-clamp-2 block text-[#5c534c] text-xs leading-relaxed group-data-[state=open]:hidden">
              <span className="font-extrabold text-[#181412]">Ciri: </span>
              {tactic.tanda}
            </span>
          </span>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <dl className="mt-2 ml-9 grid gap-2.5 rounded-[12px] border-2 border-[#181412]/15 bg-[#fcf6e8] p-3 sm:grid-cols-2">
            <div>
              <dt className="font-black text-[10.5px] text-[#1f64eb] uppercase tracking-wider">
                Kenapa berhasil
              </dt>
              <dd className="mt-0.5 text-[13px] text-[#181412] leading-snug">
                {tactic.cara}
              </dd>
            </div>
            <div>
              <dt className="font-black text-[10.5px] text-[#b91c1c] uppercase tracking-wider">
                Yang diincar
              </dt>
              <dd className="mt-0.5 text-[13px] text-[#181412] leading-snug">
                {tactic.sasaran}
              </dd>
            </div>
            <div>
              <dt className="font-black text-[10.5px] text-[#9a4a08] uppercase tracking-wider">
                Cirinya
              </dt>
              <dd className="mt-0.5 text-[13px] text-[#181412] leading-snug">
                {tactic.tanda}
              </dd>
            </div>
            <div>
              <dt className="font-black text-[10.5px] text-[#149e58] uppercase tracking-wider">
                Bedanya dengan yang asli
              </dt>
              <dd className="mt-0.5 text-[13px] text-[#181412] leading-snug">
                {tactic.pembeda}
              </dd>
            </div>
          </dl>
        </CollapsibleContent>
      </Collapsible>
    </li>
  );
}

export interface AgentFinding {
  /** The specialist label, e.g. "Kiko · Lowongan Agent". */
  agent: string;
  /** Registry id carried by the orchestrator event; absent on legacy rows. */
  agentId?: DetectorAgent;
  point: ReportPoint;
}

function findingKey(point: ReportPoint): string {
  return (point.signal.trim() || point.point.trim())
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function dedupeFindings(findings: readonly AgentFinding[]): AgentFinding[] {
  const byKey = new Map<string, AgentFinding>();
  for (const finding of findings) {
    const key = findingKey(finding.point);
    const current = byKey.get(key);
    if (!current) {
      byKey.set(key, finding);
      continue;
    }
    const currentNarrated =
      current.point.reason.trim() !== DETERMINISTIC_REPORT_REASON;
    const nextNarrated =
      finding.point.reason.trim() !== DETERMINISTIC_REPORT_REASON;
    const preferred = nextNarrated && !currentNarrated ? finding : current;
    const other = preferred === finding ? current : finding;
    byKey.set(key, {
      ...preferred,
      point: {
        ...preferred.point,
        quote: preferred.point.quote ?? other.point.quote,
      },
    });
  }
  return [...byKey.values()];
}

export interface AgentCheck extends SelfCheck {
  /** The specialist that wrote this step. */
  agent: string;
  /** Registry id carried by the orchestrator event. */
  agentId?: DetectorAgent;
}

function checkKey(check: SelfCheck): string {
  return check.do
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 7)
    .join(" ");
}

function dedupeChecks(checks: readonly AgentCheck[]): AgentCheck[] {
  const byKey = new Map<string, AgentCheck>();
  for (const check of checks) {
    const key = checkKey(check);
    const current = byKey.get(key);
    if (!current || check.why.length > current.why.length) {
      byKey.set(key, check);
    }
  }
  return [...byKey.values()];
}

/** Comic-framed portrait when the agent has one, otherwise an ink-outlined icon tile. */
function AgentAvatar({ profile }: { profile?: AgentProfile }) {
  if (profile?.portrait) {
    return (
      <span className="mt-0.5 size-10 shrink-0 overflow-hidden rounded-[10px] border-2 border-[#181412] bg-[#fffdf9] shadow-[2px_2px_0_#181412]">
        <Image
          src={profile.portrait}
          alt=""
          width={40}
          height={40}
          referrerPolicy="no-referrer"
          className="size-full object-cover"
        />
      </span>
    );
  }
  const Icon = profile?.icon ?? Bot;
  return (
    <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-[10px] border-2 border-[#181412] bg-[#ffd426] text-[#181412] shadow-[2px_2px_0_#181412]">
      <Icon aria-hidden className="size-4.5" />
    </span>
  );
}

function actionStyle(href: string) {
  if (href.startsWith("/belajar")) {
    return {
      kind: "belajar" as const,
      eyebrow: "Materi Belajar",
      bg: "bg-[#f3f7ff] hover:bg-[#e5efff]",
      eyebrowColor: "text-[#1f64eb]",
      tileBg: "bg-[#1f64eb]",
      Icon: BookOpen,
    };
  }
  if (href.startsWith("/simulasi")) {
    return {
      kind: "simulasi" as const,
      eyebrow: "Latihan Simulasi",
      bg: "bg-[#eefcf4] hover:bg-[#dcf8e8]",
      eyebrowColor: "text-[#149e58]",
      tileBg: "bg-[#149e58]",
      Icon: Gamepad2,
    };
  }
  return {
    kind: "komunitas" as const,
    eyebrow: "Diskusi Komunitas",
    bg: "bg-[#fff8ec] hover:bg-[#ffefd4]",
    eyebrowColor: "text-[#c2410c]",
    tileBg: "bg-[#f04c2c]",
    Icon: MessageSquareText,
  };
}

export function ExplanationCard({
  explanation,
  schemeName,
  result,
  agentFindings = [],
  agentChecks = [],
  hideReport = false,
  actions = [],
  streaming = false,
  footerSlot,
  className,
}: {
  explanation: Explanation;
  /** Human name of the matched scheme, e.g. "Phishing tautan & akun". */
  schemeName: string | null;
  /** The verdict this explanation was built from; the report tool needs it. */
  result: ScoreResult;
  /** Findings reported by specialists, including their deterministic fallback. */
  agentFindings?: AgentFinding[];
  /** Self-check steps written by specialists; empty means use `explanation.verify`. */
  agentChecks?: readonly AgentCheck[];
  /** The model already opened a report card for this turn. */
  hideReport?: boolean;
  /** Optional unified Belajar/Simulasi/Komunitas actions merged into Card 3. */
  actions?: readonly SuggestedAction[];
  /** True while the orchestrator is still streaming live specialist findings. */
  streaming?: boolean;
  /** Optional footer utility slot (e.g., VerificationControls + trace export). */
  footerSlot?: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion() ?? false;
  const [checkedSteps, setCheckedSteps] = React.useState<
    Record<number, boolean>
  >({});

  const { tactics, anatomy, verify, report, unrecognized } = explanation;
  const uniqueFindings = dedupeFindings(agentFindings);
  const narratedFindings = uniqueFindings.filter(
    (finding) => finding.point.reason.trim() !== DETERMINISTIC_REPORT_REASON,
  );
  const engineFindings = uniqueFindings.filter(
    (finding) => finding.point.reason.trim() === DETERMINISTIC_REPORT_REASON,
  );
  const narratedChecks = dedupeChecks(agentChecks);
  const checks: readonly (SelfCheck & {
    agent?: string;
    agentId?: DetectorAgent;
  })[] = narratedChecks.length > 0 ? narratedChecks : verify;

  const hasAnything =
    tactics.length > 0 ||
    anatomy.length > 0 ||
    verify.length > 0 ||
    report.length > 0 ||
    agentFindings.length > 0 ||
    actions.length > 0 ||
    Boolean(footerSlot);
  if (!hasAnything) return null;

  const showForensicsCard =
    tactics.length > 0 ||
    narratedFindings.length > 0 ||
    anatomy.length > 0 ||
    engineFindings.length > 0;

  const showActionKitCard =
    checks.length > 0 ||
    actions.length > 0 ||
    (report.length > 0 && !hideReport) ||
    Boolean(footerSlot);

  const completedChecks = checks.filter((_, i) => checkedSteps[i]).length;
  const checkPercent =
    checks.length > 0 ? Math.round((completedChecks / checks.length) * 100) : 0;

  return (
    <div className={cn("flex w-full max-w-[92%] flex-col gap-3.5", className)}>
      {/* CARD 2 · FORENSIK TAKTIK & POLA SPESIALIS */}
      {showForensicsCard ? (
        <motion.section
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="comic-card overflow-hidden bg-[#fffdf9]"
        >
          {/* Section 1: Kenapa ini mencurigakan? */}
          {tactics.length > 0 ? (
            <div>
              <div className="comic-blueprint-panel border-[#181412] border-b-2 px-4 py-3 sm:px-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="comic-3d-header-white flex items-center gap-2 font-black text-[15.5px] tracking-wide">
                    <SearchCheck
                      aria-hidden
                      className="size-4.5 shrink-0 text-[#ffd426]"
                    />
                    <span>Kenapa ini mencurigakan?</span>
                  </h3>
                  <span className="tabular rounded-[8px] border-2 border-[#181412] bg-[#ffd426] px-2.5 py-0.5 font-mono font-black text-[11px] text-[#181412] shadow-[2px_2px_0_#181412]">
                    {tactics.length} taktik
                  </span>
                </div>
              </div>
              <div className="px-4 py-3.5 sm:px-5">
                <ul className="flex flex-col divide-y-2 divide-[#181412]/10">
                  {tactics.map((tactic, index) => (
                    <TacticRow index={index} key={tactic.id} tactic={tactic} />
                  ))}
                </ul>
              </div>
            </div>
          ) : null}

          {/* Section 2: Pola & Analisis Spesialis Live */}
          {narratedFindings.length > 0 ||
          anatomy.length > 0 ||
          engineFindings.length > 0 ? (
            <div
              className={cn(
                tactics.length > 0 && "border-[#181412] border-t-2",
              )}
            >
              <div className="comic-halftone-amber border-[#181412] border-b-2 px-4 py-3 sm:px-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="comic-3d-header-gold flex items-center gap-2 font-black text-[15.5px] tracking-wide">
                    <Sparkles
                      aria-hidden
                      className="size-4 shrink-0 text-[#181412]"
                    />
                    <span>
                      {schemeName ? `Pola: ${schemeName}` : "Pola yang cocok"}
                    </span>
                  </h3>
                  {narratedFindings.length > 0 ? (
                    <span className="tabular rounded-[8px] border-2 border-[#181412] bg-[#181412] px-2.5 py-0.5 font-mono font-black text-[11px] text-[#ffd426] shadow-[2px_2px_0_#f04c2c]">
                      {narratedFindings.length} dari agen
                    </span>
                  ) : streaming ? (
                    <span className="rounded-[8px] border-2 border-[#181412] bg-white px-2.5 py-0.5 font-extrabold text-[11px] text-[#1f64eb]">
                      Agen menganalisis…
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="px-4 py-4 sm:px-5">
                {!streaming &&
                narratedFindings.length === 0 &&
                engineFindings.length > 0 &&
                anatomy.length > 0 ? (
                  <p className="mb-3 rounded-[10px] border-2 border-[#181412]/15 bg-[#fcf6e8] px-3 py-2 text-xs font-semibold text-[#5c534c] leading-snug">
                    Model tidak mengirim penjelasan; pola dasar dari detektor
                    ditampilkan.
                  </p>
                ) : null}

                {streaming && narratedFindings.length === 0 ? (
                  <p className="mb-3 rounded-[10px] border-2 border-[#1f64eb]/30 bg-[#f3f7ff] px-3 py-2 text-xs font-bold text-[#1f64eb] leading-snug">
                    Tim agen sedang menyusun analisis mendalam dari bukti
                    detektor…
                  </p>
                ) : null}

                {narratedFindings.length > 0 ? (
                  <ul className="flex flex-col divide-y-2 divide-[#181412]/10">
                    {narratedFindings.map((finding, index) => {
                      const sameLabel =
                        finding.point.signal.trim() ===
                        finding.point.point.trim();
                      const profile = finding.agentId
                        ? AGENT_REGISTRY[finding.agentId]
                        : undefined;
                      return (
                        <li
                          key={`${finding.agent}-${index}`}
                          data-finding-card
                          style={{
                            animationDelay: `${Math.min(index, 8) * 120}ms`,
                          }}
                          className="motion-safe:animate-[finding-in_420ms_ease-out_both] flex items-start gap-3 py-3.5 first:pt-0 last:pb-0"
                        >
                          <AgentAvatar profile={profile} />
                          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                            <div className="flex items-start justify-between gap-2.5">
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                  <span
                                    className="font-black text-[14px] text-[#181412] leading-snug"
                                    title={profile?.label}
                                  >
                                    {profile?.displayName ?? finding.agent}
                                    {profile ? (
                                      <span className="sr-only">
                                        {" "}
                                        — {profile.label}
                                      </span>
                                    ) : null}
                                  </span>
                                  {profile?.label ? (
                                    <span className="font-bold text-[11.5px] text-[#5c534c]">
                                      {profile.label}
                                    </span>
                                  ) : null}
                                </div>

                                {sameLabel ? null : (
                                  <span
                                    className="mt-1 inline-block font-mono font-extrabold text-[11px] text-[#9a4a08] leading-snug"
                                    data-finding-signal
                                  >
                                    {finding.point.signal}
                                  </span>
                                )}
                              </div>

                              <FindingPatternArt
                                pattern={finding.point.pattern}
                                signal={finding.point.signal}
                                className="size-9 shrink-0"
                              />
                            </div>

                            <span className="font-bold text-[14.5px] text-[#181412] leading-snug">
                              {finding.point.point}
                            </span>
                            <span className="text-[13.5px] text-[#3d3530] leading-relaxed">
                              {finding.point.reason}
                            </span>

                            {finding.point.watchout ? (
                              <span className="rounded-[10px] bg-[#fff3f0] px-3 py-1.5 font-semibold text-[12.5px] text-[#991b1b] leading-snug">
                                Perhatikan: {finding.point.watchout}
                              </span>
                            ) : null}

                            {finding.point.quote ? (
                              <span className="font-medium text-[12.5px] text-[#5c534c] leading-snug">
                                Kutipan:{" "}
                                <strong className="font-semibold text-[#181412]">
                                  “{finding.point.quote}”
                                </strong>
                              </span>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : anatomy.length > 0 ? (
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {anatomy.map((step) => (
                      <li
                        key={step.text}
                        className={cn(
                          "flex items-start gap-2.5 rounded-[10px] border-2 px-3 py-2",
                          step.present
                            ? "border-[#181412] bg-[#fffaf0]"
                            : "border-[#181412]/12 bg-[#fafafa]",
                        )}
                      >
                        {step.present ? (
                          <span
                            aria-hidden
                            className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-[6px] border-2 border-[#181412] bg-[#f04c2c] text-white"
                          >
                            <Check strokeWidth={3} className="size-3" />
                          </span>
                        ) : (
                          <Circle
                            aria-hidden
                            strokeWidth={2}
                            className="mt-0.5 size-5 shrink-0 text-[#181412]/25"
                          />
                        )}
                        <span
                          className={cn(
                            "text-[13px] leading-snug",
                            step.present
                              ? "font-bold text-[#181412]"
                              : "font-medium text-[#5c534c]",
                          )}
                        >
                          {step.text}
                          <span className="sr-only">
                            {step.present
                              ? " — terlihat di pesan ini"
                              : " — tidak terlihat di pesan ini"}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className="flex flex-col divide-y-2 divide-[#181412]/10">
                    {engineFindings.map((finding, index) => {
                      const profile = finding.agentId
                        ? AGENT_REGISTRY[finding.agentId]
                        : undefined;
                      return (
                        <li
                          key={`${finding.agent}-${index}`}
                          data-finding-card
                          style={{
                            animationDelay: `${Math.min(index, 8) * 120}ms`,
                          }}
                          className="motion-safe:animate-[finding-in_420ms_ease-out_both] flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                        >
                          <AgentAvatar profile={profile} />
                          <div className="flex min-w-0 flex-1 flex-col gap-1">
                            <span
                              className="font-black text-[13.5px] text-[#181412]"
                              title={profile?.label}
                            >
                              {profile?.displayName ?? finding.agent}
                            </span>
                            <span className="font-bold text-[14px] text-[#181412] leading-snug">
                              {finding.point.signal}
                            </span>
                            {finding.point.quote ? (
                              <span className="text-[#5c534c] text-xs leading-snug">
                                Kutipan: “{finding.point.quote}”
                              </span>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          ) : null}
        </motion.section>
      ) : null}

      {/* CARD 3 · UNIFIED ACTION, INTERACTIVE CHECKLIST, LEARN/SIMULASI & OFFICIAL REPORT KIT */}
      {showActionKitCard ? (
        <motion.section
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="relative pt-3.5"
        >
          {/* Centered top-edge riveted golden plaque (zero repetitive checkered strip) */}
          <div className="pointer-events-none relative z-20 -mb-3.5 flex justify-center px-3">
            <span className="comic-sticker pointer-events-auto inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-5 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-[0.12em]">
              <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
              />
              Langkah Aman &amp; Tindak Lanjut
              <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
              />
            </span>
          </div>

          <div className="comic-card overflow-hidden bg-[#fffdf9]">
            <div className="divide-y-2 divide-[#181412]/12">
              {/* 3A. Periksa sendiri — Interactive Checklist */}
              {checks.length > 0 ? (
                <div className="bg-[#fffaf0] px-4 pt-7 pb-4 sm:px-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck
                        aria-hidden
                        className="size-4.5 shrink-0 text-[#149e58]"
                      />
                      <h3 className="font-black text-[15px] text-[#181412]">
                        Periksa sendiri
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      {narratedChecks.length > 0 ? (
                        <span className="tabular rounded-[7px] border-2 border-[#181412] bg-[#ffd426] px-2 py-0.5 font-mono font-black text-[11px] text-[#181412]">
                          {narratedChecks.length} langkah
                        </span>
                      ) : null}
                      <span className="font-mono text-[11.5px] font-extrabold text-[#149e58] tabular-nums">
                        {completedChecks}/{checks.length} dicek
                      </span>
                    </div>
                  </div>

                  {/* Live tactile progress bar */}
                  <div
                    aria-hidden
                    className="mt-2.5 h-2 w-full overflow-hidden rounded-full border border-[#181412]/25 bg-white"
                  >
                    <div
                      className="h-full bg-[#149e58] transition-all duration-300"
                      style={{ width: `${checkPercent}%` }}
                    />
                  </div>

                  <ol className="mt-3 divide-y divide-[#181412]/10">
                    {checks.map((step, index) => {
                      const checked = Boolean(checkedSteps[index]);
                      const profile = step.agentId
                        ? AGENT_REGISTRY[step.agentId]
                        : undefined;
                      return (
                        <li
                          key={`${step.do}-${index}`}
                          data-self-check
                          data-check-agent={step.agentId ?? "fallback"}
                          style={{
                            animationDelay: `${Math.min(index, 8) * 70}ms`,
                          }}
                          className="motion-safe:animate-[finding-in_360ms_ease-out_both] py-2 first:pt-0 last:pb-0"
                        >
                          <button
                            type="button"
                            aria-pressed={checked}
                            onClick={() =>
                              setCheckedSteps((prev) => ({
                                ...prev,
                                [index]: !prev[index],
                              }))
                            }
                            className="group flex min-h-11 w-full cursor-pointer items-start gap-3 rounded-[10px] px-1.5 py-1 text-left transition-colors hover:bg-[#fcf6e8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f64eb]"
                          >
                            <span
                              aria-hidden
                              className={cn(
                                "mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] border-2 border-[#181412] font-mono text-[11px] font-black transition-all",
                                checked
                                  ? "bg-[#149e58] text-white shadow-[1.5px_1.5px_0_#181412]"
                                  : "bg-white text-[#181412] group-hover:bg-[#ffd426]",
                              )}
                            >
                              {checked ? (
                                <Check strokeWidth={3} className="size-3.5" />
                              ) : (
                                index + 1
                              )}
                            </span>

                            <span className="min-w-0 flex-1">
                              <span
                                className={cn(
                                  "block font-bold text-[13.5px] leading-snug text-[#181412]",
                                  checked && "text-[#5c534c] line-through",
                                )}
                              >
                                {step.do}
                              </span>
                              <span className="mt-0.5 block text-[12px] text-[#5c534c] leading-snug">
                                {step.why}
                              </span>
                              {step.agent ? (
                                <span className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#5c534c]">
                                  {profile?.portrait ? (
                                    <Image
                                      alt=""
                                      className="size-4 rounded-[4px] border border-[#181412] object-cover"
                                      height={16}
                                      src={profile.portrait}
                                      width={16}
                                      referrerPolicy="no-referrer"
                                    />
                                  ) : null}
                                  Dari {profile?.displayName ?? step.agent}
                                </span>
                              ) : null}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ) : null}

              {/* 3B. Unified Belajar, Simulasi & Komunitas 3D Comic Launch Strip */}
              {actions.length > 0 ? (
                <div
                  className={cn(
                    "grid divide-y-2 divide-[#181412]/12 sm:divide-x-2 sm:divide-y-0",
                    checks.length === 0 && "pt-3.5",
                    actions.length >= 3
                      ? "sm:grid-cols-3"
                      : actions.length === 2
                        ? "sm:grid-cols-2"
                        : "grid-cols-1",
                  )}
                >
                  {actions.map((action) => {
                    const style = actionStyle(action.href);
                    const Icon = style.Icon;
                    return (
                      <Link
                        key={action.href}
                        href={action.href}
                        className={cn(
                          "group relative flex min-h-16 items-center justify-between gap-2.5 overflow-hidden px-4 py-3.5 transition-colors",
                          style.bg,
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <ActionTileArt
                            kind={style.kind}
                            className="size-9 shrink-0 transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-105"
                          />
                          <div className="min-w-0">
                            <span
                              className={cn(
                                "flex items-center gap-1 text-[10px] font-black uppercase tracking-wider",
                                style.eyebrowColor,
                              )}
                            >
                              <Icon aria-hidden className="size-3 shrink-0" />
                              {style.eyebrow}
                            </span>
                            <p className="mt-0.5 font-black text-[13px] leading-snug text-[#181412]">
                              {action.label}
                            </p>
                          </div>
                        </div>
                        <span
                          aria-hidden
                          className={cn(
                            "comic-num-tile inline-flex size-8 shrink-0 items-center justify-center rounded-[9px] text-white transition-transform group-hover:translate-x-0.5",
                            style.tileBg,
                          )}
                        >
                          <ArrowRight className="size-4" />
                        </span>
                      </Link>
                    );
                  })}
                </div>
              ) : null}

              {/* 3C. Kalau sudah terlanjur — Official Channels + Report Template */}
              {report.length > 0 && !hideReport ? (
                <div
                  className={cn(
                    "bg-[#fff5f2] px-4 py-4 sm:px-5",
                    checks.length === 0 && actions.length === 0 && "pt-7",
                  )}
                >
                  <div className="flex items-center gap-2">
                    <ShieldAlert
                      aria-hidden
                      className="size-4.5 shrink-0 text-[#b91c1c]"
                    />
                    <h3 className="font-black text-[15px] text-[#991b1b]">
                      Kalau sudah terlanjur
                    </h3>
                  </div>

                  <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                    {report.map((channel) => {
                      const contacts = REPORT_CONTACTS[channel.id] ?? [];
                      return (
                        <li
                          key={channel.href}
                          className="flex flex-col justify-between gap-2 rounded-[12px] border border-[#181412]/15 bg-white/90 p-3.5"
                        >
                          <div>
                            <a
                              href={channel.href}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="inline-flex items-center gap-1.5 font-black text-[13.5px] text-[#181412] underline decoration-[#f04c2c]/70 decoration-2 underline-offset-2 hover:text-[#d42b08]"
                            >
                              {channel.label}
                              <ExternalLink
                                aria-hidden
                                strokeWidth={2}
                                className="size-3.5 shrink-0"
                              />
                            </a>
                            <p className="mt-1 text-[#5c534c] text-xs leading-snug">
                              {channel.note}
                            </p>
                          </div>

                          {contacts.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {contacts.slice(0, 2).map((contact) => {
                                const href = contactHref(contact);
                                if (!href) return null;
                                return (
                                  <a
                                    key={`${channel.id}-${contact.kind}-${contact.value}`}
                                    href={href}
                                    target={
                                      contact.kind === "form" ||
                                      contact.kind === "wa"
                                        ? "_blank"
                                        : undefined
                                    }
                                    rel={
                                      contact.kind === "form" ||
                                      contact.kind === "wa"
                                        ? "noreferrer noopener"
                                        : undefined
                                    }
                                    className="inline-flex min-h-8 items-center gap-1 rounded-[8px] border-2 border-[#181412] bg-[#fcf6e8] px-2.5 py-1 text-[11px] font-extrabold text-[#181412] transition-colors hover:bg-[#ffd426] whitespace-nowrap"
                                  >
                                    <ContactIcon kind={contact.kind} />
                                    <span>{contactDisplay(contact)}</span>
                                  </a>
                                );
                              })}
                            </div>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>

                  <ReportTemplate result={result} channels={report} />
                </div>
              ) : null}

              {/* 3D. Optional embedded VerificationControls + Export Trace */}
              {footerSlot ? (
                <div
                  className={cn(
                    checks.length === 0 &&
                      actions.length === 0 &&
                      !(report.length > 0 && !hideReport) &&
                      "pt-4",
                  )}
                >
                  {footerSlot}
                </div>
              ) : null}
            </div>
          </div>
        </motion.section>
      ) : null}

      {unrecognized && report.length === 0 && verify.length > 0 ? (
        <p className="px-1 font-medium text-[#5c534c] text-xs leading-snug">
          Polanya belum cocok dengan salah satu skema yang dikenal, jadi belum
          ada kanal laporan khusus. Langkah pemeriksaan di atas tetap berlaku.
        </p>
      ) : null}
      {unrecognized && report.length > 0 ? (
        <p className="px-1 font-medium text-[#5c534c] text-xs leading-snug">
          Polanya belum cocok dengan skema yang dikenal, tetapi kanal di atas
          tetap menerima laporan penipuan. Langkah pemeriksaan juga berlaku.
        </p>
      ) : null}
    </div>
  );
}
