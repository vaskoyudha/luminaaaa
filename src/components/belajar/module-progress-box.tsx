"use client";

import { useStoredProgress } from "@/components/belajar/belajar-progress";
import { cn } from "@/lib/utils";

/**
 * Live completion scoreboard box inside the module hero banner.
 */
export function ModuleProgressBox({
  no,
  ready,
}: {
  no: number;
  ready: boolean;
}) {
  const progress = useStoredProgress();
  const done = progress?.completedModules.includes(no) ?? false;

  return (
    <div
      className={cn(
        "comic-card-sm shrink-0 rounded-2xl px-4 py-2.5 text-right",
        done ? "bg-[#dcfce7]" : "bg-white",
      )}
    >
      <span className="block font-black text-[#4a433e] text-[10px] uppercase tracking-wider">
        Progres modul
      </span>
      <span
        className={cn(
          "tabular block font-black text-xl leading-tight",
          done ? "text-[#15803d]" : "text-[#181412]",
        )}
      >
        {progress ? `${done ? 100 : 0}%` : "—"}
      </span>
      <span className="block font-bold text-[#4a433e] text-[10px]">
        {ready ? (done ? "Selesai" : "Belum selesai") : "Belum ditulis"}
      </span>
    </div>
  );
}
