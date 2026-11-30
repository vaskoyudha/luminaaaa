"use client";

import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Play,
  Search,
  Sparkles,
  Ticket,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BelajarLencana } from "@/components/belajar/belajar-lencana";
import { useStoredProgress } from "@/components/belajar/belajar-progress";
import { LearningPath } from "@/components/belajar/learning-path";
import {
  type KatalogItem,
  LevelFilter,
  ModulKatalog,
} from "@/components/belajar/modul-katalog";
import { Mascot } from "@/components/brand/mascot";
import { ProfilePopup } from "@/components/profil/profile-popup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type FeaturedModule = {
  no: number;
  nama: string;
  ciri: string[];
  laporanLabel: string;
  kerugian: string;
  level: number;
};

export function BelajarDashboard({
  items,
  featured,
  total,
  playable = [],
}: {
  items: KatalogItem[];
  featured: FeaturedModule | null;
  total: number;
  playable?: string[];
}) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<number | null>(null);
  const progress = useStoredProgress();
  const done = progress?.completedModules.length ?? 0;
  const badgeCount = progress?.badges.length ?? 0;
  const hasBadge = badgeCount > 0;
  const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
  const readyCount = items.filter((item) => item.ready).length;

  return (
    <>
      <header className="-mx-4 flex flex-wrap items-center gap-2.5 border-[#181412]/15 border-b-2 px-4 pb-3.5 sm:-mx-5 sm:px-5 lg:-ml-4 lg:mr-0 lg:pl-4 lg:pr-0">
        <div className="relative min-w-0 flex-1 basis-64">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#181412]"
          />
          <Input
            type="search"
            aria-label="Cari modul"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari modul atau ciri…"
            className="comic-card-sm h-11 w-full rounded-xl bg-white pr-10 pl-11 font-bold text-[#181412] text-xs placeholder:font-semibold placeholder:text-[#7a6f68]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-3.5 -translate-y-1/2 text-[#181412] hover:text-[#ef4423]"
            >
              <X aria-hidden className="size-3.5 stroke-[2.8]" />
            </button>
          ) : null}
        </div>

        <span
          className="comic-sticker flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-b from-[#ffeb5e] to-[#f4b600] px-3 py-2"
          title="Progres belajar di akunmu"
        >
          <span className="flex size-5 items-center justify-center rounded-md border-[1.5px] border-[#181412] bg-gradient-to-b from-[#ff6a3d] to-[#d92d0a] font-black text-[11px] text-white">
            {progress ? done : "—"}
          </span>
          <span className="tabular font-black text-[#181412] text-xs">
            {progress ? `${done}/${total}` : `—/${total}`}
          </span>
          <span className="rounded-md border-[1.5px] border-[#181412] bg-white px-1.5 py-0.5 font-black text-[#181412] text-[10px]">
            MODUL
          </span>
        </span>

        <Link
          href="#lencana"
          aria-label="Lihat lencana"
          title="Lencana"
          className="comic-btn-white relative flex size-11 shrink-0 items-center justify-center rounded-xl text-[#181412]"
        >
          <Bell aria-hidden className="size-4 stroke-[2.4]" />
          {hasBadge ? (
            <span
              aria-hidden
              className="absolute top-2 right-2 size-2.5 rounded-full border-[1.5px] border-[#181412] bg-[#ef4423]"
            />
          ) : null}
        </Link>

        <ProfilePopup className="size-11" />
      </header>

      {/* Reference-Inspired 2-Column Hero Spread: Cobalt-Capped Lumina Academy Board + Perforated Ticket Stub */}
      <section className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)]">
        {/* Left: Cobalt-Capped Academy Welcome & Featured Modus Card */}
        <div className="comic-card flex flex-col overflow-hidden rounded-[24px] bg-white">
          <div className="comic-blueprint-panel comic-inset-header relative flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-white">
            <span
              aria-hidden
              className="comic-rivet absolute top-2 left-2.5 hidden sm:block"
            />
            <div className="min-w-0 sm:pl-3">
              <p className="inline-flex items-center gap-1.5 font-black text-[#ffd426] text-[10.5px] uppercase tracking-[0.14em]">
                <Sparkles aria-hidden className="size-3.5" />
                Akademi Anti-Penipuan Lumina
              </p>
              <p className="mt-0.5 font-bold text-white/90 text-xs">
                Belajar pola modus nyata · Lulus kuis · Raih lencana resmi
              </p>
            </div>
            <span className="comic-sticker shrink-0 rounded-xl bg-gradient-to-b from-[#ffeb5e] to-[#f4b600] px-3 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-wider">
              {readyCount} Modul Siap
            </span>
          </div>

          <div className="comic-halftone-cream flex flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
            <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_8.75rem]">
              <div className="min-w-0">
                <h1 className="font-black text-[#181412] text-[28px] leading-[1.08] tracking-tight sm:text-[34px]">
                  Halo! Siap belajar?
                </h1>
                <p className="mt-2 font-semibold text-[#4a433e] text-sm leading-relaxed">
                  Kenali pola penipuan sebelum uangmu bergerak. Materi singkat
                  berbentuk cerita visual, contoh asli, dan kuis interaktif.
                </p>

                {featured ? (
                  <div className="comic-card-sm mt-3.5 rounded-2xl bg-white p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md border-[1.5px] border-[#181412] bg-[#181412] px-2 py-0.5 font-black text-[#ffd426] text-[9.5px] uppercase tracking-wider">
                        Modul Unggulan #{String(featured.no).padStart(2, "0")}
                      </span>
                      <span className="tabular font-black text-[#ef4423] text-[11px]">
                        {featured.kerugian}
                      </span>
                    </div>
                    <p className="mt-1.5 font-black text-[#181412] text-sm">
                      {featured.nama}
                    </p>
                    <p className="mt-0.5 font-semibold text-[#574c44] text-xs">
                      {featured.laporanLabel} · Level {featured.level}
                    </p>
                  </div>
                ) : null}
              </div>

              {/* Authentic Lumina Animated Mascot (replaces generic fox) */}
              <div className="flex flex-col items-center justify-center">
                <div className="comic-card-sm relative flex size-32 items-center justify-center overflow-hidden rounded-[22px] bg-gradient-to-b from-[#fff5d6] to-[#ffd97d] p-2">
                  <Mascot effect className="size-28" />
                </div>
                <span className="comic-sticker -mt-2.5 inline-flex -rotate-2 rounded-lg bg-[#181412] px-2.5 py-0.5 font-black text-[#ffd426] text-[9.5px] uppercase tracking-wider">
                  Maskot Lumina
                </span>
              </div>
            </div>

            {featured ? (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  asChild
                  className="comic-btn-red h-12 rounded-2xl px-6 font-black text-sm"
                >
                  <Link href={`/belajar/${featured.no}`} data-pressable>
                    <Play aria-hidden className="size-4 fill-current" />
                    Buka modul lengkap
                    <ArrowRight aria-hidden className="size-4 stroke-[2.6]" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  className="comic-btn-yellow h-12 rounded-2xl px-5 font-black text-sm hover:bg-transparent"
                >
                  <Link href="#semua-modul" data-pressable>
                    <BookOpen aria-hidden className="size-4 stroke-[2.5]" />
                    Lihat semua modul
                  </Link>
                </Button>
              </div>
            ) : null}
          </div>
        </div>

        {/* Right: Perforated Comic Ticket Stub (directly inspired by Reference Image 3!) */}
        <div className="comic-halftone-yellow relative flex flex-col overflow-hidden rounded-[24px]">
          <div aria-hidden className="comic-checker-strip" />

          <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
            <div>
              {/* Top Ticket Tag Row */}
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#181412] bg-white px-2.5 py-1 font-black text-[#181412] text-[10px] uppercase tracking-wider shadow-[2px_2px_0_#181412]">
                  <Ticket aria-hidden className="size-3.5 text-[#ef4423]" />
                  Kartu Akademi
                </span>
                <span className="rounded-lg border-2 border-[#181412] bg-[#181412] px-2.5 py-1 font-black text-[#ffd426] text-[10px] uppercase tracking-wider">
                  LUMINA
                </span>
              </div>

              {/* Coral-Red Dotted Inner Showcase Box with Corner Rivets */}
              <div className="relative mt-5">
                <span className="comic-sticker absolute -top-3 left-1/2 z-10 -translate-x-1/2 -rotate-1 whitespace-nowrap rounded-full bg-gradient-to-b from-[#ffeb5e] to-[#f4b600] px-3 py-0.5 font-black text-[#181412] text-[10px] uppercase tracking-wider">
                  ★ Progres Belajarmu ★
                </span>
                <div className="comic-coral-box relative rounded-2xl px-4 pt-6 pb-4 text-center text-white">
                  <span
                    aria-hidden
                    className="comic-rivet absolute top-2 left-2"
                  />
                  <span
                    aria-hidden
                    className="comic-rivet absolute top-2 right-2"
                  />
                  <span
                    aria-hidden
                    className="comic-rivet absolute bottom-2 left-2"
                  />
                  <span
                    aria-hidden
                    className="comic-rivet absolute right-2 bottom-2"
                  />

                  <p className="font-black text-[10px] text-white/90 uppercase tracking-[0.16em]">
                    Status Akun Aktif
                  </p>
                  <p className="comic-title-pop tabular mt-1 font-black text-3xl text-white leading-none">
                    {progress ? `${done} / ${total}` : `— / ${total}`}{" "}
                    <span className="text-base text-[#ffd426]">MODUL</span>
                  </p>
                  <div className="mt-2.5 inline-flex items-center gap-2 rounded-full border-2 border-[#181412] bg-white px-3 py-0.5 font-black text-[#181412] text-[11px]">
                    <span className="tabular">
                      {progress ? `${pct}%` : "—"}
                    </span>
                    <span aria-hidden className="text-[#181412]/35">
                      ·
                    </span>
                    <span className="tabular text-[#1f64eb]">
                      {progress ? `${badgeCount} lencana` : "memuat"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Perforated Tear-Line with Side Semi-Circle Cutouts */}
            <div className="relative my-4 flex items-center" aria-hidden>
              <span className="-ml-7 size-5 shrink-0 rounded-full border-2 border-[#181412] bg-[#fcf6e8]" />
              <div className="mx-2 flex-1 border-[#181412]/45 border-t-2 border-dashed" />
              <span className="-mr-7 size-5 shrink-0 rounded-full border-2 border-[#181412] bg-[#fcf6e8]" />
            </div>

            {/* Ticket Details & Glossy 3D CTA */}
            <div className="space-y-3">
              <dl className="comic-card-sm space-y-1.5 rounded-xl bg-white px-3.5 py-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <dt className="font-semibold text-[#574c44]">Modul siap</dt>
                  <dd className="tabular font-black text-[#181412]">
                    {readyCount} dari {total}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="font-semibold text-[#574c44]">Lencana</dt>
                  <dd className="font-black text-[#1f64eb]">
                    {progress ? `${badgeCount} diraih` : "Memuat…"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="font-semibold text-[#574c44]">Penyimpanan</dt>
                  <dd className="font-black text-[#15803d]">Sinkron Akun</dd>
                </div>
              </dl>

              <Button
                asChild
                className="comic-btn-blue h-11 w-full rounded-xl font-black text-xs"
              >
                <Link href="#lencana" data-pressable>
                  <Award aria-hidden className="size-4" />
                  Lihat koleksi lencana
                  <ArrowRight aria-hidden className="size-4 stroke-[2.6]" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <LearningPath playable={playable} />

      <section aria-labelledby="semua-modul" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Two-Tone Split Pill Header (Reference Images 3 & 5) */}
          <h2 id="semua-modul" className="comic-split-pill">
            <span className="bg-gradient-to-b from-[#ffeb5e] to-[#f2b400] px-4 py-1.5 font-black text-[#181412] text-sm uppercase tracking-wider">
              Modul
            </span>
            <span className="border-[#181412] border-l-2 bg-gradient-to-b from-[#5496ff] via-[#2563eb] to-[#1644b5] px-4 py-1.5 font-black text-sm text-white uppercase tracking-wider">
              Belajarmu
            </span>
          </h2>

          <span className="comic-sticker hidden rounded-full bg-gradient-to-b from-[#5be88e] to-[#16a34a] px-3.5 py-1 font-black text-[#181412] text-[11px] uppercase tracking-wider sm:inline-flex">
            {total} Modus Penipuan Indonesia
          </span>
        </div>

        <LevelFilter items={items} level={level} onChange={setLevel} />

        <ModulKatalog
          items={items}
          query={query}
          onQueryChange={setQuery}
          level={level}
          onLevelChange={setLevel}
        />
      </section>

      <BelajarLencana />
    </>
  );
}
