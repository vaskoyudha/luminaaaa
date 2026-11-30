"use client";

import {
  ArrowRight,
  Bookmark,
  FileText,
  Layers,
  RotateCcw,
  Search,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { useStoredProgress } from "@/components/belajar/belajar-progress";
import { CoverIcon, coverArtFor } from "@/components/belajar/modul-visual";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Progress as StoredProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

export type KatalogItem = {
  no: number;
  nama: string;
  ciri: string[];
  laporanLabel: string;
  kerugian: string;
  level: number;
  ready: boolean;
};

export function ModulKatalog({
  items,
  query: controlledQuery,
  onQueryChange,
  level: controlledLevel,
  onLevelChange,
}: {
  items: KatalogItem[];
  query?: string;
  onQueryChange?: (value: string) => void;
  level?: number | null;
  onLevelChange?: (value: number | null) => void;
}) {
  const searchId = useId();
  const [internalQuery, setInternalQuery] = useState("");
  const [internalLevel, setInternalLevel] = useState<number | null>(null);
  const progress = useStoredProgress();

  const query = controlledQuery ?? internalQuery;
  const level = controlledLevel !== undefined ? controlledLevel : internalLevel;
  const setQuery = onQueryChange ?? setInternalQuery;
  const setLevel = onLevelChange ?? setInternalLevel;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((m) => {
      if (level !== null && m.level !== level) return false;
      if (!q) return true;
      return (
        m.nama.toLowerCase().includes(q) ||
        m.ciri.some((ciri) => ciri.toLowerCase().includes(q))
      );
    });
  }, [items, level, query]);

  const filtering = query.trim() !== "" || level !== null;

  function resetFilters() {
    setQuery("");
    setLevel(null);
  }

  return (
    <div>
      {controlledQuery === undefined || controlledLevel === undefined ? (
        <div className="mt-1 flex flex-col gap-3 rounded-2xl border-2 border-[#181412] bg-[#fcf6e8] p-2.5 sm:flex-row sm:items-center sm:justify-between">
          {controlledQuery === undefined ? (
            <label
              htmlFor={searchId}
              className="relative block w-full sm:max-w-xs"
            >
              <span className="sr-only">Cari modul</span>
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#181412]"
              />
              <Input
                id={searchId}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari modus, misalnya “APK”"
                className="comic-card-sm h-11 rounded-xl bg-white pl-10 font-bold text-sm"
              />
            </label>
          ) : null}

          {controlledLevel === undefined ? (
            <LevelFilter items={items} level={level} onChange={setLevel} />
          ) : null}
        </div>
      ) : null}

      {visible.length > 0 ? (
        <ul className="mt-4 grid list-none gap-4 p-0 md:grid-cols-2 xl:grid-cols-3 min-[1750px]:grid-cols-4">
          {visible.map((m, index) => (
            <li key={m.no} className="min-w-0">
              <ModuleCard m={m} progress={progress} priority={index === 0} />
            </li>
          ))}
        </ul>
      ) : (
        <Card className="comic-card mt-4 gap-0 rounded-[22px] bg-white py-0 ring-0">
          <div className="flex flex-col items-start gap-3 p-6">
            <p className="font-black text-[#181412] text-base">
              Tidak ada modul yang cocok dengan saringan ini.
            </p>
            <p className="font-semibold text-[#4a433e] text-sm">
              Coba kata kunci lain, atau kembali ke daftar lengkap. Katalognya
              tetap dua belas modus — tidak ada yang disembunyikan.
            </p>
            <Button
              type="button"
              data-pressable
              onClick={resetFilters}
              className="comic-btn-red min-h-11 rounded-xl px-5 font-black text-white"
            >
              <RotateCcw aria-hidden className="size-4" />
              Atur ulang saringan
            </Button>
          </div>
        </Card>
      )}

      {filtering && visible.length > 0 ? (
        <p className="mt-4">
          <Button
            type="button"
            variant="ghost"
            data-pressable
            onClick={resetFilters}
            className="comic-btn-white min-h-10 gap-2 rounded-xl px-4 font-black text-[#181412] text-xs"
          >
            <RotateCcw aria-hidden className="size-3.5" />
            Atur ulang saringan
          </Button>
        </p>
      ) : null}
    </div>
  );
}

