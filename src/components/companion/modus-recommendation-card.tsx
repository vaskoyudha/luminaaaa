"use client";

import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  ExternalLink,
  Gamepad2,
  Mail,
  MessageSquare,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CompanionMarkdown } from "@/components/companion/companion-markdown";
import type { ReportContact } from "@/data/report-contacts";
import type {
  ModusAdvice,
  ModusRecommendationKit,
} from "@/lib/agents/modus-advisor";
import { cn } from "@/lib/utils";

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

export function ModusRecommendationCard({
  kit,
  advice,
  source = "fallback",
  compact = false,
  showCompanionCta = false,
  className,
}: {
  kit: ModusRecommendationKit;
  advice: ModusAdvice;
  source?: "model" | "fallback";
  /** Compact mode omits redundant summary prose when rendered under a full chat reply. */
  compact?: boolean;
  /** Renders a direct button to inspect a suspicious message in /companion. */
  showCompanionCta?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion() ?? false;
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});

  const toggleStep = (index: number) => {
    setCheckedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const completedCount = kit.preventionSteps.filter(
    (_, index) => checkedSteps[index],
  ).length;
  const completionPct =
    kit.preventionSteps.length > 0
      ? Math.round((completedCount / kit.preventionSteps.length) * 100)
      : 0;

  const specialistNoteMap = new Map(
    advice.specialistNotes.map((entry) => [entry.agentId, entry.note]),
  );

  return (
    <motion.section
      aria-label={`Rekomendasi modus ${kit.modus.nama}`}
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className={cn("comic-card overflow-hidden bg-[#fffdf9]", className)}
    >
      <div aria-hidden className="comic-checker-strip h-2.5 w-full" />

      {/* Cobalt Blueprint Header with 3D extruded comic title */}
      <div className="comic-blueprint-panel comic-inset-header border-[#181412] border-b-2 px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-black uppercase tracking-wider text-[#ffd426]">
              <span className="inline-flex items-center gap-1">
                <Sparkles aria-hidden className="size-3.5" />
                {kit.modus.isGeneral
                  ? "Panduan Tim Agen"
                  : `Modus #${String(kit.modus.no ?? 0).padStart(2, "0")}`}
              </span>
              <span aria-hidden className="text-white/50">
                ·
              </span>
              <span className="font-mono tabular-nums text-white/95">
                Level {kit.modus.level}/5
              </span>
              {!kit.modus.isGeneral && (
                <>
                  <span aria-hidden className="text-white/50">
                    ·
                  </span>
                  <span className="text-white/95">
                    {kit.modus.laporanLabel}
                  </span>
                </>
              )}
            </div>
            <h3 className="comic-3d-header-white mt-1.5 text-balance font-black text-[19px] leading-snug sm:text-[21px]">
              {kit.modus.nama}
            </h3>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="flex -space-x-2">
              {kit.specialists.map((agent) => (
                <span
                  key={agent.id}
                  title={`${agent.displayName} · ${agent.field}`}
                  className="relative size-10 overflow-hidden rounded-[10px] border-2 border-[#181412] bg-[#fffdf9] shadow-[2px_2px_0_#181412]"
                >
                  <Image
                    src={agent.portrait}
                    alt={agent.displayName}
                    width={40}
                    height={40}
                    referrerPolicy="no-referrer"
                    className="size-full object-cover"
                  />
                </span>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-2.5 text-[12px] font-semibold text-white/95">
          Ditangani oleh{" "}
          <strong className="font-black text-[#ffd426]">
            {kit.specialists.map((s) => s.displayName).join(", ")}
          </strong>{" "}
          ·{" "}
          {source === "model"
            ? "Analisis langsung tim agen"
            : "Rekomendasi terverifikasi katalog Lumina"}
        </p>
      </div>

      {/* Cleanly divided retro-comic body — zero nested card-in-card borders */}
      <div className="divide-y-2 divide-[#181412]/12">
        {/* 1. Saran & Catatan Spesialis (unboxed spacious columns, zero truncation) */}
        <div className="bg-white">
          {!compact && (
            <div className="border-[#181412]/10 border-b-2 px-4 py-4 text-[13.5px] leading-relaxed text-[#181412] sm:px-5">
              <CompanionMarkdown content={advice.summary} />
            </div>
          )}

          {/* Assigned specialist notes — clean hairline grid, full non-truncated roles */}
          <div className="grid divide-y-2 divide-[#181412]/10 bg-[#fcf6e8]/70 sm:grid-cols-3 sm:divide-x-2 sm:divide-y-0">
            {kit.specialists.map((agent) => {
              const note = specialistNoteMap.get(agent.id) ?? agent.roleNote;
              return (
                <div key={agent.id} className="flex flex-col gap-2 px-4 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="size-9 shrink-0 overflow-hidden rounded-[9px] border-2 border-[#181412] bg-white shadow-[2px_2px_0_#181412]">
                      <Image
                        src={agent.portrait}
                        alt={agent.displayName}
                        width={36}
                        height={36}
                        referrerPolicy="no-referrer"
                        className="size-full object-cover"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-black text-[13px] leading-tight text-[#181412]">
                        {agent.displayName}
                      </p>
                      <p className="mt-0.5 font-bold text-[11px] leading-tight text-[#5c534c]">
                        {agent.field}
                      </p>
                    </div>
                  </div>
                  <p className="text-[12px] leading-relaxed text-[#3d3530]">
                    {note}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Red-flag watchouts */}
          <div className="border-[#181412]/10 border-t-2 px-4 py-4 sm:px-5">
            <div className="flex items-center gap-1.5 text-[12.5px] font-black text-[#b91c1c]">
              <AlertTriangle aria-hidden className="size-4 shrink-0" />
              <span>Tanda bahaya yang perlu diwaspadai</span>
            </div>
            <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {advice.watchouts.slice(0, 4).map((item, idx) => (
                <li
                  key={`${idx}-${item}`}
                  className="flex items-start gap-2.5 text-[13px] leading-snug text-[#181412]"
                >
                  <span
                    aria-hidden
                    className="comic-num-tile mt-0.5 inline-flex size-5.5 shrink-0 items-center justify-center rounded-[6px] bg-[#ffd426] font-mono text-[10.5px] font-black text-[#181412] tabular-nums"
                  >
                    {idx + 1}
                  </span>
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 2. Interactive Self-Verification Checklist with Progress Bar */}
        <div className="bg-[#fffaf0] px-4 py-4 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[13px] font-black text-[#181412]">
              <ShieldCheck
                aria-hidden
                className="size-4.5 shrink-0 text-[#149e58]"
              />
              <span>Langkah cek mandiri & pencegahan</span>
            </div>
            <span className="font-mono text-[11.5px] font-extrabold text-[#149e58] tabular-nums">
              {completedCount}/{kit.preventionSteps.length} dicek
            </span>
          </div>

          <div
            aria-hidden
            className="mt-2 h-2 w-full overflow-hidden rounded-full border border-[#181412]/25 bg-white"
          >
            <div
              className="h-full bg-[#149e58] transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>

          <ul className="mt-3 divide-y divide-[#181412]/10">
            {kit.preventionSteps.map((step, index) => {
              const checked = Boolean(checkedSteps[index]);
              return (
                <li key={step.do} className="py-2 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleStep(index)}
                    className="group flex min-h-10 w-full cursor-pointer items-start gap-2.5 rounded-[10px] px-1.5 py-1 text-left transition-colors hover:bg-[#fcf6e8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f64eb]"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "mt-0.5 inline-flex size-5.5 shrink-0 items-center justify-center rounded-[6px] border-2 border-[#181412] transition-all",
                        checked
                          ? "bg-[#149e58] text-white shadow-[1.5px_1.5px_0_#181412]"
                          : "bg-white text-transparent group-hover:bg-[#ffd426]",
                      )}
                    >
                      <Check strokeWidth={3} className="size-3" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block text-[13px] font-bold leading-snug text-[#181412]",
                          checked && "text-[#5c534c] line-through",
                        )}
                      >
                        {step.do}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] leading-snug text-[#5c534c]">
                        {step.why}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* 3. Lanjut Belajar & Latihan Simulasi */}
        <div className="grid divide-y-2 divide-[#181412]/12 sm:grid-cols-2 sm:divide-x-2 sm:divide-y-0">
          {kit.moduleLink && (
            <Link
              href={kit.moduleLink.href}
              className="group flex min-h-16 items-center justify-between gap-3 bg-[#f3f7ff] px-4 py-3.5 transition-colors hover:bg-[#e5efff] sm:px-5"
            >
              <div className="min-w-0">
                <span className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#1f64eb]">
                  <BookOpen aria-hidden className="size-3.5 shrink-0" />
                  Materi Belajar Terkait
                </span>
                <p className="mt-0.5 line-clamp-2 font-black text-[14px] leading-snug text-[#181412]">
                  {kit.moduleLink.title}
                </p>
              </div>
              <span
                aria-hidden
                className="comic-num-tile inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#1f64eb] text-white transition-transform group-hover:translate-x-0.5"
              >
                <ArrowRight className="size-4" />
              </span>
            </Link>
          )}

          <Link
            href={kit.simulationLink?.href ?? "/simulasi"}
            className="group flex min-h-16 items-center justify-between gap-3 bg-[#eefcf4] px-4 py-3.5 transition-colors hover:bg-[#dcf8e8] sm:px-5"
          >
            <div className="min-w-0">
              <span className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#149e58]">
                <Gamepad2 aria-hidden className="size-3.5 shrink-0" />
                {kit.simulationLink
                  ? `Simulasi Level ${kit.simulationLink.level} · ${kit.simulationLink.duration}`
                  : "Latihan Simulasi Interaktif"}
              </span>
              <p className="mt-0.5 line-clamp-2 font-black text-[14px] leading-snug text-[#181412]">
                {kit.simulationLink
                  ? kit.simulationLink.title
                  : "Jelajahi 9 misi latihan anti-penipuan"}
              </p>
            </div>
            <span
              aria-hidden
              className="comic-num-tile inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#149e58] text-white transition-transform group-hover:translate-x-0.5"
            >
              <ArrowRight className="size-4" />
            </span>
          </Link>
        </div>

        {/* 4. Verified Reporting Channels — crisp tonal strip, zero heavy box-in-box clutter */}
        <div className="bg-[#fff5f2] px-4 py-4 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[13px] font-black text-[#991b1b]">
              <ShieldAlert aria-hidden className="size-4 shrink-0" />
              <span>Kanal pelaporan resmi (jika sudah terlanjur)</span>
            </div>
            {showCompanionCta && (
              <Link
                href="/companion"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-[10px] border-2 border-[#181412] bg-[#ffd426] px-3 py-1.5 text-[11.5px] font-black text-[#181412] shadow-[2px_2px_0_#181412] transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0"
              >
                Periksa pesan di Companion
                <ArrowRight aria-hidden className="size-3.5" />
              </Link>
            )}
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {kit.reportChannels.map((channel) => (
              <div
                key={channel.id}
                className="flex flex-col justify-between gap-2 rounded-[12px] border-2 border-[#181412]/18 bg-white p-3"
              >
                <div>
                  <a
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-black text-[13.5px] text-[#181412] underline decoration-[#f04c2c]/70 decoration-2 underline-offset-2 hover:text-[#d42b08]"
                  >
                    {channel.label}
                    <ExternalLink aria-hidden className="size-3.5 shrink-0" />
                  </a>
                  <p className="mt-1 text-[12px] leading-snug text-[#5c534c]">
                    {channel.note}
                  </p>
                </div>

                {channel.contacts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {channel.contacts.slice(0, 2).map((contact) => {
                      const href = contactHref(contact);
                      if (!href) return null;
                      return (
                        <a
                          key={`${channel.id}-${contact.kind}-${contact.value}`}
                          href={href}
                          target={
                            contact.kind === "form" || contact.kind === "wa"
                              ? "_blank"
                              : undefined
                          }
                          rel={
                            contact.kind === "form" || contact.kind === "wa"
                              ? "noopener noreferrer"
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
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
