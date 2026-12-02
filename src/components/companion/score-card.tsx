"use client";

import {
  ArrowRight,
  Cpu,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import * as React from "react";
import { VerdictEmblemArt } from "@/components/companion/agent-illustrations";
import { AGENT_SEQUENCE } from "@/components/companion/agents";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  type AgentTrace,
  STAGE_LABEL,
  type StageStatus,
} from "@/lib/contracts/agent-run";
import { RISK_LABEL, type Risk, type ScoreResult } from "@/lib/contracts/score";
import {
  type SemanticOpinion,
  shouldShowSecondOpinion,
} from "@/lib/contracts/semantic";
import { modusFor } from "@/lib/modus";
import { cn } from "@/lib/utils";

/**
 * ScoreCard — 3D retro-comic verdict hero with precision-centered animated risk gauge.
 *
 * Colour comes strictly from the risk band (never from raw numbers), and the
 * two honesty rules remain intact:
 *  a. A verdict with no weighted finding says nothing matched (`Belum dikenali`).
 *  b. Coverage is read from the trace, never assumed.
 */

interface RiskTheme {
  headerBg: string;
  headerTitleClass: string;
  stageBg: string;
  stampBg: string;
  stampText: string;
  scoreFill: string;
  arcStroke: string;
  needleFill: string;
  badgeIcon: "alert" | "warn" | "safe" | "neutral";
}

const RISK_THEME: Record<Risk, RiskTheme> = {
  bersih: {
    headerBg: "comic-halftone-emerald",
    headerTitleClass: "comic-3d-header-white",
    stageBg: "bg-[#f2fdf6]",
    stampBg: "bg-[#149e58]",
    stampText: "text-white",
    scoreFill: "text-[#149e58]",
    arcStroke: "#149e58",
    needleFill: "#149e58",
    badgeIcon: "safe",
  },
  rendah: {
    headerBg: "comic-halftone-emerald",
    headerTitleClass: "comic-3d-header-white",
    stageBg: "bg-[#f2fdf6]",
    stampBg: "bg-[#149e58]",
    stampText: "text-white",
    scoreFill: "text-[#149e58]",
    arcStroke: "#149e58",
    needleFill: "#149e58",
    badgeIcon: "safe",
  },
  mencurigakan: {
    headerBg: "comic-halftone-amber",
    headerTitleClass: "comic-3d-header-gold",
    stageBg: "bg-[#fffbeb]",
    stampBg: "bg-[#ffd426]",
    stampText: "text-[#181412]",
    scoreFill: "text-[#f59e0b]",
    arcStroke: "#f59e0b",
    needleFill: "#f04c2c",
    badgeIcon: "warn",
  },
  tinggi: {
    headerBg: "comic-halftone-crimson",
    headerTitleClass: "comic-3d-header-white",
    stageBg: "bg-[#fff5f3]",
    stampBg: "bg-[#d92d20]",
    stampText: "text-white",
    scoreFill: "text-[#f04c2c]",
    arcStroke: "#d92d20",
    needleFill: "#d92d20",
    badgeIcon: "alert",
  },
};

const CLEAN_THEME: RiskTheme = {
  headerBg: "comic-halftone-slate",
  headerTitleClass: "comic-3d-header-white",
  stageBg: "bg-[#fcf6e8]",
  stampBg: "bg-[#2b2623]",
  stampText: "text-[#ffd426]",
  scoreFill: "text-[#149e58]",
  arcStroke: "#149e58",
  needleFill: "#181412",
  badgeIcon: "neutral",
};

const STAGE_NOTE: Record<StageStatus, string> = {
  menunggu: "belum",
  berjalan: "berjalan",
  selesai: "diperiksa",
  temuan: "diperiksa",
  dilewati: "dilewati",
  gagal: "gagal",
};

/**
 * Animated 3D semicircular comic speedometer gauge (0–100).
 *
 * The pointer needle rotates inside a parent `<g transform="translate(cx, cy)">`
 * around local origin `(0, 0)`, locking its base mathematically dead-center on
 * the golden hub circle at every angle (`-90°` to `+90°`) across all browsers.
 */
