"use client";

import { Bell, Bookmark, History, Home, Search } from "lucide-react";
import Link from "next/link";
import { EXPLORE_EVENT } from "@/components/community/community-explore";
import { cn } from "@/lib/utils";

export type CommunityNavKey =
  | "beranda"
  | "cari"
  | "kabar"
  | "disimpan"
  | "riwayat";

const ITEMS: {
  key: CommunityNavKey;
  href: string;
  label: string;
  icon: typeof Home;
}[] = [
  { key: "beranda", href: "/komunitas", label: "Beranda", icon: Home },
  { key: "cari", href: "/komunitas#jelajahi", label: "Cari", icon: Search },
  { key: "kabar", href: "/komunitas?sort=ramai", label: "Kabar", icon: Bell },
  {
    key: "disimpan",
    href: "/komunitas?saved=1",
    label: "Disimpan",
    icon: Bookmark,
  },
  {
    key: "riwayat",
    href: "/komunitas?mine=1",
    label: "Riwayat",
    icon: History,
  },
];

/**
 * Floating retro-comic bottom dock for `/komunitas`.
 */
export function CommunityBottomNav({ active }: { active: CommunityNavKey }) {
  return (
    <nav
      aria-label="Navigasi komunitas"
      className="comic-card sticky bottom-3 z-20 grid grid-cols-5 gap-1.5 rounded-[20px] bg-white/95 p-1.5 backdrop-blur-md"
    >
      {ITEMS.map(({ key, href, label, icon: Icon }) => {
        const current = key === active;
        return (
          <Link
            key={key}
            href={href}
            aria-current={current ? "page" : undefined}
            onClick={
              key === "cari"
                ? () => window.dispatchEvent(new Event(EXPLORE_EVENT))
                : undefined
            }
            className={cn(
              "relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-[14px] px-1 text-[11px] whitespace-nowrap transition-[transform,background-color,color,box-shadow] duration-150 ease-out",
              current
                ? "border-2 border-[#181412] bg-[#ffd426] font-black text-[#181412] shadow-[2px_2px_0_#181412]"
                : "border-2 border-transparent font-bold text-[#574c44] hover:border-[#181412]/25 hover:bg-[#fff8dc] hover:text-[#181412]",
            )}
          >
            <Icon
              aria-hidden
              className="size-4.5"
              strokeWidth={current ? 2.5 : 2}
              fill={current ? "currentColor" : "none"}
            />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