/**
 * Bold inked filter tabs matching reference image 2 (`[Open Putra] [Open Putri] [U-16]`).
 */
export function LevelFilter({
  items,
  level,
  onChange,
  className,
}: {
  items: KatalogItem[];
  level: number | null;
  onChange: (value: number | null) => void;
  className?: string;
}) {
  const levels = useMemo(
    () => [...new Set(items.map((m) => m.level))].sort((a, b) => a - b),
    [items],
  );

  return (
    <fieldset
      aria-label="Saring menurut level"
      className={cn(
        "flex flex-wrap items-center gap-2 border-0 p-0",
        className,
      )}
    >
      <legend className="sr-only">Saring menurut level</legend>
      <FilterPill active={level === null} onClick={() => onChange(null)}>
        Semua
      </FilterPill>
      {levels.map((value) => (
        <FilterPill
          key={value}
          active={level === value}
          onClick={() => onChange(value)}
        >
          Level {value}
        </FilterPill>
      ))}
    </fieldset>
  );
}

const CARD_COMIC_THEMES = [
  {
    tag: "bg-[#ffd426] text-[#181412]",
    strip: "bg-[#ffd426]",
    levelChip: "bg-[#181412] text-[#ffd426]",
    cta: "bg-[#ffd426] text-[#181412] group-hover/card:bg-[#ef4423] group-hover/card:text-white",
    fallbackBg: "comic-halftone-yellow",
  },
  {
    tag: "bg-[#1f64eb] text-white",
    strip: "bg-[#1f64eb]",
    levelChip: "bg-[#1f64eb] text-white",
    cta: "bg-[#1f64eb] text-white group-hover/card:bg-[#ffd426] group-hover/card:text-[#181412]",
    fallbackBg: "comic-blueprint-panel text-white",
  },
  {
    tag: "bg-[#f05a1a] text-white",
    strip: "bg-[#f05a1a]",
    levelChip: "bg-[#f05a1a] text-white",
    cta: "bg-[#f05a1a] text-white group-hover/card:bg-[#ffd426] group-hover/card:text-[#181412]",
    fallbackBg: "comic-halftone-orange text-white",
  },
  {
    tag: "bg-[#22c55e] text-[#181412]",
    strip: "bg-[#22c55e]",
    levelChip: "bg-[#22c55e] text-[#181412]",
    cta: "bg-[#22c55e] text-[#181412] group-hover/card:bg-[#181412] group-hover/card:text-[#ffd426]",
    fallbackBg: "comic-halftone-green",
  },
];

