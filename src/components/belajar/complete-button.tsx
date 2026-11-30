"use client";

import {
  Award,
  CheckCircle2,
  GraduationCap,
  LogIn,
  PartyPopper,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  BADGE_LABEL,
  useAccountProgress,
  useStoredProgress,
} from "@/components/belajar/belajar-progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { submitQuiz } from "@/lib/learning/actions";
import { BADGE_FOR_MODULE } from "@/lib/progress";
import { cn } from "@/lib/utils";

/** Server grades the submitted answers before awarding account completion. */
export function CompleteButton({
  moduleNo,
  answers,
  attemptId,
  guestClaimed = false,
  onCelebrated,
  onGuestClaim,
}: {
  moduleNo: number;
  answers: Record<string, string>;
  attemptId?: string;
  guestClaimed?: boolean;
  onCelebrated?: () => void;
  onGuestClaim?: () => void;
}) {
  const { update, authenticated } = useAccountProgress();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const progress = useStoredProgress();
  const badgeId = BADGE_FOR_MODULE[moduleNo];
  const badgeLabel = (badgeId && BADGE_LABEL[badgeId]) ?? badgeId;
  const done = progress?.completedModules.includes(moduleNo) ?? false;
  const earned = badgeId && progress?.badges.includes(badgeId);
  const completedOrClaimed = done || guestClaimed;

  async function finish() {
    setPending(true);
    setError(null);
    try {
      const result = await submitQuiz({
        moduleNo,
        answers,
        complete: true,
        ...(attemptId ? { attemptId } : {}),
      });
      if (result.ok) {
        update(result.progress);
        onCelebrated?.();
      } else {
        setError(result.error);
      }
    } catch {
      setError("Progres belum tersimpan. Coba lagi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section
      aria-label="Selesaikan modul"
      className={cn(
        "overflow-hidden rounded-[22px] p-4 sm:p-5",
        completedOrClaimed ? "comic-halftone-green" : "comic-halftone-yellow",
      )}
    >
      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <span
            aria-hidden
            className={cn(
              "comic-num-tile inline-flex size-11 shrink-0 items-center justify-center rounded-xl",
              completedOrClaimed
                ? "bg-white text-[#15803d]"
                : "bg-[#ef4423] text-white",
            )}
          >
            {completedOrClaimed ? (
              <Award className="size-6 stroke-[2.4]" />
            ) : (
              <GraduationCap className="size-6 stroke-[2.4]" />
            )}
          </span>
          <div className="min-w-0">
            <p className="font-black text-[#181412] text-base">
              {done
                ? "Modul selesai!"
                : guestClaimed
                  ? "Modul tuntas — lencana terbuka!"
                  : "Kuis lulus! Klaim lencanamu sekarang"}
            </p>
            <p className="mt-0.5 font-semibold text-[#181412]/85 text-sm leading-relaxed">
              {done
                ? "Progres dan lencanamu tersimpan di akunmu."
                : guestClaimed
                  ? "Masuk ke akun supaya lencana dan progresmu tersimpan permanen."
                  : authenticated
                    ? `Tandai modul selesai untuk menyimpan progres dan membuka lencana ${badgeLabel ?? ""}.`
                    : `Klaim lencana ${badgeLabel ?? ""} sekarang, lalu masuk kapan saja untuk menyimpan progresmu.`}
            </p>
          </div>
        </div>

        {done ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="comic-sticker inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 font-black text-[#15803d] text-xs">
              <CheckCircle2 aria-hidden className="size-4 stroke-[2.6]" />
              Modul selesai
            </span>
            {earned && badgeId ? (
              <span className="comic-sticker inline-flex items-center gap-1.5 rounded-xl bg-[#ffd426] px-3 py-1.5 font-black text-[#181412] text-xs">
                <GraduationCap aria-hidden className="size-4" />
                {badgeLabel}
              </span>
            ) : null}
            {onCelebrated ? (
              <Button
                type="button"
                size="sm"
                onClick={onCelebrated}
                className="comic-btn-dark min-h-9 rounded-xl font-black text-[#ffd426]"
              >
                <PartyPopper aria-hidden className="size-3.5" />
                Lihat selebrasi
              </Button>
            ) : null}
          </div>
        ) : !authenticated ? (
          <div className="flex flex-wrap items-center gap-2">
            {onGuestClaim ? (
              <Button
                type="button"
                onClick={onGuestClaim}
                className="comic-btn-red min-h-11 rounded-xl px-5 font-black text-white"
              >
                <Sparkles aria-hidden className="size-4" />
                {guestClaimed
                  ? "Lihat selebrasi"
                  : "Selesaikan & Klaim Lencana"}
              </Button>
            ) : null}
            <Button
              asChild
              variant="outline"
              className="comic-btn-white min-h-11 rounded-xl px-4 font-extrabold text-[#181412]"
            >
              <Link href="/masuk">
                <LogIn aria-hidden className="size-4" />
                Masuk untuk menyimpan progres
              </Link>
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            className="comic-btn-red min-h-11 w-fit rounded-xl px-6 font-black text-white"
            onClick={() => void finish()}
            disabled={pending}
          >
            <Sparkles aria-hidden className="size-4" />
            {pending ? "Menyimpan…" : "Tandai modul selesai"}
          </Button>
        )}
      </div>

      {error ? (
        <Alert variant="destructive" className="mt-3">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
    </section>
  );
}
