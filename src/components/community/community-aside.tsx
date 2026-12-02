"use client";

import {
  ArrowRight,
  Flame,
  MoreHorizontal,
  Search,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  CATEGORIES,
  type Category,
  type CommunityPost,
} from "@/lib/community/schema";
import { cn } from "@/lib/utils";

type RailPost = Pick<
  CommunityPost,
  "id" | "title" | "author" | "category" | "createdAt" | "replies"
>;

const HOUR = 60 * 60 * 1000;

const RANK_TILES = [
  "bg-[#ef4423] text-white",
  "bg-[#ffd426] text-[#181412]",
  "bg-[#1f64eb] text-white",
  "bg-[#22c55e] text-[#181412]",
] as const;

const AVATAR_TILES = [
  "bg-[#ffd426] text-[#181412]",
  "bg-[#dbeafe] text-[#154cc2]",
  "bg-[#dcfce7] text-[#15803d]",
] as const;

function timeAgo(value: string): string {
  const hours = Math.max(
    0,
    Math.floor((Date.now() - Date.parse(value)) / HOUR),
  );
  if (hours < 1) return "baru saja";
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  return `${days} hari lalu`;
}

function CategoryLabel({ category }: { category: Category }) {
  return CATEGORIES[category].label;
}

/**
 * Right rail for `/komunitas`, styled with playful centered top-edge heading
 * pills straddling riveted blueprint and halftone comic panels.
 */
