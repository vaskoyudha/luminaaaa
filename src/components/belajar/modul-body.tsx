"use client";

import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  useAccountProgress,
  useStoredProgress,
} from "@/components/belajar/belajar-progress";
import { ComicRadarClockArt } from "@/components/belajar/comic-illustrations";
import { CompleteButton } from "@/components/belajar/complete-button";
import { CourseSimulationCta } from "@/components/belajar/course-simulation-cta";
import {
  AnatomySlide,
  ChecklistSlide,
  CONTOH_SHAPE,
  ContohSlide,
  KeyPointsSlide,
  LaporSlide,
  OrientationSlide,
  SlideCardShell,
} from "@/components/belajar/modul-slides";
import {
  ModulMobileStepper,
  type ModulSlideItem,
  ModulTocSidebar,
  type SlideId,
} from "@/components/belajar/modul-toc";
import {
  type CelebrationNextModule,
  ModuleCelebration,
} from "@/components/belajar/module-celebration";
import { Quiz } from "@/components/belajar/quiz";
import { Remediation } from "@/components/belajar/remediation";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { ContohJenis, ModuleContent } from "@/data/modul-schema";
import { submitQuiz } from "@/lib/learning/actions";
import { cn } from "@/lib/utils";

function buildSlides(modul: ModuleContent): ModulSlideItem[] {
  const jenis: ContohJenis = modul.contohJenis ?? "pesan";
  const contoh = CONTOH_SHAPE[jenis];
  const hasOrientation = Boolean(modul.ringkasan || modul.tujuan?.length);
  const hasKeyPoints = Boolean(modul.poinKunci?.length);

  return [
    ...(hasOrientation
      ? [
          {
            id: "tujuan" as const,
            label: "Tujuan pembelajaran",
            shortLabel: "Tujuan",
            Icon: Sparkles,
          },
        ]
      : []),
    {
      id: "anatomi",
      label: "Cara kerja penipuan",
      shortLabel: "Cara kerja",
      Icon: ShieldAlert,
    },
    {
      id: "contoh",
      label: contoh.label,
      shortLabel: contoh.shortLabel,
      Icon: contoh.Icon,
    },
    {
      id: "checklist",
      label: "Checklist tanda bahaya",
      shortLabel: "Checklist",
      Icon: AlertTriangle,
    },
    {
      id: "kuis",
      label: "Uji pemahaman",
      shortLabel: "Kuis",
      Icon: HelpCircle,
    },
    {
      id: "lapor",
      label: "Kalau sudah terjadi",
      shortLabel: "Penyelamatan",
      Icon: ShieldCheck,
    },
    ...(hasKeyPoints
      ? [
          {
            id: "poin-kunci" as const,
            label: "Poin kunci",
            shortLabel: "Poin kunci",
            Icon: Sparkles,
          },
        ]
      : []),
  ];
}

/**
 * Paginated visual story player for `/belajar/[modul]`:
 * - One story slide at a time with smooth directional `motion/react` transitions
 * - Free navigation via the redesigned `Isi modul` sidebar + Next/Back buttons + keyboard arrows
 * - Preserved quiz state across slide switches
 * - Full Duolingo-style gamified completion celebration for both signed-in users and guests
 */
