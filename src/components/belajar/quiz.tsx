"use client";

import { TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: QuizOption[];
  correctId: string;
  /** Why the chosen answer was wrong — shown instantly, never blocks the flow. */
  rationale: string;
}

interface QuizProps {
  questions: QuizQuestion[];
  /** Called once, only when the learner reaches the pass bar (≥60%). */
  onDone: (
    score: number,
    total: number,
    missed: string[],
    answers: Record<string, string>,
  ) => void;
  onAttempt?: (answers: Record<string, string>) => void;
}

const LETTERS = ["A", "B", "C", "D", "E"] as const;
const PASS_MARK = 0.6;

/**
 * Deterministic option order per question and retry: it removes the fixed
 * "correct answer is B" position without breaking SSR hydration or the answer
 * ids stored on the server.
 */
function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleOptions<T>(items: readonly T[], seedText: string): T[] {
  let seed = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    seed ^= seedText.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const random = mulberry32(seed);
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * One question at a time ("apa yang kamu lakukan sekarang?"). Picking locks
 * the answer and shows the rationale immediately — the same teaching rule
 * the simulation uses (§5-C) — then the learner advances with an explicit
 * button. AppNext styling: white option rows, green/red state from tokens.
 */
export function Quiz({ questions, onDone, onAttempt }: QuizProps) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<
    { questionId: string; optionId: string; correct: boolean }[]
  >([]);
  const [finished, setFinished] = useState(false);
  const [retries, setRetries] = useState(0);
  // True while the learner re-opens one question from the review list. The
  // answer must return to the summary, not advance through the quiz again.
  const [reviewing, setReviewing] = useState(false);
  const promptRef = useRef<HTMLHeadingElement>(null);

  // Advancing (buttons or review retry) swaps the whole question; keep
  // keyboard/screen-reader users oriented by moving focus to the new prompt.
  // `index` and `finished` are triggers, not reads: the effect must re-run
  // when the question or the screen changes.
  // biome-ignore lint/correctness/useExhaustiveDependencies: deliberate re-focus
  useEffect(() => {
    promptRef.current?.focus({ preventScroll: true });
  }, [index, finished]);

  const total = questions.length;
  const question = questions[index];
  const options = shuffleOptions(question.options, `${question.id}:${retries}`);
  const isLast = index === total - 1;
  const locked = picked !== null;
  const wasCorrect = locked && picked === question.correctId;
  // Score and misses are derived from attempts, so re-answering a question
  // from the review replaces its record instead of double-counting.
  const correctCount = attempts.filter((a) => a.correct).length;
  const passed = correctCount / total >= PASS_MARK;

  function finish(
    score: number,
    missedList: string[],
    latest: typeof attempts,
  ) {
    const answers = Object.fromEntries(
      latest.map((a) => [a.questionId, a.optionId]),
    );
    onAttempt?.(answers);
    setFinished(true);
    if (score / total >= PASS_MARK) {
      onDone(score, total, missedList, answers);
    }
  }

  function pick(optionId: string) {
    if (locked) return;
    const correct = optionId === question.correctId;
    const newAttempts = [
      ...attempts.filter((a) => a.questionId !== question.id),
      { questionId: question.id, optionId, correct },
    ];
    const newCorrect = newAttempts.filter((a) => a.correct).length;
    const newMissed = newAttempts
      .filter((a) => !a.correct)
      .map((a) => a.questionId);
    setAttempts(newAttempts);
    setPicked(optionId);
    // Last question, or a question re-opened from the review: either way the
    // answer closes the round and returns to the score screen.
    if (isLast || reviewing) finish(newCorrect, newMissed, newAttempts);
  }

  function next() {
    if (isLast) return;
    setIndex((i) => i + 1);
    setPicked(null);
  }

  function retryQuestion(questionId: string) {
    const target = questions.findIndex((q) => q.id === questionId);
    if (target === -1) return;
    // Keep the old attempt until the learner picks again: `pick` replaces
    // it, so leaving without answering does not erase the review entry.
    setFinished(false);
    setReviewing(true);
    setIndex(target);
    setPicked(null);
  }

  function retry() {
    setIndex(0);
    setPicked(null);
    setAttempts([]);
    setFinished(false);
    setReviewing(false);
    setRetries((n) => n + 1);
  }

  const OPTION_TILE_PALETTE = [
    "bg-[#ffd426] text-[#181412]",
    "bg-[#1f64eb] text-white",
    "bg-[#f05a1a] text-white",
    "bg-[#22c55e] text-[#181412]",
    "bg-[#ef4423] text-white",
  ];

  if (finished) {
    const wrongAttempts = attempts.filter((a) => !a.correct);
    const pctScore = Math.round((correctCount / total) * 100);
    return (
      <div className="flex flex-col gap-5">
        {/* Comic Result Podium Card */}
        <div
          className={cn(
            "relative overflow-hidden rounded-2xl p-5",
            passed ? "comic-halftone-green" : "comic-halftone-yellow",
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <span
                className={cn(
                  "comic-num-tile tabular inline-flex size-14 shrink-0 -rotate-3 flex-col items-center justify-center rounded-2xl font-black leading-none",
                  passed
                    ? "bg-[#ffd426] text-[#181412]"
                    : "bg-[#ef4423] text-white",
                )}
              >
                <span className="text-lg">
                  {correctCount}/{total}
                </span>
                <span className="mt-0.5 text-[9px] uppercase">{pctScore}%</span>
              </span>
              <div>
                <p className="tabular font-black text-[#181412] text-xl leading-tight">
                  {correctCount} benar dari {total} soal
                </p>
                <p className="mt-1 font-bold text-[#181412]/85 text-sm leading-relaxed">
                  {passed
                    ? "Lulus ambang 60%. Pola ini sudah kamu kenali. Tandai modul selesai di bawah untuk menyimpan lencana."
                    : "Belum mencapai ambang 60%. Baca ulang anatominya di atas, lalu coba lagi."}
                </p>
              </div>
            </div>

            <span
              className={cn(
                "comic-stamp shrink-0 rounded-lg bg-white px-3 py-1 font-black text-xs uppercase tracking-[0.14em]",
                passed ? "text-[#15803d]" : "text-[#ef4423]",
              )}
            >
              {passed ? "LULUS MISI!" : "COBA LAGI"}
            </span>
          </div>
        </div>

        {wrongAttempts.length > 0 ? (
          <section aria-labelledby="tinjau-salah" className="space-y-3">
            <div className="flex items-center gap-2">
              <h4
                id="tinjau-salah"
                className="comic-sticker inline-block -rotate-1 rounded-lg bg-[#ef4423] px-3 py-1 font-black text-white text-xs uppercase tracking-wider"
              >
                Tinjau yang kamu lewatkan
              </h4>
            </div>
            <ul className="flex flex-col gap-3">
              {wrongAttempts.map((attempt, idx) => {
                const q = questions.find(
                  (item) => item.id === attempt.questionId,
                );
                if (!q) return null;
                const chosen = q.options.find((o) => o.id === attempt.optionId);
                const correct = q.options.find((o) => o.id === q.correctId);
                return (
                  <li key={attempt.questionId}>
                    <Card className="comic-card-sm gap-0 overflow-hidden rounded-2xl bg-white py-0 ring-0">
                      <div className="flex items-center justify-between border-[#181412] border-b-2 bg-[#fcf6e8] px-4 py-2">
                        <span className="font-black text-[#181412] text-[10.5px] uppercase tracking-wider">
                          Evaluasi #{idx + 1}
                        </span>
                        <span className="rounded-md border border-[#181412] bg-[#fee2e2] px-2 py-0.5 font-black text-[#b91c1c] text-[10px] uppercase">
                          Perlu koreksi
                        </span>
                      </div>
                      <CardContent className="flex flex-col gap-2 py-4">
                        <p className="font-extrabold text-[#181412]">
                          {q.prompt}
                        </p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          <p className="rounded-xl border-2 border-[#181412] bg-[#fee2e2] px-3 py-2 font-bold text-[#991b1b] text-xs">
                            <span className="block text-[10px] uppercase opacity-80">
                              Jawabanmu:
                            </span>{" "}
                            <span>{chosen?.label}</span>
                          </p>
                          <p className="rounded-xl border-2 border-[#181412] bg-[#dcfce7] px-3 py-2 font-bold text-[#14532d] text-xs">
                            <span className="block text-[10px] uppercase opacity-80">
                              Yang aman:
                            </span>{" "}
                            <span>{correct?.label}</span>
                          </p>
                        </div>
                        <p className="mt-1 rounded-xl border-2 border-[#181412]/15 border-dashed bg-[#fffdf7] px-3 py-2 font-semibold text-[#3c3530] text-sm">
                          {q.rationale}
                        </p>
                        <Button
                          type="button"
                          size="sm"
                          className="comic-btn-yellow mt-1 min-h-10 w-fit rounded-xl px-4 font-black text-[#181412]"
                          onClick={() => retryQuestion(q.id)}
                        >
                          Coba soal ini lagi
                        </Button>
                      </CardContent>
                    </Card>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        {!passed ? (
          <Button
            type="button"
            className="comic-btn-red min-h-11 w-fit rounded-xl px-6 font-black text-white"
            onClick={retry}
          >
            Coba lagi
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div key={`${retries}-${index}`} className="flex min-w-0 flex-col gap-4">
      {/* Arcade Quiz Scoreboard Bar */}
      <div className="comic-card-sm flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3">
        <output className="tabular shrink-0 rounded-lg border-2 border-[#181412] bg-[#ffd426] px-2.5 py-1 font-black text-[#181412] text-xs uppercase">
          Soal {index + 1} dari {total}
        </output>

        <Progress
          value={((index + 1) / total) * 100}
          aria-label="Kemajuan kuis"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={index + 1}
          className="h-3.5 flex-1 rounded-full border-2 border-[#181412] bg-[#fcf6e8] [&>[data-slot=progress-indicator]]:bg-[#1f64eb]"
        />

        {/* Mini comic result blocks per question */}
        <div aria-hidden className="hidden items-center gap-1 sm:flex">
          {questions.map((q, qIdx) => {
            const past = attempts.find((a) => a.questionId === q.id);
            const isCurrent = qIdx === index;
            return (
              <span
                key={q.id}
                className={cn(
                  "inline-flex size-6 items-center justify-center rounded-md border-[1.5px] border-[#181412] font-black text-[10px]",
                  past?.correct
                    ? "bg-[#22c55e] text-[#181412]"
                    : past && !past.correct
                      ? "bg-[#ef4423] text-white"
                      : isCurrent
                        ? "bg-[#ffd426] text-[#181412] shadow-[1.5px_1.5px_0_#181412]"
                        : "bg-[#fcf6e8] text-[#7a6d62]",
                )}
              >
                {past?.correct ? "✓" : past ? "✕" : qIdx + 1}
              </span>
            );
          })}
        </div>
      </div>

      {/* Ruled Case Scenario Prompt Box */}
      <div className="comic-card-sm comic-paper-ruled rounded-2xl border-l-[6px] border-l-[#1f64eb] p-4 sm:p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md border-[1.5px] border-[#181412] bg-[#1f64eb] px-2.5 py-0.5 font-black text-[10px] text-white uppercase tracking-wider">
            Situasi Nyata · Kasus #{index + 1}
          </span>
          <span className="font-black text-[#4a433e] text-[10.5px] uppercase tracking-wider">
            Pilih tindakan paling aman
          </span>
        </div>
        <h3
          ref={promptRef}
          tabIndex={-1}
          className="font-black text-[#181412] text-lg leading-snug outline-none sm:text-xl"
        >
          {question.prompt}
        </h3>
      </div>

      {/* Color-coded Comic Option Cards */}
      <div className="flex flex-col gap-2.5">
        {options.map((option, i) => {
          const isPicked = picked === option.id;
          const isCorrect = option.id === question.correctId;
          const state = !locked
            ? undefined
            : isCorrect
              ? "correct"
              : isPicked
                ? "wrong"
                : undefined;
          const tileColor = OPTION_TILE_PALETTE[i % OPTION_TILE_PALETTE.length];
          return (
            <Button
              key={option.id}
              type="button"
              variant="outline"
              aria-disabled={locked}
              onClick={() => pick(option.id)}
              data-state={state}
              className={cn(
                "comic-card-sm h-auto min-h-[58px] w-full justify-between gap-3 rounded-2xl bg-white px-4 py-3 text-left font-bold text-[#181412] text-base whitespace-normal hover:bg-[#fffdf0]",
                !locked && "comic-card-interactive",
                "aria-disabled:cursor-default",
                "data-[state=correct]:bg-[#dcfce7] data-[state=correct]:text-[#14532d]",
                "data-[state=wrong]:bg-[#fee2e2] data-[state=wrong]:text-[#991b1b]",
              )}
            >
              <span className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden
                  className={cn(
                    "comic-num-tile inline-flex size-8 shrink-0 items-center justify-center rounded-lg font-black text-xs",
                    state === "correct"
                      ? "bg-[#22c55e] text-[#181412]"
                      : state === "wrong"
                        ? "bg-[#ef4423] text-white"
                        : tileColor,
                  )}
                >
                  {LETTERS[i]}
                </span>
                <span>{option.label}</span>
              </span>

              {state === "correct" ? (
                <span
                  aria-hidden
                  className="shrink-0 rounded-md border-[1.5px] border-[#181412] bg-[#22c55e] px-2 py-0.5 font-black text-[#181412] text-[10px] uppercase"
                >
                  Aman ✓
                </span>
              ) : state === "wrong" ? (
                <span
                  aria-hidden
                  className="shrink-0 rounded-md border-[1.5px] border-[#181412] bg-[#ef4423] px-2 py-0.5 font-black text-[10px] text-white uppercase"
                >
                  Bahaya!
                </span>
              ) : null}
            </Button>
          );
        })}
      </div>

      {locked && !wasCorrect ? (
        <Alert
          variant="destructive"
          className="comic-card-sm rounded-2xl border-l-[6px] border-l-[#ef4423] bg-[#fee2e2] text-[#991b1b] [&>[data-slot=alert-description]]:font-semibold [&>[data-slot=alert-description]]:text-[#991b1b]"
        >
          <TriangleAlert aria-hidden />
          <AlertTitle className="font-black">Jawabanmu berbahaya</AlertTitle>
          <AlertDescription>{question.rationale}</AlertDescription>
        </Alert>
      ) : null}

      {locked && wasCorrect && !isLast ? (
        <p className="comic-halftone-green rounded-2xl px-4 py-3 font-extrabold text-[#181412] text-sm">
          Betul — itu yang menghentikan penipuan sebelum uang bergerak.
        </p>
      ) : null}

      {locked && !isLast ? (
        <Button
          type="button"
          className="comic-btn-blue min-h-11 w-fit rounded-xl px-6 font-black text-white"
          onClick={next}
        >
          Soal berikutnya
        </Button>
      ) : null}

      {locked && isLast && !finished ? (
        <p className="font-bold text-[#4a433e] text-xs">
          {wasCorrect
            ? "Soal terakhir selesai."
            : "Soal terakhir selesai — baca alasannya di atas."}
        </p>
      ) : null}
    </div>
  );
}
