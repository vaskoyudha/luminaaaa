import { ArrowLeft, PenLine } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ContentLoading } from "@/components/belajar/content-state";
import { PostEditor } from "@/components/community/community-editor";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSession } from "@/lib/auth/server-session";

export const metadata: Metadata = { title: "Mulai diskusi" };

export default function NewPostPage() {
  return (
    <Suspense fallback={<ContentLoading />}>
      <NewPostContent />
    </Suspense>
  );
}

async function NewPostContent() {
  const session = await getSession();
  return (
    <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-4 pb-8">
      <header data-community-header>
        <Button
          asChild
          variant="ghost"
          className="comic-btn-white min-h-11 w-fit rounded-xl px-4 font-black text-xs whitespace-nowrap hover:bg-transparent"
        >
          <Link href="/komunitas" data-pressable>
            <ArrowLeft aria-hidden className="size-4 stroke-[2.6]" />
            Semua diskusi
          </Link>
        </Button>
      </header>

      <div className="relative pt-3.5">
        <div className="pointer-events-none relative z-10 -mb-4 flex justify-center">
          <span className="comic-sticker inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-5 py-1.5 font-black text-[#181412] text-[11px] uppercase tracking-[0.12em]">
            <span
              aria-hidden
              className="size-2 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
            Tulis Topik Baru
            <span
              aria-hidden
              className="size-2 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
          </span>
        </div>

        <Card className="comic-card gap-0 overflow-hidden rounded-[24px] bg-white py-0 ring-0">
          <CardHeader className="comic-blueprint-panel comic-inset-header relative px-5 pt-8 pb-5 text-white sm:px-6">
            <span aria-hidden className="comic-rivet absolute top-3 left-3" />
            <span aria-hidden className="comic-rivet absolute top-3 right-3" />
            <CardTitle>
              <h1 className="inline-flex items-center gap-2.5 font-black text-2xl text-white tracking-tight">
                <span className="comic-num-tile inline-flex size-9 items-center justify-center rounded-xl bg-gradient-to-b from-[#ffeb5e] to-[#f0b100] text-[#181412]">
                  <PenLine aria-hidden className="size-4.5 stroke-[2.5]" />
                </span>
                Mulai diskusi
              </h1>
            </CardTitle>
            <CardDescription className="mt-1 font-semibold text-sm text-white/90">
              Bagikan hal yang bisa membantu orang lain mengenali polanya.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 sm:p-6">
            {session ? (
              <PostEditor />
            ) : (
              <div className="comic-halftone-cream flex flex-col gap-4 rounded-2xl border-2 border-[#181412] p-5 shadow-[3px_3px_0_#181412]">
                <p className="font-semibold text-[#181412] text-sm leading-relaxed">
                  Masuk menggunakan akun Lumina untuk menerbitkan topik. Semua
                  orang tetap bisa membaca diskusi.
                </p>
                <Button
                  asChild
                  className="comic-btn-red min-h-11 w-fit rounded-xl px-6 font-black text-xs whitespace-nowrap"
                >
                  <Link href="/masuk" data-pressable>
                    Masuk untuk berdiskusi
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
