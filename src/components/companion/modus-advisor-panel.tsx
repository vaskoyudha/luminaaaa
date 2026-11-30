"use client";

import {
  ArrowRight,
  Compass,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Mascot } from "@/components/brand/mascot";
import { ModusRecommendationCard } from "@/components/companion/modus-recommendation-card";
import type { CrewId } from "@/lib/agents/identities";
import {
  type AdvisorApiResponse,
  buildModusKit,
} from "@/lib/agents/modus-advisor";
import { MODUS } from "@/lib/modus";
import { cn } from "@/lib/utils";

export interface AdvisorTrigger {
  modusId?: string;
  agentId?: CrewId;
  question?: string;
  nonce: number;
}

export function ModusAdvisorPanel({
  onRecommendedAgents,
  externalTrigger = null,
}: {
  onRecommendedAgents?: (agentIds: CrewId[]) => void;
  externalTrigger?: AdvisorTrigger | null;
}) {
  const [question, setQuestion] = useState("");
  const [activeModusId, setActiveModusId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AdvisorApiResponse | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const lastNonceRef = useRef<number>(0);

  const consult = useCallback(
    async (params: {
      question?: string;
      modusId?: string | null;
      preferredAgent?: CrewId | null;
    }) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setError(null);
      if (params.modusId !== undefined) {
        setActiveModusId(params.modusId);
      }

      try {
        const response = await fetch("/api/companion/advise", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            question: params.question?.trim() ?? "",
            modusId: params.modusId ?? null,
            preferredAgent: params.preferredAgent ?? null,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("request-failed");
        }

        const data = (await response.json()) as AdvisorApiResponse;
        setResult(data);
        setActiveModusId(data.kit.modus.isGeneral ? null : data.kit.modus.id);
        onRecommendedAgents?.(data.kit.specialists.map((s) => s.id));
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        const fallbackKit = buildModusKit(
          params.modusId ?? null,
          params.preferredAgent ?? null,
        );
        setResult({
          ok: true,
          kit: fallbackKit,
          advice: fallbackKit.fallbackAdvice,
          source: "fallback",
          modelConfigured: false,
        });
        setError(
          "Koneksi ke model sedang sibuk. Menampilkan rekomendasi terverifikasi dari katalog Lumina.",
        );
        onRecommendedAgents?.(fallbackKit.specialists.map((s) => s.id));
      } finally {
        if (abortRef.current === controller) {
          setLoading(false);
        }
      }
    },
    [onRecommendedAgents],
  );

  useEffect(() => {
    if (!externalTrigger || externalTrigger.nonce === lastNonceRef.current) {
      return;
    }
    lastNonceRef.current = externalTrigger.nonce;
    if (externalTrigger.question) {
      setQuestion(externalTrigger.question);
    }
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    void consult({
      question: externalTrigger.question ?? "",
      modusId: externalTrigger.modusId ?? null,
      preferredAgent: externalTrigger.agentId ?? null,
    });
  }, [externalTrigger, consult]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = question.trim();
    if (!trimmed && !activeModusId) return;
    void consult({ question: trimmed, modusId: null });
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setQuestion("");
    setActiveModusId(null);
    setResult(null);
    setError(null);
    setLoading(false);
    onRecommendedAgents?.([]);
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Konsultan modus penipuan"
      className="mb-5 pr-1"
    >
      <div className="comic-card overflow-hidden bg-[#fffdf9]">
        <div aria-hidden className="comic-hazard-strip h-2.5 w-full" />

        {/* High-contrast dark ink header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-[#181412] border-b-2 bg-[#181412] px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-[12px] border-2 border-[#ffd426] bg-[#fffdf9] p-1">
              <Mascot className="size-8" />
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#ffd426]">
                <Compass aria-hidden className="size-3.5 shrink-0" />
                <span>Konsultan Tim Agen Lumina</span>
              </p>
              <h2 className="mt-0.5 text-balance font-black text-[17px] leading-snug text-white sm:text-[19px]">
                Tanya modus penipuan, dapatkan saran & rekomendasi lengkap
              </h2>
            </div>
          </div>

          {result && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border-2 border-[#ffd426] bg-[#2a2420] px-3 py-1.5 text-[11.5px] font-extrabold text-[#ffd426] transition-colors hover:bg-[#ffd426] hover:text-[#181412] whitespace-nowrap shrink-0"
            >
              <RotateCcw aria-hidden className="size-3.5" />
              Reset
            </button>
          )}
        </div>

        <div className="p-4 sm:p-5">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-2.5 sm:flex-row"
          >
            <label htmlFor="modus-advisor-input" className="sr-only">
              Tanyakan jenis modus penipuan
            </label>
            <input
              id="modus-advisor-input"
              type="text"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Contoh: Gimana cara hindari stiker QRIS palsu atau CS minta share screen?"
              maxLength={600}
              className="min-h-11 flex-1 rounded-[12px] border-2 border-[#181412] bg-white px-3.5 py-2 text-[13.5px] font-medium text-[#181412] placeholder:text-[#7c7066] focus:outline-none focus:ring-2 focus:ring-[#1f64eb]"
            />
            <button
              type="submit"
              disabled={loading || (!question.trim() && !activeModusId)}
              className="comic-btn-red inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[12px] px-4 py-2 text-[13px] font-black text-white disabled:cursor-not-allowed disabled:opacity-55 whitespace-nowrap shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 aria-hidden className="size-4 animate-spin" />
                  <span>Menugaskan agen…</span>
                </>
              ) : (
                <>
                  <Send aria-hidden className="size-4" />
                  <span>Tanya Tim Agen</span>
                </>
              )}
            </button>
          </form>

          {/* 12 Quick-Select Modus Filter Buttons */}
          <div className="mt-3.5">
            <p className="text-[11.5px] font-extrabold text-[#5c534c]">
              Atau pilih langsung salah satu dari 12 modus penipuan:
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {MODUS.map((item) => {
                const active = activeModusId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      const prompt = `Apa ciri dan rekomendasi pencegahan untuk modus ${item.nama}?`;
                      setQuestion(prompt);
                      void consult({ question: prompt, modusId: item.id });
                    }}
                    className={cn(
                      "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border-2 border-[#181412] px-2.5 py-1 text-[11.5px] font-extrabold transition-all whitespace-nowrap",
                      active
                        ? "bg-[#ffd426] text-[#181412] shadow-[2px_2px_0_#181412]"
                        : "bg-[#fcf6e8] text-[#181412] hover:-translate-y-0.5 hover:bg-[#fff3b0]",
                    )}
                  >
                    <span className="font-mono text-[10px] font-black text-[#1f64eb] tabular-nums">
                      {String(item.no).padStart(2, "0")}
                    </span>
                    <span>{item.nama}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="mt-3 rounded-[10px] border-2 border-[#181412] bg-[#fff3b0] px-3 py-2 text-[12px] font-bold text-[#181412]">
              {error}
            </p>
          )}
        </div>
      </div>

      {/* Loading skeleton matching card geometry */}
      {loading && (
        <output
          aria-live="polite"
          className="comic-card mt-4 block overflow-hidden bg-[#fffdf9] p-5"
        >
          <div className="flex items-center gap-2.5 text-[13px] font-extrabold text-[#1f64eb]">
            <Sparkles aria-hidden className="size-4 animate-pulse" />
            <span>
              Tim agen spesialis sedang menyusun saran & paket rekomendasi…
            </span>
          </div>
          <div className="mt-3.5 space-y-2.5">
            <div className="h-4 w-3/4 animate-pulse rounded bg-[#f1e7d5]" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-[#f1e7d5]" />
            <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
              <div className="h-16 animate-pulse rounded-[12px] border-2 border-[#181412]/15 bg-[#fcf6e8]" />
              <div className="h-16 animate-pulse rounded-[12px] border-2 border-[#181412]/15 bg-[#fcf6e8]" />
              <div className="h-16 animate-pulse rounded-[12px] border-2 border-[#181412]/15 bg-[#fcf6e8]" />
            </div>
          </div>
        </output>
      )}

      {/* Result Recommendation Kit */}
      {!loading && result && (
        <div className="mt-4">
          <ModusRecommendationCard
            kit={result.kit}
            advice={result.advice}
            source={result.source}
            showCompanionCta
          />
        </div>
      )}

      {/* Gentle zero-state prompt before user asks */}
      {!loading && !result && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[12px] border-2 border-[#181412]/15 bg-[#fcf6e8] px-3.5 py-2.5 text-[12px] font-semibold text-[#5c534c]">
          <span>
            Pilih modus di atas atau klik salah satu dari 8 agen di diagram
            bawah untuk melihat peran & rekomendasi khususnya.
          </span>
          <span className="inline-flex items-center gap-1 font-extrabold text-[#1f64eb] whitespace-nowrap">
            <span>Tips · Modul · Simulasi · Lapor Resmi</span>
            <ArrowRight aria-hidden className="size-3.5" />
          </span>
        </div>
      )}
    </section>
  );
}