function ModuleCard({
  m,
  progress,
  priority = false,
}: {
  m: KatalogItem;
  progress: StoredProgress | null;
  priority?: boolean;
}) {
  const done = progress?.completedModules.includes(m.no) ?? false;
  const loading = progress === null;
  const pct = done ? 100 : 0;
  const art = coverArtFor(m.no);
  const theme = CARD_COMIC_THEMES[(m.no - 1) % CARD_COMIC_THEMES.length];

  return (
    <Card className="comic-card comic-card-interactive group/card flex h-full gap-0 overflow-hidden rounded-[22px] bg-white py-0 ring-0">
      <Link
        href={`/belajar/${m.no}`}
        data-pressable
        className="flex h-full flex-col"
      >
        <div
          aria-hidden
          className={cn("h-2 w-full border-[#181412] border-b-2", theme.strip)}
        />
        <div
          className={cn(
            "relative w-full overflow-hidden border-[#181412] border-b-[2.5px]",
            art
              ? ""
              : m.ready
                ? cn(theme.fallbackBg, "comic-inset-flush aspect-[1200/670]")
                : "comic-halftone-cream aspect-[1200/670]",
          )}
        >
          {art ? (
            <Image
              src={art}
              alt=""
              width={1200}
              height={670}
              referrerPolicy="no-referrer"
              sizes="(min-width: 1750px) 25vw, (min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
              loading={priority ? "eager" : "lazy"}
              className="block h-auto w-full transition-transform duration-300 group-hover/card:scale-[1.03]"
            />
          ) : (
            <span
              aria-hidden
              className="absolute inset-0 flex items-center justify-center opacity-35"
            >
              <CoverIcon no={m.no} className="size-16" />
            </span>
          )}

          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
            <span
              className={cn(
                "comic-sticker -rotate-1 rounded-lg px-2.5 py-0.5 font-black text-[10px] uppercase tracking-wider",
                theme.tag,
              )}
            >
              Modus {String(m.no).padStart(2, "0")}
            </span>
            <span
              aria-hidden
              className={cn(
                "comic-num-tile inline-flex size-8 items-center justify-center rounded-lg",
                done
                  ? "bg-[#22c55e] text-[#181412]"
                  : "bg-white text-[#ef4423]",
              )}
            >
              <Bookmark className="size-3.5 stroke-[2.5]" />
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col bg-[#fffdf9] p-4">
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                "inline-block rounded-md border-[1.5px] border-[#181412] px-2 py-0.5 font-black text-[9.5px] uppercase tracking-wider",
                theme.levelChip,
              )}
            >
              Modul {String(m.no).padStart(2, "0")} · Level {m.level}
            </span>
            {done || m.ready ? (
              <span
                className={cn(
                  "rounded-md border-[1.5px] border-[#181412] px-1.5 py-0.5 font-black text-[9.5px] uppercase",
                  done
                    ? "bg-[#22c55e] text-[#181412]"
                    : "bg-[#fcf6e8] text-[#181412]",
                )}
              >
                {done ? "Tuntas ✓" : "Lengkap"}
              </span>
            ) : null}
          </div>

          <h3 className="mt-2 line-clamp-2 font-black text-[#181412] text-[15.5px] leading-snug transition-colors group-hover/card:text-[#1f64eb]">
            {m.nama}
          </h3>

          {m.ciri.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {m.ciri.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="max-w-full truncate rounded-md border border-[#181412]/25 bg-white px-2 py-0.5 font-bold text-[#4a433e] text-[10px]"
                >
                  • {tag}
                </span>
              ))}
            </div>
          ) : null}

          <div className="mt-3 flex items-center justify-between gap-1 rounded-xl border-2 border-[#181412] bg-[#fcf6e8] px-2.5 py-1.5 font-black text-[#181412] text-[10.5px]">
            <span
              className="inline-flex min-w-0 items-center gap-1"
              title="Laporan IASC"
            >
              <FileText
                aria-hidden
                className="size-3.5 shrink-0 text-[#1f64eb]"
              />
              <span className="tabular truncate">{m.laporanLabel}</span>
            </span>
            <span
              className="inline-flex min-w-0 items-center justify-center gap-1"
              title="Estimasi kerugian"
            >
              <Wallet
                aria-hidden
                className="size-3.5 shrink-0 text-[#ef4423]"
              />
              <span className="truncate">{m.kerugian}</span>
            </span>
            <span
              className="inline-flex min-w-0 items-center justify-end gap-1"
              title="Jumlah ciri yang dijelaskan"
            >
              <Layers
                aria-hidden
                className="size-3.5 shrink-0 text-[#15803d]"
              />
              <span className="tabular">{m.ciri.length}</span>
            </span>
          </div>

          <div className="mt-auto flex items-center gap-2 pt-3.5">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full border-[1.5px] border-[#181412] bg-white">
              <div
                className={cn(
                  "h-full transition-all duration-500",
                  done ? "bg-[#22c55e]" : theme.strip,
                )}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="tabular font-black text-[#181412] text-[11px]">
              {loading ? "—" : `${pct}%`}
            </span>
            <span
              aria-hidden
              className={cn(
                "comic-num-tile inline-flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                theme.cta,
              )}
            >
              <ArrowRight className="size-4 stroke-[2.8]" />
            </span>
          </div>
        </div>
      </Link>
    </Card>
  );
}

export function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      data-pressable
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex items-center rounded-xl px-4 py-1.5 font-black text-xs",
        active ? "comic-btn-blue text-white" : "comic-btn-white text-[#181412]",
      )}
    >
      {children}
    </button>
  );
}
