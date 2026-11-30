"use client";

import {
  Award,
  CheckCircle2,
  ChevronRight,
  CircleDashed,
  FileText,
  Layers,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useId } from "react";
import {
  ProgressRing,
  useAccountProgress,
  useStoredProgress,
} from "@/components/belajar/belajar-progress";
import { CoverIcon } from "@/components/belajar/modul-visual";
import { Mascot } from "@/components/brand/mascot";
import { Card } from "@/components/ui/card";

import { cn } from "@/lib/utils";

/**
 * Right rail of the catalog, shaped like a collectible retro-comic Player Pass
 * ("Kartu Akademi Lumina"), inked Module Map, Cumulative Progress chart, and
 * Upcoming Quest queue. Every number is real: completion comes from the account
 * snapshot, the module map from PostgreSQL, and `readyModules` is the list the
 * server says is actually written.
 *
 * It renders skeletons until mount, so server HTML never claims "0 selesai"
 * and hydration never swaps a different number in.
 */

function Panel({
  title,
  badge,
  accentStrip = false,
  bodyClassName,
  children,
}: {
  title: string;
  badge?: React.ReactNode;
  accentStrip?: boolean;
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="comic-card gap-0 overflow-hidden rounded-[22px] bg-white py-0 ring-0">
      {accentStrip ? (
        <div className="comic-checker-strip h-2.5 w-full" aria-hidden />
      ) : null}
      <div className="flex items-center justify-between gap-2 border-[#181412] border-b-[2.5px] bg-[#181412] px-4 py-2.5">
        <h2 className="font-black text-[#ffd426] text-[11px] uppercase tracking-[0.14em]">
          {title}
        </h2>
        {badge}
      </div>
      <div className={cn("p-4", bodyClassName)}>{children}</div>
    </Card>
  );
}

function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length < 2) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

function ProgressChart({
  completed,
  focusNo,
  total,
}: {
  completed: number[];
  focusNo: number;
  total: number;
}) {
  const { modules: MODUS } = useAccountProgress();
  const fillId = `chart-fill-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const x0 = 20;
  const x1 = 332;
  const yTop = 22;
  const yBottom = 118;

  const points = MODUS.map((m, index) => {
    const cum = MODUS.slice(0, index + 1).filter((x) =>
      completed.includes(x.no),
    ).length;
    return {
      no: m.no,
      cum,
      x: x0 + index * ((x1 - x0) / Math.max(1, total - 1)),
      y: yBottom - (cum / total) * (yBottom - yTop),
    };
  });

  const found = points.findIndex((p) => p.no === focusNo);
  const active = points[found >= 0 ? found : points.length - 1];
  const d = smoothPath(points);
  const tipX = Math.min(Math.max(active.x - 58, 6), 230);
  const tipY = Math.max(active.y - 36, 4);

  return (
    <div className="comic-paper-ruled rounded-xl border-2 border-[#181412] p-3 shadow-[2.5px_2.5px_0_#181412]">
      <svg
        viewBox="0 0 352 130"
        role="img"
        aria-label={`Progres kumulatif: ${active.cum} dari ${total} modul selesai`}
        className="h-24 w-full overflow-visible"
      >
        <defs>
          <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1f64eb" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#1f64eb" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Subtle comic baseline ticks */}
        <line
          x1={x0}
          y1={yTop}
          x2={x1}
          y2={yTop}
          stroke="#181412"
          strokeOpacity="0.1"
          strokeDasharray="4 4"
        />
        <line
          x1={x0}
          y1={(yTop + yBottom) / 2}
          x2={x1}
          y2={(yTop + yBottom) / 2}
          stroke="#181412"
          strokeOpacity="0.1"
          strokeDasharray="4 4"
        />

        <path
          d={`${d} L ${x1} ${yBottom} L ${x0} ${yBottom} Z`}
          fill={`url(#${fillId})`}
        />

        <rect
          x={active.x - 8}
          y={active.y}
          width="16"
          height={yBottom - active.y}
          rx="4"
          fill="#ffd426"
          fillOpacity="0.55"
        />

        <path
          d={d}
          fill="none"
          stroke="#181412"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {points.map((point) => {
          const isActive = point.no === active.no;
          return (
            <circle
              key={point.no}
              cx={point.x}
              cy={point.y}
              r={isActive ? 5.5 : 3.5}
              fill={isActive ? "#ef4423" : "#ffffff"}
              stroke="#181412"
              strokeWidth="2.4"
            />
          );
        })}

        <g transform={`translate(${tipX}, ${tipY})`}>
          <rect
            width="116"
            height="24"
            rx="8"
            fill="#181412"
            stroke="#ffd426"
            strokeWidth="1.8"
          />
          <text
            x="58"
            y="15.5"
            textAnchor="middle"
            fill="#ffd426"
            fontSize="9.5"
            fontWeight="900"
          >
            {active.cum} modul selesai
          </text>
        </g>
      </svg>

      <div className="mt-2 flex items-center justify-between border-[#181412]/15 border-t-2 border-dashed px-1 pt-2 font-bold text-[10.5px] text-[#4a433e]">
        <span>
          Aktif:{" "}
          <strong className="font-black text-[#181412]">
            Modul {String(active.no).padStart(2, "0")}
          </strong>
        </span>
        <span className="inline-flex items-center gap-1 rounded-md border border-[#181412] bg-[#dbeafe] px-2 py-0.5 font-black text-[#1f64eb] text-[10px]">
          <TrendingUp aria-hidden className="size-3" />
          {active.cum} modul selesai
        </span>
      </div>
    </div>
  );
}

