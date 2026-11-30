import { ArrowRight, Lock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  ContentLoading,
  ContentUnavailable,
} from "@/components/belajar/content-state";
import { Mascot } from "@/components/brand/mascot";
import { WorkspaceShell } from "@/components/shell/workspace-shell";
import {
  type LevelEntry,
  LevelPicker,
} from "@/components/simulasi/level-picker";
import { SimulasiHub } from "@/components/simulasi/simulasi-hub";
import { SimulasiSelectionProvider } from "@/components/simulasi/simulasi-selection-context";
import type { LearningSummary } from "@/lib/content/schema";
import {
  listModules,
  listSimulations,
  moduleSummaries,
} from "@/lib/content/store";

export const metadata: Metadata = {
  title: "Simulasi",
  description:
    "Latihan fiktif interaktif 3–5 menit untuk mengenali penipuan digital dan menjaga kendali akun.",
};

const PLANNED_COPY: Record<string, { title?: string; note: string }> = {
  "phishing-tautan": {
    title: "Pengintipan tautan & akun",
    note: "Mencari tautan mencurigakan",
  },
  "lowongan-tugas-berbayar": { note: "Waspadai jebakan kerja palsu" },
  "pinjol-fiktif": { note: "Pinjaman cepat berisiko tinggi" },
  "fake-call": { note: "Kenali identitas dengan cermat" },
};

function SimulasiAside({
  planned: PLANNED,
  levels,
}: {
  planned: LearningSummary[];
  levels: { available: LevelEntry[]; planned: LevelEntry[] };
}) {
  return (
    <div className="comic-scope flex flex-col gap-5 pr-1.5 pb-2">
      {PLANNED.length > 0 ? (
        <section
          aria-labelledby="planned-heading"
          className="comic-card overflow-hidden rounded-[22px] bg-white"
        >
          <div className="flex items-center justify-between gap-2 border-[#181412] border-b-[2.5px] bg-[#181412] px-4 py-2.5">
            <h2
              id="planned-heading"
              className="font-black text-[#ffd426] text-[11.5px] uppercase tracking-[0.1em]"
            >
              Level lain
            </h2>
            <span className="inline-flex items-center gap-1 font-bold text-white text-[10px]">
              Rencana
            </span>
          </div>
          <ul className="list-none divide-y divide-[#181412]/10 p-3">
            {PLANNED.map((modus) => {
              const copy = PLANNED_COPY[modus.id];
              const title = copy?.title ?? modus.nama;
              const note = copy?.note ?? modus.ciri[0];
              return (
                <li key={modus.id} className="flex items-start gap-2.5 py-2.5">
                  <span className="comic-num-tile grid size-8 shrink-0 place-items-center rounded-[10px] bg-[#ffd426] text-[#181412]">
                    <Lock
                      aria-hidden="true"
                      strokeWidth={2.2}
                      className="size-3.5"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className="font-black text-[#181412] text-[11.5px] leading-snug"
                        title={title}
                      >
                        {title}
                      </p>
                      <span className="shrink-0 rounded-full border border-[#181412] bg-[#fff8dc] px-2 py-0.5 font-extrabold text-[#181412] text-[8.5px]">
                        Rencana
                      </span>
                    </div>
                    <p
                      className="mt-0.5 text-[#5c534c] text-[11px] leading-snug"
                      title={note}
                    >
                      {note}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {/* Authentic Lumina Mascot Safety Card */}
      <section className="comic-card overflow-hidden rounded-[22px] bg-white">
        <div aria-hidden="true" className="comic-hazard-strip h-2.5 w-full" />
        <div className="comic-inset-header comic-halftone-yellow flex items-center justify-between gap-3 px-4 py-3.5">
          <div className="min-w-0">
            <span className="inline-block rounded-md border-[1.5px] border-[#181412] bg-[#181412] px-2 py-0.5 font-black text-[#ffd426] text-[9px] uppercase tracking-[0.08em]">
              CATATAN AMAN
            </span>
            <h2 className="comic-3d-header-gold mt-1.5 font-black text-[15.5px] leading-snug tracking-tight">
              Latihan, bukan pemindaian perangkat!
            </h2>
          </div>
          <span className="grid size-12 shrink-0 place-items-center rounded-[14px] border-2 border-[#181412] bg-white shadow-[2.5px_2.5px_0_#181412]">
            <Mascot className="comic-bob size-9" />
          </span>
        </div>
        <div className="bg-[#fffdf9] p-4">
          <p className="font-medium text-[#3a312a] text-[12px] leading-relaxed">
            Semua pesan, lampiran, meter, dan alat di simulasi ini fiktif.
            Latihan ini tidak mengubah perangkatmu dan tidak mengirim laporan ke
            mana pun. Penilaian mengikuti aturan skenario, bukan skor model.
            Jika kasus sedang terjadi sungguhan, segera hubungi penyedia akun
            melalui kanal resmi.
          </p>
          <div className="mt-4 flex justify-end">
            <Link
              href="/komunitas"
              aria-label="Buka komunitas"
              className="comic-btn-red inline-flex min-h-10 items-center gap-1.5 rounded-[12px] px-4 font-black text-xs"
            >
              Buka komunitas
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <LevelPicker available={levels.available} planned={levels.planned} />
    </div>
  );
}

export default function SimulasiPage() {
  return (
    <Suspense fallback={<ContentLoading />}>
      <SimulasiContent />
    </Suspense>
  );
}

export async function SimulasiContent() {
  await connection();
  let modules: Awaited<ReturnType<typeof listModules>>;
  let simulations: Awaited<ReturnType<typeof listSimulations>>;
  try {
    [modules, simulations] = await Promise.all([
      listModules(),
      listSimulations(),
    ]);
  } catch {
    return <ContentUnavailable />;
  }
  const featured = simulations[0];
  if (!featured) return <ContentUnavailable empty />;

  const summaries = moduleSummaries(modules);
  const PLANNED = summaries.filter(
    (m) => m.scenarioPlanned && !simulations.some((s) => s.moduleNo === m.no),
  );

  const levels = {
    available: simulations.map((item) => ({
      id: item.scenario.scenario.id,
      title: item.mission.title,
      note: `Level ${item.scenario.scenario.level} · ${item.mission.duration}`,
      href: `/simulasi/${item.scenario.scenario.id}`,
    })),
    planned: PLANNED.map((modus) => ({
      id: modus.id,
      title: PLANNED_COPY[modus.id]?.title ?? modus.nama,
      note: PLANNED_COPY[modus.id]?.note ?? modus.ciri[0],
    })),
  };

  return (
    <SimulasiSelectionProvider initialId={featured.scenario.scenario.id}>
      <WorkspaceShell
        label="Simulasi"
        aside={<SimulasiAside planned={PLANNED} levels={levels} />}
        progressModules={summaries}
      >
        <SimulasiHub simulations={simulations} />
      </WorkspaceShell>
    </SimulasiSelectionProvider>
  );
}