export function ModulBody({
  modul,
  moduleName,
  nextModule,
}: {
  modul: ModuleContent;
  moduleName?: string;
  nextModule?: CelebrationNextModule | null;
}) {
  const slides = useMemo(() => buildSlides(modul), [modul]);
  const reduced = useReducedMotion();
  const stageTopRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [visitedIds, setVisitedIds] = useState<Set<SlideId>>(
    () => new Set(slides[0] ? [slides[0].id] : []),
  );
  const [checkedFlags, setCheckedFlags] = useState<Set<number>>(
    () => new Set(),
  );

  // Quiz & completion state lifted across slide navigation.
  const [passed, setPassed] = useState(false);
  const [quizResult, setQuizResult] = useState<{
    score: number;
    total: number;
  } | null>(null);
  const [quizSessionKey, setQuizSessionKey] = useState(0);
  const [showSavedQuizSummary, setShowSavedQuizSummary] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const attemptId = useRef<string | undefined>(undefined);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Gamified celebration overlay state (works for both signed-in users and guests).
  const [guestClaimed, setGuestClaimed] = useState(false);
  const [celebrationOpen, setCelebrationOpen] = useState(false);

  const { update, authenticated, modules } = useAccountProgress();
  const storedProgress = useStoredProgress();
  const serverCompleted =
    storedProgress?.completedModules.includes(modul.no) ?? false;
  const moduleCompleted = serverCompleted || guestClaimed;

  const activeSlide = slides[activeIndex] ?? slides[0];
  const prevSlide = activeIndex > 0 ? slides[activeIndex - 1] : null;
  const nextSlide =
    activeIndex < slides.length - 1 ? slides[activeIndex + 1] : null;
  const isLastSlide = activeIndex === slides.length - 1;
  const quizSlideIndex = slides.findIndex((s) => s.id === "kuis");

  const goToIndex = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, targetIndex));
      if (clamped === activeIndex) return;
      if (slides[activeIndex]?.id === "kuis" && passed) {
        setShowSavedQuizSummary(true);
      }
      setDirection(clamped > activeIndex ? 1 : -1);
      setActiveIndex(clamped);
      const targetSlide = slides[clamped];
      if (targetSlide) {
        setVisitedIds((prev) => {
          if (prev.has(targetSlide.id)) return prev;
          const next = new Set(prev);
          next.add(targetSlide.id);
          return next;
        });
      }
      if (typeof stageTopRef.current?.scrollIntoView === "function") {
        stageTopRef.current.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "nearest",
        });
      }
    },
    [activeIndex, slides, reduced, passed],
  );

  const goToSection = useCallback(
    (id: SlideId) => {
      const idx = slides.findIndex((s) => s.id === id);
      if (idx !== -1) goToIndex(idx);
    },
    [slides, goToIndex],
  );

  // Keyboard arrow navigation when not typing in an input or inside the celebration modal.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (celebrationOpen) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowRight" && activeIndex < slides.length - 1) {
        goToIndex(activeIndex + 1);
      } else if (event.key === "ArrowLeft" && activeIndex > 0) {
        goToIndex(activeIndex - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, slides.length, goToIndex, celebrationOpen]);

  function toggleFlag(index: number) {
    setCheckedFlags((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  function handleQuizDone(
    score: number,
    total: number,
    _missed: string[],
    latest: Record<string, string>,
  ) {
    setPassed(true);
    setQuizResult({ score, total });
    setAnswers(latest);
  }

  async function saveAttempt(latest: Record<string, string>) {
    attemptId.current = crypto.randomUUID();
    setAnswers(latest);
    if (!authenticated) return;
    try {
      const result = await submitQuiz({
        moduleNo: modul.no,
        answers: latest,
        complete: false,
        attemptId: attemptId.current,
      });
      if (result.ok) {
        update(result.progress);
        setSaveError(null);
      } else {
        setSaveError(result.error);
      }
    } catch {
      setSaveError("Progres kuis belum tersimpan. Coba lagi.");
    }
  }

  function handleGuestClaim() {
    setGuestClaimed(true);
    setCelebrationOpen(true);
  }

  const slideEnterOffset = reduced ? 0 : direction * 20;

  const showCompletionCard =
    isLastSlide || (activeSlide?.id === "kuis" && passed);

  return (
    <div
      ref={stageTopRef}
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]"
    >
      <div className="flex min-w-0 flex-col gap-5">
        {/* Compact mobile/tablet progress stepper */}
        <ModulMobileStepper
          slides={slides}
          activeIndex={activeIndex}
          visitedIds={visitedIds}
          quizPassed={passed}
          moduleCompleted={moduleCompleted}
          onSelect={goToIndex}
        />

        {/* Remediation banner when returning with missed patterns */}
        {activeIndex === 0 ? (
          <Remediation
            moduleNo={modul.no}
            onNavigateSection={(sec) => goToSection(sec)}
          />
        ) : null}

        {/* Active story slide stage */}
        <motion.div
          key={activeSlide?.id}
          initial={{ opacity: 0, x: slideEnterOffset }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0"
        >
          {activeSlide?.id === "tujuan" ? (
            <OrientationSlide
              modul={modul}
              onStart={() => goToIndex(activeIndex + 1)}
            />
          ) : null}

          {activeSlide?.id === "anatomi" ? (
            <AnatomySlide modul={modul} />
          ) : null}

          {activeSlide?.id === "contoh" ? <ContohSlide modul={modul} /> : null}

          {activeSlide?.id === "checklist" ? (
            <ChecklistSlide
              modul={modul}
              checkedFlags={checkedFlags}
              onToggleFlag={toggleFlag}
            />
          ) : null}

          {activeSlide?.id === "kuis" ? (
            <SlideCardShell
              variant={passed ? "championship" : "blueprint"}
              kicker={`Arena Kuis · ${modul.kuis.length} Tantangan`}
              title="Uji pemahamanmu"
              lede="Pilih apa yang kamu lakukan sekarang — bukan definisi. Lulus di 60% untuk menyelesaikan modul dan membuka lencana."
              Icon={HelpCircle}
              tone={passed ? "success" : "brand"}
              illustration={
                <ComicRadarClockArt
                  leftLabel="KUIS"
                  rightLabel="60%+"
                  className="h-[62px] w-[104px]"
                />
              }
              headerRight={
                passed && quizResult ? (
                  <span className="tabular inline-flex items-center gap-1.5 rounded-lg border-2 border-[#181412] bg-[#22c55e] px-2.5 py-0.5 font-black text-[#181412] text-xs">
                    <CheckCircle2
                      aria-hidden
                      className="size-3.5 stroke-[2.8]"
                    />
                    LULUS {quizResult.score}/{quizResult.total}
                  </span>
                ) : null
              }
            >
              {passed && quizResult && showSavedQuizSummary ? (
                <div className="flex flex-col gap-4">
                  <div className="comic-halftone-green rounded-2xl p-4 sm:p-5">
                    <p className="tabular font-black text-[#181412] text-xl">
                      {quizResult.score} benar dari {quizResult.total} soal
                    </p>
                    <p className="mt-1 font-bold text-[#181412]/90 text-sm leading-relaxed">
                      Lulus ambang 60%. Pola ini sudah kamu kenali. Tandai modul
                      selesai di bawah untuk menyimpan lencana dan membuka
                      selebrasi.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowSavedQuizSummary(false);
                        setQuizSessionKey((k) => k + 1);
                      }}
                      className="comic-btn-white min-h-10 rounded-xl font-black text-[#181412]"
                    >
                      <RotateCcw aria-hidden className="size-3.5" />
                      Ulangi kuis
                    </Button>
                  </div>
                </div>
              ) : (
                <Quiz
                  key={quizSessionKey}
                  questions={modul.kuis}
                  onDone={handleQuizDone}
                  onAttempt={(latest) => void saveAttempt(latest)}
                />
              )}

              {saveError ? (
                <Alert className="mt-4">
                  <AlertDescription>
                    {saveError}
                    <Button
                      variant="outline"
                      className="mt-2 min-h-11"
                      onClick={() => void saveAttempt(answers)}
                    >
                      Coba simpan lagi
                    </Button>
                  </AlertDescription>
                </Alert>
              ) : null}
            </SlideCardShell>
          ) : null}

          {activeSlide?.id === "lapor" ? <LaporSlide modul={modul} /> : null}

          {activeSlide?.id === "poin-kunci" ? (
            <KeyPointsSlide modul={modul} />
          ) : null}
        </motion.div>

        {/* Completion gate shown right after passing quiz or on the final slide */}
        {showCompletionCard ? (
          passed ? (
            <CompleteButton
              moduleNo={modul.no}
              answers={answers}
              attemptId={attemptId.current}
              guestClaimed={guestClaimed}
              onCelebrated={() => setCelebrationOpen(true)}
              onGuestClaim={handleGuestClaim}
            />
          ) : (
            <div className="comic-halftone-yellow flex flex-col gap-3 rounded-[22px] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="comic-num-tile inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#ef4423]"
                >
                  <HelpCircle className="size-5 stroke-[2.5]" />
                </span>
                <div className="min-w-0">
                  <p className="font-black text-[#181412] text-sm">
                    Satu langkah lagi untuk menuntaskan modul!
                  </p>
                  <p className="mt-0.5 font-semibold text-[#181412]/85 text-sm">
                    Selesaikan kuis dengan skor minimal 60% untuk menandai modul
                    ini selesai dan membuka lencana.
                  </p>
                </div>
              </div>
              {quizSlideIndex !== -1 ? (
                <Button
                  type="button"
                  onClick={() => goToIndex(quizSlideIndex)}
                  className="comic-btn-red min-h-11 shrink-0 rounded-xl px-5 font-black text-white"
                >
                  Buka Uji pemahaman
                  <ArrowRight aria-hidden className="size-4 stroke-[2.6]" />
                </Button>
              ) : null}
            </div>
          )
        ) : null}

        {/* Paginated Next / Back comic arcade footer bar */}
        <nav
          aria-label="Navigasi halaman modul"
          className="comic-card flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-[#fcf6e8] px-4 py-3 sm:px-5"
        >
          <Button
            type="button"
            variant="outline"
            disabled={!prevSlide}
            onClick={() => goToIndex(activeIndex - 1)}
            className="comic-btn-white min-h-11 rounded-xl px-4 font-black text-[#181412] disabled:opacity-45"
          >
            <ArrowLeft aria-hidden className="size-4 stroke-[2.6]" />
            <span>Sebelumnya</span>
          </Button>

          {/* Clickable comic square indicator dots */}
          <div className="hidden items-center gap-1.5 sm:flex">
            {slides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              const isVisited = visitedIds.has(slide.id);
              return (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Buka halaman ${idx + 1}: ${slide.label}`}
                  onClick={() => goToIndex(idx)}
                  className={cn(
                    "h-3 rounded-md border-[1.5px] border-[#181412] transition-all",
                    isActive
                      ? "w-8 bg-[#ffd426] shadow-[1.5px_1.5px_0_#181412]"
                      : isVisited
                        ? "w-3 bg-[#22c55e] hover:scale-110"
                        : "w-3 bg-white hover:bg-[#ffd426]/60",
                  )}
                />
              );
            })}
          </div>

          {nextSlide ? (
            <Button
              type="button"
              onClick={() => goToIndex(activeIndex + 1)}
              className="comic-btn-red min-h-11 rounded-xl px-5 font-black text-white"
            >
              <span className="max-w-[11rem] truncate sm:max-w-[14rem]">
                Lanjut: {nextSlide.shortLabel}
              </span>
              <ArrowRight
                aria-hidden
                className="size-4 shrink-0 stroke-[2.6]"
              />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={() =>
                passed ? setCelebrationOpen(true) : goToIndex(quizSlideIndex)
              }
              className="comic-btn-yellow min-h-11 rounded-xl px-5 font-black text-[#181412]"
            >
              <Sparkles aria-hidden className="size-4 stroke-[2.5]" />
              {passed ? "Lihat selebrasi" : "Ke Uji pemahaman"}
            </Button>
          )}
        </nav>

        {/* Always-discoverable paired Simulation CTA */}
        <CourseSimulationCta
          moduleNo={modul.no}
          scenarioId={modul.scenarioId}
        />
      </div>

      {/* Sticky desktop "Isi modul" stepper sidebar */}
      <ModulTocSidebar
        slides={slides}
        activeIndex={activeIndex}
        visitedIds={visitedIds}
        quizPassed={passed}
        quizScore={quizResult?.score ?? 0}
        quizTotal={quizResult?.total ?? modul.kuis.length}
        moduleNo={modul.no}
        moduleCompleted={moduleCompleted}
        onSelect={goToIndex}
      />

      {/* Duolingo-style gamified completion celebration overlay */}
      <ModuleCelebration
        open={celebrationOpen}
        onClose={() => setCelebrationOpen(false)}
        moduleNo={modul.no}
        moduleName={moduleName}
        quizScore={quizResult?.score ?? modul.kuis.length}
        quizTotal={quizResult?.total ?? modul.kuis.length}
        authenticated={authenticated}
        completedCount={storedProgress?.completedModules.length ?? 1}
        totalModules={modules.length || 12}
        scenarioId={modul.scenarioId}
        nextModule={nextModule}
      />
    </div>
  );
}
