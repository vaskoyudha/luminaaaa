"use client";

import {
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  FileText,
  Mail,
  Phone,
  Sparkles,
} from "lucide-react";
import * as React from "react";
import type { ReportChannelId } from "@/data/report-contacts";
import { REPORT_CONTACTS, type ReportContact } from "@/data/report-contacts";
import type { ReportChannel } from "@/data/tactics";
import { requestReportPolish } from "@/lib/companion/report-client";
import {
  buildReportDraft,
  type ReportInputs,
} from "@/lib/companion/report-template";
import type { ScoreResult } from "@/lib/contracts/score";
import { cn } from "@/lib/utils";

/**
 * ReportTemplate — from verdict to a sendable report.
 *
 * The draft is deterministic and built on the device. "Rapikan" is the only
 * action that touches the network, and a polish that drops a blank is thrown
 * away inside `requestReportPolish`.
 *
 * Nothing here is persisted: the fields live in component state and die with
 * the card.
 */
export function ReportTemplate({
  result,
  channels,
  defaultOpen = false,
  initialChannel = null,
}: {
  result: ScoreResult;
  channels: readonly ReportChannel[];
  /** Open the builder immediately, e.g. when the model opened it. */
  defaultOpen?: boolean;
  /** Preselect an institution the user asked for; ignored when not offered. */
  initialChannel?: ReportChannelId | null;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  const [inputs, setInputs] = React.useState<ReportInputs>({});
  const [channelId, setChannelId] = React.useState(
    initialChannel && channels.some((item) => item.id === initialChannel)
      ? initialChannel
      : (channels[0]?.id ?? "iasc"),
  );
  const [polished, setPolished] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [copyFailed, setCopyFailed] = React.useState(false);

  const draft = React.useMemo(
    () => buildReportDraft({ result, inputs, channel: channelId }),
    [result, inputs, channelId],
  );
  const body = polished ?? draft.body;
  const contacts = REPORT_CONTACTS[channelId] ?? [];
  const contactActions = contacts.map((contact) => (
    <ContactAction
      key={`${contact.kind}-${contact.value}`}
      contact={contact}
      draft={draft}
      body={body}
    />
  ));

  function field(key: keyof ReportInputs, label: string) {
    return (
      <label className="flex flex-col gap-1 font-bold text-[#3d3530] text-xs">
        <span>{label}</span>
        <input
          className="min-h-11 rounded-[10px] border-2 border-[#181412] bg-white px-3 text-sm text-[#181412] outline-none transition-shadow focus-visible:shadow-[2px_2px_0_#1f64eb] focus-visible:ring-2 focus-visible:ring-[#1f64eb]/40"
          value={inputs[key] ?? ""}
          onChange={(event) => {
            setPolished(null);
            setInputs((prev) => ({ ...prev, [key]: event.target.value }));
          }}
        />
      </label>
    );
  }

  async function polish() {
    setBusy(true);
    const text = await requestReportPolish({
      channelId,
      draft,
      facts: { modus: result.modus, tactics: [] },
    });
    setBusy(false);
    if (text) setPolished(text);
  }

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

  return (
    <div className="mt-3.5 flex flex-col gap-3 border-[#181412]/15 border-t-2 pt-3.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-[12px] border-2 border-[#181412] px-3.5 py-2.5 text-left font-black text-[13px] text-[#181412] shadow-[2.5px_2.5px_0_#181412] transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f64eb]",
          open ? "bg-[#ffd426]" : "bg-white hover:bg-[#fffaf0]",
        )}
      >
        <span className="inline-flex items-center gap-2">
          <FileText aria-hidden className="size-4 shrink-0 text-[#f04c2c]" />
          <span>Buat template laporan</span>
        </span>
        <ChevronDown
          aria-hidden
          strokeWidth={2.5}
          className={cn(
            "size-4 shrink-0 transition-transform duration-150",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? (
        <div className="flex flex-col gap-3 rounded-[12px] border-2 border-[#181412] bg-[#fcf6e8] p-3.5">
          <div className="grid gap-2.5 sm:grid-cols-2">
            {field("name", "Nama pelapor")}
            {field("perpetrator", "Nomor atau rekening pelaku")}
            {field("loss", "Jumlah kerugian")}
          </div>
          <label className="flex flex-col gap-1 font-bold text-[#3d3530] text-xs">
            <span>Kronologi singkat (opsional)</span>
            <textarea
              className="min-h-20 rounded-[10px] border-2 border-[#181412] bg-white px-3 py-2 text-sm text-[#181412] outline-none transition-shadow focus-visible:shadow-[2px_2px_0_#1f64eb] focus-visible:ring-2 focus-visible:ring-[#1f64eb]/40"
              spellCheck={false}
              value={inputs.narrative ?? ""}
              onChange={(event) => {
                setPolished(null);
                setInputs((prev) => ({
                  ...prev,
                  narrative: event.target.value,
                }));
              }}
            />
          </label>

          <div className="flex flex-wrap gap-2">
            {channels.map((channel) => {
              const active = channel.id === channelId;
              return (
                <button
                  key={channel.id}
                  type="button"
                  onClick={() => {
                    setChannelId(channel.id);
                    setPolished(null);
                  }}
                  className={cn(
                    "min-h-10 cursor-pointer rounded-[10px] border-2 border-[#181412] px-3 py-1.5 font-black text-xs transition-transform hover:-translate-y-0.5",
                    active
                      ? "bg-[#181412] text-[#ffd426] shadow-[2px_2px_0_#f04c2c]"
                      : "bg-white text-[#181412] hover:bg-[#fffaf0]",
                  )}
                >
                  {channel.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">{contactActions}</div>

          <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-[10px] border-2 border-[#181412]/25 bg-white p-3 font-mono text-xs text-[#181412] leading-relaxed">
            {body}
          </pre>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copy}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[10px] border-2 border-[#181412] bg-[#ffd426] px-3.5 py-1.5 font-black text-xs text-[#181412] shadow-[2px_2px_0_#181412] transition-transform hover:-translate-y-0.5"
            >
              {copied ? (
                <Check aria-hidden className="size-4" />
              ) : (
                <Copy aria-hidden className="size-4" />
              )}
              {copied ? "Tersalin" : "Salin"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={polish}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[10px] border-2 border-[#181412] bg-white px-3.5 py-1.5 font-black text-xs text-[#181412] shadow-[2px_2px_0_#181412] transition-transform hover:-translate-y-0.5 hover:bg-[#fffaf0] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Sparkles aria-hidden className="size-3.5 text-[#1f64eb]" />
              {busy ? "Merapikan…" : "Rapikan"}
            </button>
          </div>

          {copyFailed ? (
            <p className="font-medium text-[#b91c1c] text-xs leading-snug">
              Peramban menolak papan klip. Pilih teks di kotak di atas lalu
              salin manual.
            </p>
          ) : null}

          <p className="font-medium text-[#5c534c] text-xs leading-snug">
            Bank tetap langkah pertama: telepon nomor di belakang kartu atau di
            aplikasi resmi bank, lalu minta pembekuan akses.
          </p>
        </div>
      ) : null}
    </div>
  );
}

function ContactAction({
  contact,
  draft,
  body,
}: {
  contact: ReportContact;
  draft: { subject: string; body: string };
  body: string;
}) {
  const baseClass =
    "inline-flex min-h-10 items-center gap-1.5 rounded-[10px] border-2 border-[#181412] bg-white px-3 py-1.5 font-extrabold text-xs text-[#181412] shadow-[2px_2px_0_#181412] transition-colors hover:bg-[#ffd426]";

  if (contact.kind === "tel") {
    return (
      <a href={`tel:${contact.value}`} className={baseClass}>
        <Phone aria-hidden className="size-3.5" />
        <span>{contact.label}</span>
        <span className="tabular font-mono text-[#5c534c]">
          {contact.value}
        </span>
      </a>
    );
  }

  if (contact.kind === "wa") {
    return (
      <a
        href={`https://wa.me/${contact.value}?text=${encodeURIComponent(body)}`}
        target="_blank"
        rel="noreferrer noopener"
        className={baseClass}
      >
        Buka WhatsApp
      </a>
    );
  }

  if (contact.kind === "email") {
    const subject = encodeURIComponent(draft.subject);
    const text = encodeURIComponent(body);
    return (
      <a
        href={`mailto:${contact.value}?subject=${subject}&body=${text}`}
        className={baseClass}
      >
        <Mail aria-hidden className="size-3.5" />
        Buka draf email
      </a>
    );
  }

  return (
    <a
      href={contact.value}
      target="_blank"
      rel="noreferrer noopener"
      className={baseClass}
    >
      <ExternalLink aria-hidden className="size-3.5" />
      Buka formulir
    </a>
  );
}
