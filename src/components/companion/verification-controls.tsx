"use client";

import {
  Database,
  Download,
  FileSearch,
  Globe,
  ScanEye,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Attachment } from "@/components/companion/composer";
import {
  enrichScore,
  type PublicVerification,
  requestFileReputation,
} from "@/lib/companion/enrich";
import { scoreWithTrace, type TracedScore } from "@/lib/scoring/score";
import { cn } from "@/lib/utils";
import { inspectFileMetadata, sha256File } from "@/lib/verify/file";
import { imageForensics } from "@/lib/verify/image-forensics";
import { planEnrichment } from "@/lib/verify/plan";

export function VerificationControls({
  text,
  initial,
  attachments,
  onResult,
  embedded = false,
  onExportTrace,
}: {
  text: string;
  initial: TracedScore;
  attachments: Attachment[];
  onResult: (scored: TracedScore) => void;
  /** When embedded inside the unified verdict card, omit outer comic frame. */
  embedded?: boolean;
  /** Optional inline trace-export callback so all utilities stay grouped. */
  onExportTrace?: () => void | Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [results, setResults] = useState<PublicVerification[]>([]);
  const controls = useRef(new Set<AbortController>());
  useEffect(
    () => () => {
      for (const c of controls.current) c.abort();
    },
    [],
  );
  const plan = planEnrichment({ text, localRisk: initial.result.risk });

  async function verify(mode: "direct" | "cached") {
    setBusy(true);
    const control = new AbortController();
    controls.current.add(control);
    const timer = setTimeout(() => control.abort(), 3000);
    try {
      const result = await enrichScore(text, initial, control.signal, mode);
      if (control.signal.aborted) return;
      onResult(result.scored);
      setResults(result.verifications);
      setNote(
        result.scored.trace.stages.find((s) => s.id === "verify")?.note ?? null,
      );
    } finally {
      clearTimeout(timer);
      controls.current.delete(control);
      setBusy(false);
    }
  }

  async function verifyFile(attachment: Attachment) {
    setBusy(true);
    const control = new AbortController();
    controls.current.add(control);
    const timer = setTimeout(() => control.abort(), 3000);
    try {
      const sha256 = await sha256File(attachment.file);
      if (control.signal.aborted) return;
      const response = await requestFileReputation(
        sha256,
        attachment.name,
        control.signal,
      );
      if (control.signal.aborted) return;
      const local = inspectFileMetadata(attachment);
      if (response.signals.length || local.length)
        onResult(
          scoreWithTrace({
            text,
            extraSignals: [
              ...initial.result.signals.filter((s) => s.weight > 0),
              ...local,
              ...response.signals,
            ],
          }),
        );
      setNote(response.note);
    } catch {
      setNote(
        "Berkas belum bisa dihitung hash-nya; tidak ada isi berkas yang dikirim.",
      );
    } finally {
      clearTimeout(timer);
      controls.current.delete(control);
      setBusy(false);
    }
  }

  async function inspectImage(attachment: Attachment) {
    setBusy(true);
    try {
      const image = await createImageBitmap(attachment.file);
      if (image.width * image.height > 4_000_000) {
        image.close();
        setNote("Gambar terlalu besar untuk pemeriksaan lokal ini.");
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas");
      ctx.drawImage(image, 0, 0);
      const pixels = ctx.getImageData(0, 0, image.width, image.height);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.85),
      );
      let comparison: ImageData | undefined;
      if (blob) {
        const compressed = await createImageBitmap(blob);
        ctx.drawImage(compressed, 0, 0);
        comparison = ctx.getImageData(0, 0, image.width, image.height);
        compressed.close();
      }
      image.close();
      const found = imageForensics(pixels, comparison);
      setNote(
        found
          ? `${found.label} (${found.confidence}): ${found.reasons.join("; ")}. ${found.note}`
          : "Pemeriksaan gambar lokal selesai. Hasil terbatas ini tidak membuktikan keaslian gambar.",
      );
    } catch {
      setNote("Pemeriksaan gambar lokal belum tersedia pada browser ini.");
    } finally {
      setBusy(false);
    }
  }

  const hasVerification = plan.urls.length > 0 || attachments.length > 0;
  if (!hasVerification && !onExportTrace) return null;

  const buttonBase =
    "inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[10px] border-2 border-[#181412] px-3 py-1.5 font-extrabold text-[12px] text-[#181412] shadow-[2px_2px_0_#181412] transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <section
      aria-label="Verifikasi opsional"
      className={cn(
        "flex min-w-0 flex-col gap-2.5 text-sm",
        embedded
          ? "bg-[#fcf6e8] px-4 py-3.5 sm:px-5"
          : "comic-card bg-[#fcf6e8] p-4",
      )}
    >
      <div className="flex items-start gap-2">
        <ShieldCheck
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-[#1f64eb]"
        />
        <p className="text-[12px] font-medium leading-snug text-[#5c534c]">
          <strong className="font-extrabold text-[#181412]">
            Verifikasi opsional
          </strong>{" "}
          mengirim URL atau hash ke layanan reputasi. Isi pesan dan berkas tidak
          dikirim.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {plan.urls.length > 0 && (
          <>
            <button
              type="button"
              className={cn(buttonBase, "bg-[#ffd426] hover:bg-[#ffdf5e]")}
              disabled={busy}
              onClick={() => void verify("direct")}
            >
              <Globe aria-hidden className="size-3.5 shrink-0" />
              <span>Periksa fakta publik URL</span>
            </button>
            <button
              type="button"
              className={cn(buttonBase, "bg-white hover:bg-[#fffaf0]")}
              disabled={busy}
              onClick={() => void verify("cached")}
            >
              <Database
                aria-hidden
                className="size-3.5 shrink-0 text-[#1f64eb]"
              />
              <span>Reputasi tersimpan saja</span>
            </button>
          </>
        )}
        {attachments.slice(0, 2).map((a) => (
          <button
            key={a.id}
            type="button"
            className={cn(
              buttonBase,
              "max-w-full whitespace-normal bg-white text-left hover:bg-[#fffaf0]",
            )}
            disabled={busy}
            onClick={() => void verifyFile(a)}
          >
            <FileSearch
              aria-hidden
              className="size-3.5 shrink-0 text-[#f04c2c]"
            />
            <span>Periksa hash {a.name}</span>
          </button>
        ))}
        {process.env.NEXT_PUBLIC_IMAGE_FORENSICS === "on" &&
          attachments
            .filter((a) => a.type.startsWith("image/"))
            .slice(0, 1)
            .map((a) => (
              <button
                key={`image-${a.id}`}
                type="button"
                className={cn(buttonBase, "bg-white hover:bg-[#fffaf0]")}
                disabled={busy}
                onClick={() => void inspectImage(a)}
              >
                <ScanEye
                  aria-hidden
                  className="size-3.5 shrink-0 text-[#149e58]"
                />
                <span>Indikasi edit (eksperimental)</span>
              </button>
            ))}
        {onExportTrace ? (
          <button
            type="button"
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[10px] border-2 border-[#181412]/35 bg-transparent px-3 py-1.5 font-bold text-[12px] text-[#3d3530] transition-colors hover:border-[#181412] hover:bg-white hover:text-[#181412]"
            onClick={() => void onExportTrace()}
          >
            <Download aria-hidden className="size-3.5 shrink-0" />
            <span>Ekspor jejak tanpa isi pesan</span>
          </button>
        ) : null}
      </div>

      {note && (
        <p
          className="break-words rounded-[10px] border-2 border-[#181412]/15 bg-white px-3 py-2 text-[12.5px] font-medium text-[#181412]"
          aria-live="polite"
        >
          {note}
        </p>
      )}
      {results.map((r, i) => (
        <div
          key={`${r.status}-${i}`}
          className="rounded-[10px] border-2 border-[#181412]/15 bg-white px-3 py-2 text-xs text-[#3d3530]"
        >
          <p className="font-semibold text-[#181412]">
            {r.domainAgeDays !== null && r.domainAgeDays !== undefined
              ? `Usia domain: ${r.domainAgeDays} hari. `
              : ""}
            {r.tls?.issuer ? `Penerbit TLS: ${r.tls.issuer}. ` : ""}
          </p>
          {r.blocklists?.map((s) => (
            <p key={s.source} className="mt-0.5">
              Sumber: <strong className="text-[#181412]">{s.source}</strong> —{" "}
              {s.status === "tidak tersedia"
                ? s.status
                : s.listed
                  ? "tercatat"
                  : "tidak ditemukan pada sumber ini"}
            </p>
          ))}
        </div>
      ))}
    </section>
  );
}