const UPCOMING_ACCENTS = [
  {
    tile: "bg-[#ffd426] text-[#181412]",
    spine: "border-l-[#ffd426]",
  },
  {
    tile: "bg-[#1f64eb] text-white",
    spine: "border-l-[#1f64eb]",
  },
  {
    tile: "bg-[#f05a1a] text-white",
    spine: "border-l-[#f05a1a]",
  },
];

export function BelajarAside({ readyModules }: { readyModules: number[] }) {
  const { modules: MODUS } = useAccountProgress();
  const progress = useStoredProgress();
  const ready = new Set(readyModules);
  const total = MODUS.length;

  const completed = progress?.completedModules ?? [];
  const done = completed.length;
  const pct = Math.min(100, Math.round((done / total) * 100));

  const next = MODUS.filter(
    (m) => ready.has(m.no) && !completed.includes(m.no),
  ).sort((a, b) => a.no - b.no)[0];

  const lastCompletedNo = [...completed].sort((a, b) => a - b).pop();
  const focus = next ?? MODUS.find((m) => m.no === lastCompletedNo) ?? MODUS[0];

  const upcoming = MODUS.filter((m) => !completed.includes(m.no))
    .sort((a, b) => a.no - b.no)
    .slice(0, 3);

  const rankLabel =
    done >= total
      ? "Master Anti-Modus"
      : done >= 6
        ? "Penjaga Elit"
        : done >= 1
          ? "Siaga Aktif"
          : "Mulai Misi";

  const secondaryStats = [
    {
      label: "Lencana",
      value: progress ? progress.badges.length : "—",
      Icon: Award,
      cardBg: "bg-[#fff8dc]",
      iconBg: "bg-[#ffd426] text-[#181412]",
    },
    {
      label: "Modul",
      value: total,
      Icon: Layers,
      cardBg: "bg-[#eff6ff]",
      iconBg: "bg-[#1f64eb] text-white",
    },
    {
      label: "Lengkap",
      value: readyModules.length,
      Icon: FileText,
      cardBg: "bg-[#fff7ed]",
      iconBg: "bg-[#f05a1a] text-white",
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Card 1: Collectible Retro-Comic Academy Player Pass */}
      <Card className="comic-card gap-0 overflow-hidden rounded-[24px] bg-[#fffdf8] py-0 ring-0">
        <div className="comic-checker-strip h-3 w-full" aria-hidden />

        {/* Flush dotted cobalt blueprint crest — zero inner shadow glitch */}
        <div className="comic-blueprint-panel comic-inset-header relative flex h-[96px] items-start justify-between px-3.5 pt-3">
          <span aria-hidden className="comic-rivet absolute top-2.5 left-2.5" />
          <span
            aria-hidden
            className="comic-rivet absolute top-2.5 right-2.5"
          />
          <span
            aria-hidden
            className="comic-rivet absolute bottom-2.5 left-2.5"
          />
          <span
            aria-hidden
            className="comic-rivet absolute right-2.5 bottom-2.5"
          />

          <span className="ml-3.5 inline-flex -rotate-1 items-center gap-1 rounded-lg border-2 border-[#181412] bg-[#ffd426] px-2.5 py-0.5 font-black text-[#181412] text-[9.5px] uppercase tracking-wider shadow-[2px_2px_0_#181412]">
            <Sparkles aria-hidden className="size-3 stroke-[2.6]" />
            Kartu Akademi
          </span>

          <div className="comic-coral-box mr-3.5 flex size-10 rotate-3 items-center justify-center rounded-xl p-1">
            <Mascot effect className="size-8" />
          </div>
        </div>

        {/* Overlapping Mastery Medallion & Rank Banner */}
        <div className="relative -mt-11 flex flex-col items-center px-4">
          <div className="relative rounded-full border-[2.5px] border-[#181412] bg-[#ffd426] p-1.5 shadow-[0_4px_0_#181412]">
            <span className="flex items-center justify-center rounded-full border-2 border-[#181412] bg-white p-0.5">
              {progress ? (
                <ProgressRing pct={pct} size={74} />
              ) : (
                <CircleDashed
                  aria-hidden
                  className="size-[74px] animate-pulse p-2 text-line"
                />
              )}
            </span>
          </div>

          <span className="comic-sticker -mt-2 inline-flex items-center gap-1 rounded-full bg-[#181412] px-3 py-0.5 font-black text-[#ffd426] text-[9.5px] uppercase tracking-[0.14em]">
            ★ {rankLabel} ★
          </span>

          <h2 className="mt-2 font-black text-[#181412] text-base uppercase tracking-tight">
            Belajar
          </h2>
          <p className="font-bold text-[#574c44] text-[11px]">Data di akunmu</p>
        </div>

        {/* Structured 2 + 3 Color-Blocked Arcade Stat Grid */}
        <div className="space-y-2 p-3.5 pt-3">
          {/* Primary 2-up hero stat cards */}
          <div className="grid grid-cols-2 gap-2">
            <div className="comic-card-sm flex items-center gap-2.5 rounded-xl bg-[#dcfce7] px-3 py-2.5">
              <span
                aria-hidden
                className="comic-num-tile inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#22c55e] text-[#181412]"
              >
                <CheckCircle2 className="size-4 stroke-[2.8]" />
              </span>
              <div className="min-w-0 leading-tight">
                <span className="tabular block font-black text-[#181412] text-lg leading-none">
                  {progress ? done : "—"}
                </span>
                <span className="mt-1 block font-black text-[#14532d] text-[10px] uppercase tracking-wider">
                  Selesai
                </span>
              </div>
            </div>

            <div className="comic-card-sm flex items-center gap-2.5 rounded-xl bg-[#fff3bf] px-3 py-2.5">
              <span
                aria-hidden
                className="comic-num-tile inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#ef4423] text-white"
              >
                <CircleDashed className="size-4 stroke-[2.8]" />
              </span>
              <div className="min-w-0 leading-tight">
                <span className="tabular block font-black text-[#181412] text-lg leading-none">
                  {progress ? total - done : "—"}
                </span>
                <span className="mt-1 block font-black text-[#9a3412] text-[10px] uppercase tracking-wider">
                  Tersisa
                </span>
              </div>
            </div>
          </div>

          {/* Secondary 3-up tactile scoreboard chips */}
          <div className="grid grid-cols-3 gap-2">
            {secondaryStats.map(({ label, value, Icon, cardBg, iconBg }) => (
              <div
                key={label}
                className={cn(
                  "flex flex-col items-center justify-center rounded-xl border-2 border-[#181412] px-1.5 py-2 shadow-[2px_2px_0_#181412]",
                  cardBg,
                )}
                title={label}
              >
                <span
                  aria-hidden
                  className={cn(
                    "inline-flex size-6 items-center justify-center rounded-md border-[1.5px] border-[#181412]",
                    iconBg,
                  )}
                >
                  <Icon className="size-3.5 stroke-[2.5]" />
                </span>
                <span className="tabular mt-1.5 font-black text-[#181412] text-sm leading-none">
                  {value}
                </span>
                <span className="mt-1 font-extrabold text-[#4a433e] text-[9.5px] leading-none">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Card 2: Inked 12-Module Scoreboard Map */}
      <Panel
        title="Peta modul"
        bodyClassName="comic-halftone-cream"
        badge={
          <span className="tabular rounded-md border border-[#ffd426] bg-[#ffd426] px-2 py-0.5 font-black text-[#181412] text-[10.5px]">
            {progress ? `${done}/${total}` : "—"}
          </span>
        }
      >
        <ul className="grid list-none grid-cols-6 gap-1.5 p-0">
          {MODUS.map((m) => {
            const isCompleted = progress?.completedModules.includes(m.no);
            const isReady = ready.has(m.no);
            const isNext = progress ? next?.no === m.no : false;
            return (
              <li key={m.no} className="min-w-0">
                <Link
                  href={`/belajar/${m.no}`}
                  data-pressable
                  aria-label={`Modul ${m.no}: ${m.nama}${
                    isCompleted
                      ? " — selesai"
                      : isNext
                        ? " — berikutnya"
                        : isReady
                          ? " — lengkap"
                          : " — segera"
                  }`}
                  className={cn(
                    "tabular flex aspect-square items-center justify-center rounded-lg border-2 border-[#181412] font-black text-xs transition-transform hover:-translate-y-0.5",
                    isCompleted
                      ? "bg-[#22c55e] text-[#181412] shadow-[inset_0_1.5px_0_rgb(255_255_255/0.5),0_2.5px_0_#181412]"
                      : isNext
                        ? "bg-[#ffd426] text-[#181412] shadow-[inset_0_1.5px_0_rgb(255_255_255/0.7),0_2.5px_0_#181412]"
                        : isReady
                          ? "bg-white text-[#1f64eb] shadow-[0_2.5px_0_#181412] hover:bg-[#dbeafe]"
                          : "bg-[#f3ede2] text-[#7a6d62] hover:bg-[#e7dfd1]",
                  )}
                >
                  {m.no}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-3 flex items-center justify-between border-[#181412]/15 border-t-2 border-dashed pt-2.5 font-extrabold text-[#4a433e] text-[10px]">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="size-2.5 rounded-sm border-[1.5px] border-[#181412] bg-[#22c55e]"
            />
            Selesai
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="size-2.5 rounded-sm border-[1.5px] border-[#181412] bg-[#ffd426]"
            />
            Berikutnya
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="size-2.5 rounded-sm border-[1.5px] border-[#181412] bg-white"
            />
            Lengkap
          </span>
        </div>
      </Panel>

      {/* Card 3: Framed Cumulative Progress Board */}
      <Panel
        title="Progres kumulatif"
        bodyClassName="bg-[#fcf6e8] p-3"
        badge={
          <span className="tabular rounded-md border border-[#5496ff] bg-[#1f64eb] px-2 py-0.5 font-black text-[10.5px] text-white">
            {progress ? `${done}/${total}` : "—"}
          </span>
        }
      >
        {progress ? (
          <ProgressChart
            completed={completed}
            focusNo={focus.no}
            total={total}
          />
        ) : (
          <div className="h-24 animate-pulse rounded-xl border-2 border-[#181412]/15 bg-white" />
        )}
      </Panel>

      {/* Card 4: Upcoming Quest Queue */}
      <div className="mt-auto space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-1.5 font-black text-[#181412] text-xs uppercase tracking-[0.12em]">
            <span
              aria-hidden
              className="inline-block size-2.5 rounded-sm border-[1.5px] border-[#181412] bg-[#ef4423]"
            />
            Antrean berikutnya
          </h2>
          <Link
            href="/belajar#semua-modul"
            className="rounded-md border-[1.5px] border-[#181412] bg-white px-2 py-0.5 font-black text-[#1f64eb] text-[10px] uppercase tracking-wider shadow-[1.5px_1.5px_0_#181412] hover:bg-[#ffd426] hover:text-[#181412]"
          >
            Lihat semua
          </Link>
        </div>

        {progress ? (
          upcoming.length > 0 ? (
            <div className="space-y-2.5">
              {upcoming.map((m, idx) => {
                const accent = UPCOMING_ACCENTS[idx % UPCOMING_ACCENTS.length];
                return (
                  <Link
                    key={m.no}
                    href={`/belajar/${m.no}`}
                    data-pressable
                    className={cn(
                      "comic-card-sm comic-card-interactive flex items-center justify-between gap-3 rounded-2xl border-l-[5px] bg-white p-3",
                      accent.spine,
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden
                        className={cn(
                          "comic-num-tile inline-flex size-10 shrink-0 items-center justify-center rounded-xl",
                          accent.tile,
                        )}
                      >
                        <CoverIcon no={m.no} className="size-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5 font-black text-[#181412] text-xs">
                          <span className="truncate">{m.nama}</span>
                          {ready.has(m.no) ? (
                            <CheckCircle2
                              aria-hidden
                              className="size-3.5 shrink-0 text-[#15803d]"
                            />
                          ) : null}
                        </span>
                        <span className="mt-0.5 block font-bold text-[#574c44] text-[10.5px]">
                          Modul {String(m.no).padStart(2, "0")} ·{" "}
                          {ready.has(m.no) ? "Lengkap" : "Segera"}
                        </span>
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border-[1.5px] border-[#181412] bg-[#fcf6e8] text-[#181412]"
                    >
                      <ChevronRight className="size-4 stroke-[2.8]" />
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <Card className="comic-card-sm gap-0 rounded-2xl bg-[#dcfce7] py-0 ring-0">
              <p className="p-4 font-extrabold text-[#14532d] text-sm">
                Semua modul sudah selesai di akunmu.
              </p>
            </Card>
          )
        ) : (
          <div className="flex flex-col gap-2.5" aria-hidden>
            <span className="h-16 rounded-2xl border-2 border-[#181412]/15 bg-[#f3ede2]" />
            <span className="h-16 rounded-2xl border-2 border-[#181412]/15 bg-[#f3ede2]" />
            <span className="h-16 rounded-2xl border-2 border-[#181412]/15 bg-[#f3ede2]" />
          </div>
        )}
      </div>
    </div>
  );
}
