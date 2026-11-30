"use client";
import { RotateCcw } from "lucide-react";
import Link from "next/link";
import { useStoredProgress } from "@/components/belajar/belajar-progress";
import { Card, CardContent } from "@/components/ui/card";
import { PATTERN_BY_ID } from "@/data/patterns";

export function Remediation({
  moduleNo,
  onNavigateSection,
}: {
  moduleNo: number;
  onNavigateSection?: (sectionId: "contoh" | "checklist") => void;
}) {
  const progress = useStoredProgress();
  const patterns = (progress?.missedPatterns ?? [])
    .map((id) => PATTERN_BY_ID.get(id))
    .filter((p) => p?.moduleNo === moduleNo);
  if (!patterns.length) return null;
  return (
    <Card
      id="tinjau"
      className="comic-card scroll-mt-24 gap-0 overflow-hidden bg-white py-0 ring-0"
    >
      <div className="comic-checker-strip h-3 w-full" aria-hidden />
      <div className="flex items-center gap-2 border-[#181412] border-b-[2.5px] bg-[#ff5c1b] px-5 py-3 text-white">
        <RotateCcw aria-hidden className="size-4" />
        <p className="font-black text-[11px] uppercase tracking-[0.14em]">
          Perlu ditinjau ulang
        </p>
      </div>
      <CardContent className="bg-[#fffaf0] py-5">
        <h2 className="font-black text-[#181412] text-lg tracking-tight">
          Tinjau pola yang kamu lewatkan
        </h2>
        <ul className="mt-3 flex flex-col gap-3">
          {patterns.slice(0, 3).map((p) => {
            if (!p) return null;
            const target: "contoh" | "checklist" =
              p.tactic === "tautan" ? "contoh" : "checklist";
            return (
              <li key={p.id} className="comic-card-sm bg-white p-3.5">
                <p className="font-black text-[#181412] text-sm">{p.label}</p>
                <p className="mt-1 font-medium text-[#574c44] text-sm">
                  {p.sign}
                </p>
                {onNavigateSection ? (
                  <button
                    type="button"
                    onClick={() => onNavigateSection(target)}
                    className="comic-btn-yellow mt-2.5 inline-flex min-h-9 items-center rounded-xl px-3.5 py-1.5 font-black text-[#181412] text-xs"
                  >
                    Tinjau bagian materi
                  </button>
                ) : (
                  <Link
                    className="comic-btn-yellow mt-2.5 inline-flex min-h-10 items-center rounded-xl px-3.5 py-1.5 font-black text-[#181412] text-xs"
                    href={`#${target}`}
                  >
                    Tinjau bagian materi
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
        <Link
          className="comic-btn-blue mt-4 inline-flex min-h-11 items-center rounded-xl px-4 py-2 font-black text-white text-xs"
          href={`/belajar/latihan?pola=${patterns[0]?.id}`}
        >
          Latih kembali pola ini
        </Link>
      </CardContent>
    </Card>
  );
}
