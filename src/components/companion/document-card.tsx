"use client";

import { Check, Copy, Download, PenLine, RotateCcw } from "lucide-react";
import * as React from "react";
import { CompanionMarkdown } from "@/components/companion/companion-markdown";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * DocumentCard — the writing surface for the `tulis` lane.
 *
 * The model writes; this card is where the reader edits, copies, downloads,
 * and asks for a revision. Nothing is persisted and nothing leaves the device
 * except the revision the reader explicitly sends.
 */
export function DocumentCard({
  text,
  onRevise,
  className,
}: {
  text: string;
  /** Seeds the composer with a revision request; omitted on read-only surfaces. */
  onRevise?: (text: string) => void;
  className?: string;
}) {
  const [body, setBody] = React.useState(text);
  const [editing, setEditing] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [copyFailed, setCopyFailed] = React.useState(false);

  React.useEffect(() => {
    setBody(text);
  }, [text]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(body);
      setCopyFailed(false);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  }

  function download() {
    const blob = new Blob([body], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "lumina-dokumen.md";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function revise() {
    if (!onRevise) return;
    const trimmed = body.trim().slice(0, 1800);
    onRevise(
      `Revisi dokumen ini. Pertahankan fakta dan bagian yang sudah benar, lalu perbaiki bagian yang kurang jelas:\n\n${trimmed}`,
    );
  }

  return (
    <section
      aria-label="Dokumen yang ditulis"
      className={cn(
        "mt-1 flex w-full max-w-[820px] flex-col overflow-hidden rounded-[16px] border border-brand-line bg-panel shadow-rest motion-safe:animate-[document-in_340ms_ease-out_both]",
        className,
      )}
    >
      <header className="flex items-start justify-between gap-3 border-edge-soft border-b bg-brand-tint px-3.5 py-2.5">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
            <PenLine aria-hidden className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-[12.5px] text-txt">Dokumen</p>
            <p className="text-[10.5px] text-dim leading-snug">
              Ditulis oleh Lumina. Periksa dan sunting sebelum dikirim.
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-[5px] border border-brand-edge bg-panel/70 px-1.5 py-0.5 font-mono text-[10px] text-brand">
          {body.trim().length} karakter
        </span>
      </header>

      <div className="px-3.5 py-3">
        {editing ? (
          <textarea
            aria-label="Sunting dokumen"
            className="min-h-56 w-full resize-y rounded-[10px] border border-line bg-panel-2/30 px-3 py-2.5 text-[13px] text-txt leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            spellCheck={false}
            value={body}
            onChange={(event) => setBody(event.target.value)}
          />
        ) : (
          <div className="max-h-[420px] overflow-auto rounded-[10px] bg-panel-2/20 px-3 py-2.5">
            <CompanionMarkdown content={body} />
          </div>
        )}
      </div>

      <footer className="flex flex-wrap items-center gap-2 border-edge-soft border-t px-3.5 py-2.5 [&_button]:transition-transform [&_button]:active:scale-[0.98]">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="min-h-9"
          onClick={copy}
        >
          {copied ? (
            <Check
              aria-hidden
              className="size-3.5 motion-safe:animate-[check-pop_240ms_ease-out]"
            />
          ) : (
            <Copy aria-hidden className="size-3.5" />
          )}
          {copied ? "Tersalin" : "Salin"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="min-h-9"
          onClick={download}
        >
          <Download aria-hidden className="size-3.5" />
          Unduh .md
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="min-h-9"
          aria-pressed={editing}
          onClick={() => setEditing((prev) => !prev)}
        >
          <PenLine aria-hidden className="size-3.5" />
          {editing ? "Pratinjau" : "Sunting"}
        </Button>
        {onRevise ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="min-h-9"
            onClick={revise}
          >
            <RotateCcw aria-hidden className="size-3.5" />
            Minta revisi
          </Button>
        ) : null}
      </footer>

      {copyFailed ? (
        <p className="px-3.5 pb-2.5 text-[11px] text-dim leading-snug">
          Peramban menolak papan klip. Pilih teks di dokumen lalu salin manual.
        </p>
      ) : null}
    </section>
  );
}