function RiskGauge3D({
  score,
  theme,
  reduced,
}: {
  score: number;
  theme: RiskTheme;
  reduced: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const [displayScore, setDisplayScore] = React.useState(reduced ? clamped : 0);

  React.useEffect(() => {
    if (reduced) {
      setDisplayScore(clamped);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const duration = 680;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Ease-out cubic
      const eased = 1 - (1 - t) ** 3;
      setDisplayScore(Math.round(clamped * eased));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [clamped, reduced]);

  // Semicircle geometry: exact center (110, 108), radius 78
  const radius = 78;
  const cx = 110;
  const cy = 108;
  const arcPath = `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`;
  // 0 → -90° (pointing straight left), 50 → 0° (straight up), 100 → +90° (straight right)
  const needleAngle = -90 + (clamped / 100) * 180;
  const needleTransition = reduced
    ? { duration: 0 }
    : {
        type: "spring" as const,
        stiffness: 112,
        damping: 14,
        mass: 0.9,
      };

  const ticks = [0, 25, 50, 75, 100];

  return (
    <div
      className="relative flex w-[188px] shrink-0 flex-col items-center justify-center select-none sm:w-[206px]"
      aria-hidden
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 220 132"
        className="h-auto w-full overflow-visible drop-shadow-[0_2px_0_rgba(24,20,18,0.12)]"
      >
        {/* 3D offset comic shadow behind dial arc */}
        <path
          d={arcPath}
          fill="none"
          stroke="#181412"
          strokeWidth={24}
          strokeLinecap="round"
          transform="translate(4, 4)"
          opacity={0.92}
        />

        {/* Ink outer outline for the dial track */}
        <path
          d={arcPath}
          fill="none"
          stroke="#181412"
          strokeWidth={24}
          strokeLinecap="round"
        />

        {/* Parchment recessed gauge trough */}
        <path
          d={arcPath}
          fill="none"
          stroke="#f5ecdc"
          strokeWidth={18}
          strokeLinecap="round"
        />

        {/* Subtle 3-zone reference rail inside track */}
        <path
          d="M 32 108 A 78 78 0 0 1 64 45"
          fill="none"
          stroke="#149e58"
          strokeWidth={18}
          strokeLinecap="round"
          opacity={0.18}
        />
        <path
          d="M 64 45 A 78 78 0 0 1 156 45"
          fill="none"
          stroke="#ffd426"
          strokeWidth={18}
          opacity={0.25}
        />
        <path
          d="M 156 45 A 78 78 0 0 1 188 108"
          fill="none"
          stroke="#d92d20"
          strokeWidth={18}
          strokeLinecap="round"
          opacity={0.22}
        />

        {/* Animated active score fill arc */}
        {clamped > 0 && (
          <motion.path
            d={arcPath}
            fill="none"
            stroke={theme.arcStroke}
            strokeWidth={18}
            strokeLinecap="round"
            initial={
              reduced ? { pathLength: clamped / 100 } : { pathLength: 0 }
            }
            animate={{ pathLength: clamped / 100 }}
            transition={
              reduced
                ? { duration: 0 }
                : { duration: 0.78, ease: [0.16, 1, 0.3, 1] }
            }
          />
        )}

        {/* Specular comic gloss line along the active arc */}
        {clamped > 4 && (
          <motion.path
            d={arcPath}
            fill="none"
            stroke="#ffffff"
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={0.5}
            initial={
              reduced ? { pathLength: clamped / 100 } : { pathLength: 0 }
            }
            animate={{ pathLength: clamped / 100 }}
            transition={
              reduced
                ? { duration: 0 }
                : { duration: 0.78, ease: [0.16, 1, 0.3, 1] }
            }
          />
        )}

        {/* Crisp radial tick marks */}
        {ticks.map((value) => {
          const deg = -180 + (value / 100) * 180;
          const rad = (deg * Math.PI) / 180;
          const innerR = 59;
          const outerR = 66;
          const x1 = cx + Math.cos(rad) * innerR;
          const y1 = cy + Math.sin(rad) * innerR;
          const x2 = cx + Math.cos(rad) * outerR;
          const y2 = cy + Math.sin(rad) * outerR;
          return (
            <line
              key={value}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#181412"
              strokeWidth={2.2}
              strokeLinecap="round"
              opacity={0.65}
            />
          );
        })}

        {/* Synchronized 3D drop shadow of pointer needle (separate pivot so it never skews center) */}
        <g transform={`translate(${cx + 2.5}, ${cy + 2.5})`}>
          <motion.g
            style={{ transformOrigin: "0px 0px" }}
            initial={reduced ? { rotate: needleAngle } : { rotate: -90 }}
            animate={{ rotate: needleAngle }}
            transition={needleTransition}
          >
            <polygon
              points="-5.5,6 5.5,6 1.2,-62 0,-66 -1.2,-62"
              fill="#181412"
              opacity={0.28}
            />
          </motion.g>
        </g>

        {/* Precision-centered 3D comic pointer needle locked to exact hub (cx, cy) */}
        <g data-gauge-needle-pivot transform={`translate(${cx}, ${cy})`}>
          <motion.g
            style={{ transformOrigin: "0px 0px" }}
            initial={reduced ? { rotate: needleAngle } : { rotate: -90 }}
            animate={{ rotate: needleAngle }}
            transition={needleTransition}
          >
            <polygon
              points="-5.5,6 5.5,6 1.2,-62 0,-66 -1.2,-62"
              fill={theme.needleFill}
              stroke="#181412"
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <line
              x1={0}
              y1={-6}
              x2={0}
              y2={-52}
              stroke="#ffffff"
              strokeWidth={1.6}
              strokeLinecap="round"
              opacity={0.55}
            />
          </motion.g>
        </g>

        {/* Layered comic center ink hub dead-center at (cx, cy) */}
        <circle cx={cx + 2} cy={cy + 2} r={12} fill="#181412" opacity={0.26} />
        <circle
          cx={cx}
          cy={cy}
          r={11.5}
          fill="#ffd426"
          stroke="#181412"
          strokeWidth={3}
        />
        <circle
          cx={cx - 3.2}
          cy={cy - 3.2}
          r={2.2}
          fill="#fffdf9"
          opacity={0.85}
        />
        <circle cx={cx} cy={cy} r={4} fill="#181412" />

        {/* Scale anchors 0 and 100 */}
        <text
          x={26}
          y={126}
          fontSize="10"
          fontWeight="900"
          fill="#5c534c"
          textAnchor="middle"
        >
          0
        </text>
        <text
          x={194}
          y={126}
          fontSize="10"
          fontWeight="900"
          fill="#5c534c"
          textAnchor="middle"
        >
          100
        </text>
      </svg>

      {/* Live animated numeric readout (decorative duplicate of accessible score) */}
      <div className="-mt-2 flex items-baseline gap-1">
        <span
          className={cn(
            "comic-3d-score tabular font-black text-[2.15rem] leading-none",
            theme.scoreFill,
          )}
        >
          {displayScore}
        </span>
        <span className="font-mono font-black text-[13px] text-[#5c534c]">
          /100
        </span>
      </div>
    </div>
  );
}

/**
 * A model reading that disagrees upward with the engine. Shown beside the
 * engine number, never instead of it.
 */
function SecondOpinion({
  opinion,
  engineScore,
}: {
  opinion: SemanticOpinion;
  engineScore: number;
}) {
  return (
    <section className="rounded-[16px] border border-[#181412]/20 bg-[#fffaf0] p-4">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <h3 className="font-black text-[#9a4a08] text-xs uppercase tracking-wider">
          Opini kedua
        </h3>
        <p className="tabular font-black text-[#d97706] text-lg">
          {opinion.score}
          <span className="font-bold text-[#5c534c] text-xs">/100</span>
        </p>
        <span className="rounded-[6px] border-[1.5px] border-[#181412] bg-[#ffd426] px-2 py-0.5 font-black text-[11px] text-[#181412]">
          Perlu ditinjau
        </span>
        <span className="font-semibold text-[#5c534c] text-xs">
          keyakinan {Math.round(opinion.confidence * 100)}%
        </span>
      </div>
      <p className="mt-2 text-[13.5px] leading-relaxed text-[#181412]">
        {opinion.rationale}
      </p>
      <ul className="mt-2.5 flex flex-col divide-y divide-[#181412]/10 border-[#181412]/12 border-t border-dashed pt-1">
        {opinion.signals.map((signal) => (
          <li
            key={`${signal.label}-${signal.quote}`}
            className="py-2 first:pt-1.5 last:pb-0.5"
          >
            <p className="font-bold text-[13px] text-[#181412]">
              {signal.label}
              {signal.mechanism ? (
                <span className="font-medium text-[#5c534c] text-xs">
                  {" "}
                  · {signal.mechanism}
                </span>
              ) : null}
            </p>
            <p className="mt-0.5 text-[#5c534c] text-xs italic">
              “{signal.quote}”
            </p>
          </li>
        ))}
      </ul>
      {opinion.advice.length > 0 ? (
        <ol className="mt-3 flex flex-col gap-1.5 border-[#181412]/12 border-t border-dashed pt-2.5">
          {opinion.advice.map((step, index) => (
            <li key={step} className="flex items-start gap-2 text-[13px]">
              <span className="comic-num-tile mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-[#ffd426] font-mono text-[10px] font-black text-[#181412] tabular-nums">
                {index + 1}
              </span>
              <span className="text-[#181412]">{step}</span>
            </li>
          ))}
        </ol>
      ) : null}
      <p className="mt-2.5 text-[#5c534c] text-xs leading-snug">
        Skor engine tetap {engineScore}/100. Opini kedua adalah indikasi
        tambahan dari model, bukan pengganti skor.
      </p>
    </section>
  );
}

export function ScoreCard({
  result,
  trace,
  showEscalation = true,
  showLinks = true,
  compact = false,
  className,
}: {
  result: ScoreResult;
  /** What the pipeline actually did; the coverage line is read from it. */
  trace?: AgentTrace | null;
  /** Off in the chat: the conversation already includes immediate next steps. */
  showEscalation?: boolean;
  /** Off in the chat: unified action kit below is the single source of links. */
  showLinks?: boolean;
  /** Verdict-only hero mode used inside the Companion chat stack. */
  compact?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion() ?? false;
  const modus = modusFor(result.relatedModule);
  const findings = result.signals.filter((signal) => signal.weight > 0);
  const clean = findings.length === 0;
  const theme = clean ? CLEAN_THEME : RISK_THEME[result.risk];
  const review = shouldShowSecondOpinion(result)
    ? (result.semantic ?? null)
    : null;

  const stageById = new Map(
    (trace?.stages ?? []).map((stage) => [stage.id, stage]),
  );
  const inspected = AGENT_SEQUENCE.filter((agent) => {
    const status = stageById.get(agent)?.status;
    return status === "selesai" || status === "temuan";
  }).length;

  const topSignal = findings[0];

  return (
    <motion.section
      data-testid="score-card"
      aria-label="Ringkasan skor risiko"
      initial={reduced ? false : { opacity: 0, y: 12, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      className={cn("relative pt-3.5", className)}
    >
      {/* Centered top-edge riveted golden heading plaque (zero repetitive checkered bar) */}
      <div className="pointer-events-none relative z-20 -mb-3.5 flex justify-center px-3">
        <span className="comic-sticker pointer-events-auto inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-5 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-[0.12em]">
          <span
            aria-hidden
            className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
          />
          {theme.badgeIcon === "alert" ? (
            <ShieldAlert
              aria-hidden
              className="size-3.5 shrink-0 text-[#d92d20]"
            />
          ) : theme.badgeIcon === "warn" ? (
            <TriangleAlert
              aria-hidden
              className="size-3.5 shrink-0 text-[#b45309]"
            />
          ) : (
            <ShieldCheck
              aria-hidden
              className="size-3.5 shrink-0 text-[#149e58]"
            />
          )}
          <span>{clean ? "HASIL PEMERIKSAAN" : "VONIS RISIKO LUMINA"}</span>
          <span
            aria-hidden
            className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
          />
        </span>
      </div>

      <div className="comic-card overflow-hidden bg-[#fffdf9]">
        {/* Halftone Verdict Banner with corner rivets */}
        <div
          className={cn(
            "relative border-[#181412] border-b-2 px-4 pt-6 pb-3 sm:px-5",
            theme.headerBg,
          )}
        >
          <span
            aria-hidden
            className="comic-rivet absolute top-2.5 left-3 hidden sm:block"
          />
          <span
            aria-hidden
            className="comic-rivet absolute top-2.5 right-3 hidden sm:block"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={cn(
                "font-black text-[12.5px] tracking-wide uppercase",
                theme.headerTitleClass,
              )}
            >
              {clean
                ? "Belum ada sinyal berisiko"
                : `Tingkat risiko · ${RISK_LABEL[result.risk]}`}
            </span>

            {modus && !clean ? (
              <span className="inline-flex items-center gap-1 rounded-[8px] border-2 border-[#181412] bg-[#fffdf9] px-2.5 py-0.5 font-mono text-[11px] font-black text-[#181412] shadow-[2px_2px_0_#181412]">
                <Sparkles aria-hidden className="size-3 text-[#f04c2c]" />
                Modus #{String(modus.no).padStart(2, "0")}
              </span>
            ) : null}
          </div>
        </div>

        {/* Main 3D Gauge + Verdict Hero Stage */}
        <div
          className={cn(
            "border-[#181412] border-b-2 px-4 py-4 sm:px-5 sm:py-5",
            theme.stageBg,
          )}
        >
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-6">
            <RiskGauge3D score={result.score} theme={theme} reduced={reduced} />

            <div className="flex min-w-0 flex-1 flex-col items-center text-center sm:items-start sm:text-left">
              {/* Accessible exact score + Comic Risk Stamp + Animated SVG Verdict Emblem */}
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
                <p className="sr-only">
                  {result.score}
                  <span>/100</span>
                </p>
                <VerdictEmblemArt
                  kind={theme.badgeIcon}
                  className="size-10 shrink-0"
                />
                <span
                  className={cn(
                    "inline-flex -rotate-1 items-center rounded-[10px] border-2 border-[#181412] px-3 py-1 font-black text-[12.5px] uppercase tracking-wide shadow-[2.5px_2.5px_0_#181412]",
                    theme.stampBg,
                    theme.stampText,
                  )}
                >
                  {clean ? "Belum dikenali" : RISK_LABEL[result.risk]}
                </span>

                {findings.length > 0 ? (
                  <span className="font-mono text-[11.5px] font-extrabold text-[#5c534c] tabular-nums">
                    {findings.length} sinyal terdeteksi
                  </span>
                ) : null}
              </div>

              {modus && !clean ? (
                <h2 className="mt-2.5 text-balance font-black text-[19px] leading-snug text-[#181412] sm:text-[21px]">
                  {modus.nama}
                </h2>
              ) : clean ? (
                <h2 className="mt-2.5 text-balance font-black text-[17px] leading-snug text-[#181412]">
                  Belum ada pola penipuan yang cocok
                </h2>
              ) : null}

              {topSignal && !clean ? (
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#3d3530]">
                  <strong className="font-extrabold text-[#181412]">
                    Sinyal terkuat:
                  </strong>{" "}
                  {topSignal.label}
                  {topSignal.evidence ? (
                    <span className="text-[#5c534c]">
                      {" "}
                      — “{topSignal.evidence}”
                    </span>
                  ) : null}
                </p>
              ) : null}

              {review ? (
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-[10px] border border-[#181412]/25 bg-[#fffaf0] px-3 py-1.5">
                  <span className="font-extrabold text-[11px] text-[#9a4a08] uppercase tracking-wide">
                    Opini kedua
                  </span>
                  <p className="tabular font-black text-[#d97706] text-base">
                    {review.score}
                    <span className="font-bold text-[#5c534c] text-xs">
                      /100
                    </span>
                  </p>
                  <span className="rounded-[5px] border border-[#181412] bg-[#ffd426] px-1.5 py-0.5 font-black text-[10px] text-[#181412]">
                    Perlu ditinjau
                  </span>
                </div>
              ) : null}

              {result.hardOverride ? (
                <p className="mt-2.5 flex items-start gap-1.5 rounded-[10px] bg-[#fee2e2] px-3 py-2 text-left font-bold text-[#991b1b] text-xs leading-snug">
                  <TriangleAlert
                    aria-hidden
                    className="mt-0.5 size-3.5 shrink-0"
                  />
                  <span>
                    Indikator keras — permintaan OTP/PIN/password otomatis
                    berisiko tinggi, apa pun skornya.
                  </span>
                </p>
              ) : null}

              {result.source === "consensus" ? (
                <p className="mt-2 text-[#5c534c] text-xs font-semibold">
                  Dinilai Lumina dari konsensus{" "}
                  {result.consensus?.agents.length ?? 0} agen
                  {result.baselineScore !== undefined &&
                  result.baselineScore !== result.score
                    ? ` · Engine ${result.baselineScore} · akhir ${result.score}`
                    : ""}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        {/* Optional Extended Details (non-compact standalone mode) */}
        {(!compact ||
          review ||
          (modus && !clean && showLinks) ||
          (result.risk === "tinggi" && showEscalation)) && (
          <div className="flex flex-col gap-4 px-4 py-4 sm:px-5">
            {!compact ? (
              clean ? (
                <section>
                  <h3 className="font-black text-[#5c534c] text-xs uppercase tracking-wider">
                    Hasil
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#181412]">
                    {review
                      ? `Aturan deterministik tidak menemukan pola, tetapi opini kedua menemukan indikasi tambahan. Skor engine tetap ${result.score}; ini sinyal untuk ditinjau, bukan bukti pesan aman.`
                      : "Tidak ada pola penipuan yang cocok pada pesan ini. Skor 0 berarti aturan tidak mengenali polanya, bukan bukti pesan aman."}
                  </p>
                  <p className="mt-1 text-[#5c534c] text-xs leading-snug">
                    Kalau pesan meminta uang, OTP, atau data pribadi, verifikasi
                    lewat kanal resmi yang kamu ketik sendiri.
                  </p>
                </section>
              ) : (
                <>
                  <section>
                    <h3 className="font-black text-[#5c534c] text-xs uppercase tracking-wider">
                      Kenapa
                    </h3>
                    <ul className="mt-2 flex flex-col divide-y divide-[#181412]/10 border-[#181412]/12 border-t border-dashed">
                      {findings.map((signal, index) => (
                        <li
                          key={`${signal.label}-${signal.evidence}`}
                          className="py-2.5 first:pt-2 last:pb-0.5"
                          style={{
                            animationDelay: `${Math.min(index, 8) * 35}ms`,
                          }}
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-bold text-sm text-[#181412]">
                              {signal.label}
                            </p>
                            {signal.source === "consensus" ? (
                              <span className="rounded-[5px] border border-[#181412] bg-[#ffd426] px-1.5 py-0.5 font-extrabold text-[10px] text-[#181412]">
                                konsensus agen
                              </span>
                            ) : null}
                          </div>
                          {signal.evidence ? (
                            <p className="mt-1 text-[#5c534c] text-xs">
                              Kutipan:{" "}
                              <span className="font-semibold text-[#181412]">
                                “{signal.evidence}”
                              </span>
                            </p>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section>
                    <h3 className="font-black text-[#5c534c] text-xs uppercase tracking-wider">
                      Yang perlu dilakukan
                    </h3>
                    <ol className="mt-2 flex flex-col gap-1.5">
                      {result.advice.map((step, index) => (
                        <li
                          key={step}
                          className="flex items-start gap-2 text-sm"
                        >
                          <span className="comic-num-tile mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-[#ffd426] font-mono text-[10px] font-black text-[#181412] tabular-nums">
                            {index + 1}
                          </span>
                          <span className="text-[#181412]">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </section>
                </>
              )
            ) : null}

            {review ? (
              <SecondOpinion opinion={review} engineScore={result.score} />
            ) : null}

            {trace && !compact ? (
              <section>
                <h3 className="font-black text-[#5c534c] text-xs uppercase tracking-wider">
                  Yang diperiksa
                </h3>
                <ul className="mt-2 flex flex-col gap-1">
                  {AGENT_SEQUENCE.map((agent) => {
                    const stage = stageById.get(agent);
                    const status = stage?.status ?? "menunggu";
                    return (
                      <li
                        key={agent}
                        className="flex items-baseline justify-between gap-3 text-xs"
                      >
                        <span className="font-semibold text-[#181412]">
                          {STAGE_LABEL[agent].label}
                        </span>
                        <span className="shrink-0 text-[#5c534c]">
                          {STAGE_NOTE[status]}
                          {stage?.note ? ` — ${stage.note}` : ""}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <p className="tabular mt-2 font-semibold text-[#5c534c] text-xs">
                  {inspected} dari {AGENT_SEQUENCE.length} agen benar-benar
                  memeriksa pesan ini
                </p>
              </section>
            ) : null}

            {modus && !clean && showLinks ? (
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href={`/belajar/${modus.no}`}
                  data-pressable
                  className="group inline-flex min-h-10 items-center gap-1.5 rounded-[10px] border-2 border-[#181412] bg-[#1f64eb] px-3.5 py-2 font-black text-white text-sm shadow-[2.5px_2.5px_0_#181412] transition-transform hover:-translate-y-0.5"
                >
                  Pelajari pola ini
                  <ArrowRight
                    aria-hidden
                    className="size-3.5 transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
                {modus.scenarioId ? (
                  <Link
                    href={`/simulasi/${modus.scenarioId}`}
                    data-pressable
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-[10px] border-2 border-[#181412] bg-[#149e58] px-3.5 py-2 font-black text-white text-sm shadow-[2.5px_2.5px_0_#181412] transition-transform hover:-translate-y-0.5"
                  >
                    Coba simulasi
                  </Link>
                ) : null}
              </div>
            ) : null}

            {result.risk === "tinggi" && showEscalation ? (
              <Alert
                variant="destructive"
                className="border-2 border-[#181412] bg-[#fff5f2]"
              >
                <TriangleAlert aria-hidden />
                <AlertTitle className="font-black text-[#991b1b]">
                  Ini sedang terjadi?
                </AlertTitle>
                <AlertDescription className="text-[#3d3530]">
                  Kalau uang sudah terkirim atau OTP sudah diberikan, hentikan
                  komunikasi dan segera hubungi bank atau penyedia akun melalui
                  kanal resmi dari perangkat lain yang aman.
                </AlertDescription>
              </Alert>
            ) : null}
          </div>
        )}

        {/* Clean Unboxed Trust Footer — zero pill clutter */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-[#181412]/15 border-t-2 bg-[#fcf6e8] px-4 py-2.5 text-[11.5px] font-bold text-[#5c534c] sm:px-5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Cpu aria-hidden className="size-3.5 shrink-0 text-[#149e58]" />
            <span className="text-[#181412]">Deterministik</span>
            <span aria-hidden className="text-[#181412]/35">
              ·
            </span>
            <span>Skor dihitung di perangkat</span>
          </div>
          {!clean && result.score >= 70 ? (
            <span className="font-extrabold text-[#b91c1c]">
              Jeda 10 detik sebelum bertindak
            </span>
          ) : null}
        </div>
      </div>
    </motion.section>
  );
}