export function CommunityAside({
  moderator = false,
  latest = [],
  trending = [],
}: {
  moderator?: boolean;
  latest?: RailPost[];
  trending?: RailPost[];
}) {
  const [newsOpen, setNewsOpen] = useState(true);
  return (
    <div className="flex flex-col gap-5">
      <Card className="comic-card-sm gap-0 overflow-hidden rounded-[20px] bg-white py-0 ring-0">
        <form method="get" action="/komunitas" className="relative p-3">
          <label htmlFor="community-rail-search" className="sr-only">
            Cari di komunitas
          </label>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-6 size-4 -translate-y-1/2 stroke-[2.4] text-[#1f64eb]"
          />
          <input
            id="community-rail-search"
            name="q"
            placeholder="Cari di komunitas"
            maxLength={120}
            className="h-11 w-full rounded-xl border-2 border-[#181412] bg-[#fffdf7] pr-4 pl-10 font-bold text-[#181412] text-xs outline-none placeholder:font-semibold placeholder:text-[#7a6f68] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#ffd426]"
          />
        </form>
      </Card>

      {newsOpen && (
        <div data-testid="community-news" className="relative pt-3.5">
          <div className="pointer-events-none relative z-10 -mb-3.5 flex justify-center px-3">
            <h2 className="comic-sticker pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-4 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-[0.12em]">
              <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
              />
              <Sparkles aria-hidden className="size-3 shrink-0" />
              Kabar komunitas
              <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
              />
            </h2>
          </div>

          <Card className="comic-card gap-0 overflow-hidden rounded-[22px] bg-white py-0 ring-0">
            <div className="comic-blueprint-panel comic-inset-header relative flex items-center justify-between gap-2 px-4 pt-6 pb-2.5 text-white">
              <span
                aria-hidden
                className="comic-rivet absolute top-2.5 left-2.5"
              />
              <span className="font-bold text-[11px] text-white/90">
                Pembaruan terbaru
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Tutup kabar komunitas"
                className="comic-btn-white size-7 rounded-lg text-[#181412] hover:bg-transparent"
                onClick={() => setNewsOpen(false)}
              >
                <X aria-hidden className="size-3.5 stroke-[2.6]" />
              </Button>
            </div>
            {latest.length ? (
              <ul className="divide-y-2 divide-[#181412]/10">
                {latest.slice(0, 3).map((post, index) => (
                  <li
                    key={post.id}
                    className="px-4 py-3 transition-colors hover:bg-[#fff8dc]"
                  >
                    <Link
                      href={`/komunitas/${post.id}`}
                      className="block font-extrabold text-[#181412] text-sm leading-snug underline-offset-2 hover:text-[#1f64eb] hover:underline [overflow-wrap:anywhere]"
                    >
                      {post.title}
                    </Link>
                    <div className="mt-2 flex min-w-0 items-center gap-2">
                      <Avatar className="comic-num-tile size-6 shrink-0 rounded-md">
                        <AvatarFallback
                          className={cn(
                            "rounded-md font-black text-[10px]",
                            AVATAR_TILES[index % AVATAR_TILES.length],
                          )}
                        >
                          {post.author.trim().charAt(0).toUpperCase() || "A"}
                        </AvatarFallback>
                      </Avatar>
                      <p className="tabular truncate font-semibold text-[#574c44] text-xs">
                        {timeAgo(post.createdAt)} ·{" "}
                        <CategoryLabel category={post.category} /> ·{" "}
                        {post.replies} balasan
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="comic-halftone-cream px-4 py-4 font-semibold text-[#574c44] text-xs">
                Belum ada kabar dari komunitas.
              </p>
            )}
          </Card>
        </div>
      )}

      <div className="relative pt-3.5">
        <div className="pointer-events-none relative z-10 -mb-3.5 flex justify-center px-3">
          <h2 className="comic-sticker pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-4 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-[0.12em]">
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
            <Flame aria-hidden className="size-3 shrink-0 text-[#ef4423]" />
            Yang sedang dibahas
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
          </h2>
        </div>

        <Card className="comic-card gap-0 overflow-hidden rounded-[22px] bg-white py-0 ring-0">
          <div className="comic-halftone-yellow comic-inset-header flex items-center justify-between gap-2 px-4 pt-6 pb-2.5 text-[#181412]">
            <span className="font-extrabold text-[#181412]/80 text-[11px]">
              Topik paling ramai
            </span>
            {trending.length > 0 && (
              <span className="tabular rounded-full border-2 border-[#181412] bg-gradient-to-b from-[#5be88e] to-[#16a34a] px-2.5 py-0.5 font-black text-[#181412] text-[10px] uppercase">
                {Math.min(4, trending.length)} ramai
              </span>
            )}
          </div>
          {trending.length ? (
            <ul className="divide-y-2 divide-[#181412]/10">
              {trending.slice(0, 4).map((post, index) => (
                <li
                  key={post.id}
                  className="flex items-start justify-between gap-2.5 px-4 py-3 transition-colors hover:bg-[#fff8dc]"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "comic-num-tile tabular mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg font-black text-[11px]",
                      RANK_TILES[index % RANK_TILES.length],
                    )}
                  >
                    #{index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-[#6b5e55] text-[11px]">
                      <CategoryLabel category={post.category} /> · Trending
                    </p>
                    <Link
                      href={`/komunitas/${post.id}`}
                      className="mt-0.5 block font-extrabold text-[#181412] text-sm leading-snug underline-offset-2 hover:text-[#1f64eb] hover:underline [overflow-wrap:anywhere]"
                    >
                      {post.title}
                    </Link>
                  </div>
                  <Link
                    href={`/komunitas/${post.id}`}
                    aria-label={`Buka diskusi ${post.title}`}
                    className="comic-num-tile mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#ffd426] text-[#181412] transition-colors hover:bg-[#ef4423] hover:text-white"
                  >
                    <MoreHorizontal aria-hidden className="size-3.5" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-4 font-semibold text-[#574c44] text-xs">
              Belum ada diskusi yang ramai.
            </p>
          )}
          <Link
            href="/komunitas?sort=ramai"
            className="flex items-center justify-between border-[#181412] border-t-[2.5px] bg-[#fff8dc] px-4 py-3 font-black text-[#181412] text-xs uppercase tracking-wider transition-colors hover:bg-[#ffd426]"
          >
            Lihat semua
            <ArrowRight aria-hidden className="size-4 stroke-[2.5]" />
          </Link>
        </Card>
      </div>

      {moderator && (
        <div className="relative pt-3.5">
          <div className="pointer-events-none relative z-10 -mb-3.5 flex justify-center px-3">
            <span className="comic-sticker inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-4 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-[0.12em]">
              <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
              />
              Panel Pengelola
              <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
              />
            </span>
          </div>
          <Card className="comic-card gap-0 overflow-hidden rounded-[22px] bg-white py-0 ring-0">
            <div className="comic-halftone-cream px-4 pt-6 pb-4">
              <p className="font-semibold text-[#4a433e] text-xs leading-relaxed">
                Tinjau laporan anggota dan verifikasi kiriman komunitas.
              </p>
              <Button
                asChild
                variant="ghost"
                className="comic-btn-yellow mt-3 min-h-11 w-full justify-between rounded-xl px-4 font-black text-xs hover:bg-transparent"
              >
                <Link href="/komunitas/moderasi" data-pressable>
                  <span className="inline-flex items-center gap-2">
                    <ShieldAlert aria-hidden className="size-4 stroke-[2.4]" />
                    Tinjau laporan komunitas
                  </span>
                  <ArrowRight aria-hidden className="size-4 stroke-[2.5]" />
                </Link>
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
