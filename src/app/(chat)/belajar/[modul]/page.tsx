import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { BelajarShell } from "@/components/belajar/belajar-shell";
import {
  ContentLoading,
  ContentUnavailable,
} from "@/components/belajar/content-state";
import { ModulBody } from "@/components/belajar/modul-body";
import { LevelSignalBadge } from "@/components/belajar/modul-visual";
import { ModuleProgressBox } from "@/components/belajar/module-progress-box";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { listModules, moduleSummaries } from "@/lib/content/store";

import { formattedLaporan } from "@/lib/modus";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Modul" };

// Module numbers are loaded from PostgreSQL, including courses added after build.
export const instant = false;

export default function ModulPage(props: {
  params: Promise<{ modul: string }>;
}) {
  return (
    <Suspense fallback={<ContentLoading />}>
      <ModulContent {...props} />
    </Suspense>
  );
}
export async function ModulContent({
  params,
}: {
  params: Promise<{ modul: string }>;
}) {
  await connection();
  const { modul } = await params;
  if (!/^[1-9]\d?$/.test(modul)) notFound();
  const no = Number(modul);
  let modules: Awaited<ReturnType<typeof listModules>>;
  try {
    modules = await listModules();
  } catch {
    return <ContentUnavailable />;
  }
  const found = modules.find((m) => m.metadata.no === no);
  if (!found) notFound();
  const { metadata: entry, content: isi } = found;
  const ready = !!isi;
  const sorted = moduleSummaries(modules);
  const idx = sorted.findIndex((m) => m.no === entry.no);
  const next = sorted[(idx + 1) % sorted.length];

  return (
    <BelajarShell modules={sorted} className="comic-scope comic-grid-bg">
      <Link
        href="/belajar"
        data-pressable
        className="comic-btn-white inline-flex min-h-10 w-fit items-center gap-2 rounded-xl px-3.5 py-1.5 font-black text-[#181412] text-xs uppercase tracking-wide"
      >
        <ArrowLeft aria-hidden className="size-3.5 stroke-[2.8]" />
        Semua modul
      </Link>

      <section
        aria-labelledby="modul-judul"
        className={cn(
          "relative overflow-hidden rounded-[24px]",
          ready ? "comic-halftone-orange" : "comic-card bg-[#fcf6e8]",
        )}
      >
        <div aria-hidden className="comic-checker-strip" />
        <span
          aria-hidden
          className={cn(
            "tabular pointer-events-none absolute -right-3 -bottom-10 select-none font-black text-[176px] leading-none",
            ready ? "text-[#181412]/12" : "text-[#181412]/6",
          )}
        >
          {String(entry.no).padStart(2, "0")}
        </span>

        <div className="relative flex min-h-[200px] flex-col justify-between gap-6 p-5 sm:min-h-[224px] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="comic-sticker inline-flex items-center rounded-xl bg-white px-2.5 py-1">
                <LevelSignalBadge level={entry.level} />
              </span>
              <span className="comic-sticker rounded-xl bg-[#ffd426] px-3 py-1 font-black text-[#181412] text-xs">
                {formattedLaporan(entry)}
                {entry.laporan !== null ? " laporan" : ""}
              </span>
            </div>

            <Badge
              variant="secondary"
              className={cn(
                "comic-sticker h-auto rounded-xl px-3 py-1 font-black text-xs uppercase tracking-wider",
                ready
                  ? "bg-[#22c55e] text-[#181412]"
                  : "bg-white text-[#4a433e]",
              )}
            >
              {ready ? "Lengkap" : "Segera"}
            </Badge>
          </div>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="min-w-0">
              <span
                className={cn(
                  "inline-block rounded-lg border-2 border-[#181412] px-2.5 py-0.5 font-black text-[11px] uppercase tracking-widest",
                  ready
                    ? "bg-[#181412] text-[#ffd426]"
                    : "bg-[#ffd426] text-[#181412]",
                )}
              >
                Modul {String(entry.no).padStart(2, "0")} · Level {entry.level}
              </span>
              <h1
                id="modul-judul"
                className={cn(
                  "mt-2 font-black text-2xl leading-tight sm:text-3xl",
                  ready ? "comic-title-pop text-white" : "text-[#181412]",
                )}
              >
                {entry.nama}
              </h1>
              <p
                className={cn(
                  "mt-1.5 max-w-2xl font-bold text-xs leading-relaxed sm:text-sm",
                  ready ? "text-white/95" : "text-[#4a433e]",
                )}
              >
                {entry.ciri.join(" · ")}
              </p>
            </div>

            <ModuleProgressBox no={entry.no} ready={ready} />
          </div>
        </div>
      </section>

      <dl className="grid gap-3 sm:grid-cols-3">
        <Card className="comic-card-sm gap-0 rounded-[18px] bg-white py-0 ring-0">
          <CardContent className="py-3.5">
            <dt className="font-black text-[#4a433e] text-[10px] uppercase tracking-wider">
              Laporan IASC
            </dt>
            <dd className="tabular mt-1 font-black text-[#1f64eb] text-lg">
              {formattedLaporan(entry)}
              {entry.laporan !== null ? " laporan" : ""}
            </dd>
          </CardContent>
        </Card>
        <Card className="comic-card-sm gap-0 rounded-[18px] bg-[#fff8dc] py-0 ring-0">
          <CardContent className="py-3.5">
            <dt className="font-black text-[#4a433e] text-[10px] uppercase tracking-wider">
              Estimasi kerugian
            </dt>
            <dd className="tabular mt-1 font-black text-[#ef4423] text-lg">
              {entry.kerugian}
            </dd>
          </CardContent>
        </Card>
        <Card className="comic-card-sm gap-0 rounded-[18px] bg-[#dcfce7] py-0 ring-0">
          <CardContent className="py-3.5">
            <dt className="font-black text-[#4a433e] text-[10px] uppercase tracking-wider">
              Status modul
            </dt>
            <dd className="mt-1 font-black text-[#15803d] text-lg">
              {ready ? "Bisa dipelajari" : "Belum ditulis"}
            </dd>
          </CardContent>
        </Card>
      </dl>

      <p className="font-bold text-[#4a433e] text-xs">
        {entry.laporan !== null
          ? "Sumber angka: IASC OJK, November 2024–Oktober 2025."
          : "Modul ini tidak memakai angka laporan; rujukannya peringatan resmi dan kanal instansi."}
      </p>

      {isi ? (
        <ModulBody
          modul={isi}
          moduleName={entry.nama}
          nextModule={next && next.no !== entry.no ? next : null}
        />
      ) : (
        <Card className="comic-card gap-0 rounded-[22px] bg-white py-0 ring-0">
          <CardContent className="py-5">
            <h2 className="font-black text-[#181412] text-2xl">
              Modul ini belum ditulis
            </h2>
            <p className="mt-2 font-semibold text-[#4a433e]">
              Statusnya “segera”, bukan stub kosong. Kami lebih memilih mengaku
              daripada menampilkan modul setengah jadi.
            </p>
          </CardContent>
        </Card>
      )}

      {next && next.no !== entry.no ? (
        <nav aria-label="Modul berikutnya">
          <Card className="comic-card comic-card-interactive gap-0 rounded-[20px] bg-white py-0 ring-0">
            <Link
              href={`/belajar/${next.no}`}
              data-pressable
              className="group flex items-center justify-between gap-3 rounded-[20px] p-3.5"
            >
              <span className="flex min-w-0 items-center gap-3.5">
                <span
                  aria-hidden
                  className="comic-num-tile tabular inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#ffd426] font-black text-[#181412] text-base"
                >
                  {String(next.no).padStart(2, "0")}
                </span>
                <span className="min-w-0">
                  <span className="block font-black text-[#ef4423] text-[11px] uppercase tracking-wider">
                    Modul berikutnya
                  </span>
                  <span className="mt-0.5 block truncate font-black text-[#181412] text-base">
                    {next.nama}
                  </span>
                  <span className="mt-0.5 block font-semibold text-[#4a433e] text-xs">
                    {next.ready
                      ? "Sudah lengkap — lanjutkan belajarmu."
                      : "Belum ditulis (segera). Kamu tetap bisa melihat ringkasannya."}
                  </span>
                </span>
              </span>
              <span className="comic-num-tile inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#181412] text-[#ffd426] transition-transform duration-150 group-hover:translate-x-0.5">
                <ArrowRight aria-hidden className="size-4 stroke-[2.8]" />
              </span>
            </Link>
          </Card>
        </nav>
      ) : null}
    </BelajarShell>
  );
}
