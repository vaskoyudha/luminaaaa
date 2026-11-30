"use client";

import { ArrowRight, Lock } from "lucide-react";
import Link from "next/link";
import {
  BADGE_LABEL,
  useAccountProgress,
  useStoredProgress,
} from "@/components/belajar/belajar-progress";
import { ComicTrophyArt } from "@/components/belajar/comic-illustrations";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BADGE_FOR_MODULE } from "@/lib/progress";
import { cn } from "@/lib/utils";

const ENTRIES = Object.entries(BADGE_FOR_MODULE);
const TROPHY_TIERS = ["gold", "silver", "bronze"] as const;

export function BelajarLencana() {
  const progress = useStoredProgress();
  const MODUS_BY_NO = new Map(
    useAccountProgress().modules.map((m) => [m.no, m]),
  );
  const badges = progress?.badges ?? [];

  return (
    <section
      id="lencana"
      aria-labelledby="lencana-judul"
      className="mt-auto scroll-mt-24 pt-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Two-Tone Split Pill Header (Reference Image 3: BIAYA | PENDAFTARAN) */}
        <h3 id="lencana-judul" className="comic-split-pill">
          <span className="bg-gradient-to-b from-[#5be88e] to-[#159944] px-4 py-1.5 font-black text-[#181412] text-sm uppercase tracking-wider">
            Koleksi
          </span>
          <span className="border-[#181412] border-l-2 bg-gradient-to-b from-[#f25c61] to-[#dc3c46] px-4 py-1.5 font-black text-sm text-white uppercase tracking-wider">
            Lencana
          </span>
        </h3>
        <p className="font-bold text-[#4a433e] text-xs">
          Satu lencana piala untuk tiap modul yang benar-benar selesai.
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {ENTRIES.map(([no, badgeId], idx) => {
          const earned = badges.includes(badgeId);
          const modul = MODUS_BY_NO.get(Number(no));
          const tier = TROPHY_TIERS[idx % TROPHY_TIERS.length];

          return (
            <Card
              key={badgeId}
              className={cn(
                "comic-card-sm comic-card-interactive gap-0 overflow-hidden rounded-[22px] py-0 ring-0",
                earned ? "bg-[#fff8dc]" : "bg-white",
              )}
            >
              <div
                aria-hidden
                className={cn(
                  "h-2 w-full border-[#181412] border-b-2",
                  earned
                    ? "bg-gradient-to-r from-[#ffd426] via-[#22c55e] to-[#ffd426]"
                    : "bg-[#e7dfd1]",
                )}
              />
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex min-w-0 items-center gap-3.5">
                  <span
                    aria-hidden
                    className={cn(
                      "comic-num-tile inline-flex size-14 shrink-0 items-center justify-center rounded-2xl",
                      earned
                        ? "bg-gradient-to-b from-[#fff5cc] to-[#ffd426] p-1"
                        : "bg-[#fcf6e8] text-[#574c44]",
                    )}
                  >
                    {earned ? (
                      <ComicTrophyArt tier={tier} className="size-12" />
                    ) : (
                      <Lock className="size-5 stroke-[2.5]" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "rounded-md border-[1.5px] border-[#181412] px-1.5 py-0.5 font-black text-[9px] uppercase",
                          earned
                            ? "bg-[#22c55e] text-[#181412]"
                            : "bg-[#fcf6e8] text-[#574c44]",
                        )}
                      >
                        {earned ? "Terbuka ✓" : "Terkunci"}
                      </span>
                    </div>
                    <h4 className="mt-1 font-black text-[#181412] text-sm">
                      {BADGE_LABEL[badgeId] ?? badgeId}
                    </h4>
                    <p className="mt-0.5 font-semibold text-[#4a433e] text-xs leading-snug">
                      {!progress
                        ? "Memuat progres di akunmu…"
                        : earned
                          ? "Sudah kamu dapatkan di akunmu."
                          : `Selesaikan modul ${no}${
                              modul ? ` — ${modul.nama}` : ""
                            } untuk membukanya.`}
                    </p>
                  </div>
                </div>

                <Button
                  asChild
                  className={cn(
                    "rounded-xl font-black text-xs",
                    earned ? "comic-btn-green" : "comic-btn-yellow",
                  )}
                >
                  <Link href={`/belajar/${no}`} data-pressable>
                    Modul {no}
                    <ArrowRight aria-hidden className="size-3.5 stroke-[2.6]" />
                  </Link>
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
