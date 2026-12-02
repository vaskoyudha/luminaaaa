import {
  ArrowLeft,
  ArrowUpRight,
  Flag,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContentLoading } from "@/components/belajar/content-state";
import {
  ModerationControls,
  VerificationControls,
} from "@/components/community/community-controls";
import { CommunityUnavailable } from "@/components/community/community-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSession } from "@/lib/auth/server-session";
import { isCommunityModerator } from "@/lib/community/access";
import { communityAgent } from "@/lib/community/agents";
import { CATEGORIES } from "@/lib/community/schema";
import { listVerifiablePosts, moderationQueue } from "@/lib/community/store";

export const metadata: Metadata = {
  title: "Moderasi komunitas",
  robots: { index: false, follow: false },
};

export default function ModerationPage() {
  return (
    <Suspense fallback={<ContentLoading />}>
      <ModerationContent />
    </Suspense>
  );
}

async function ModerationContent() {
  const session = await getSession();
  if (!session || !isCommunityModerator(session.id)) notFound();
  let reports: Awaited<ReturnType<typeof moderationQueue>>,
    posts: Awaited<ReturnType<typeof listVerifiablePosts>>;
  try {
    [reports, posts] = await Promise.all([
      moderationQueue(),
      listVerifiablePosts(),
    ]);
  } catch {
    return <CommunityUnavailable />;
  }
  return (
    <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-5 pb-8">
      <div>
        <Button
          asChild
          variant="ghost"
          className="comic-btn-white min-h-11 w-fit rounded-xl px-4 font-black text-xs whitespace-nowrap hover:bg-transparent"
        >
          <Link href="/komunitas" data-pressable>
            <ArrowLeft aria-hidden className="size-4 stroke-[2.6]" />
            Kembali ke komunitas
          </Link>
        </Button>
      </div>

      <section className="relative pt-3.5">
        <div className="pointer-events-none relative z-10 -mb-4 flex justify-center">
          <span className="comic-sticker inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-5 py-1.5 font-black text-[#181412] text-[11px] uppercase tracking-[0.12em]">
            <span
              aria-hidden
              className="size-2 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
            Panel Pengelola Komunitas
            <span
              aria-hidden
              className="size-2 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
          </span>
        </div>

        <div className="comic-blueprint-panel relative overflow-hidden rounded-[24px] p-5 pt-8 text-white sm:p-6 sm:pt-8">
          <span aria-hidden className="comic-rivet absolute top-3 left-3" />
          <span aria-hidden className="comic-rivet absolute top-3 right-3" />
          <span aria-hidden className="comic-rivet absolute bottom-3 left-3" />
          <span aria-hidden className="comic-rivet absolute right-3 bottom-3" />

          <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border-2 border-[#181412] bg-[#1342ab]/90 p-4 shadow-[3px_3px_0_#181412] sm:p-5">
            <div className="min-w-0 flex-1">
              <p className="inline-flex items-center gap-1.5 font-black text-[#ffd426] text-[11px] uppercase tracking-[0.14em]">
                <ShieldAlert aria-hidden className="size-4 stroke-[2.5]" />
                Tinjauan & Verifikasi
              </p>
              <h1 className="mt-1 font-black text-2xl text-white tracking-tight sm:text-3xl">
                Moderasi komunitas
              </h1>
              <p className="mt-1.5 font-semibold text-sm text-white/90 leading-relaxed">
                Verifikasi berarti kiriman sudah ditinjau pengelola, bukan
                jaminan fakta. Identitas pelapor tidak ditampilkan.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <span className="comic-sticker tabular rounded-full bg-gradient-to-b from-[#ffeb5e] to-[#f0b100] px-3.5 py-1.5 font-black text-[#181412] text-xs">
                {posts.length} Kiriman
              </span>
              <span className="comic-sticker tabular rounded-full bg-gradient-to-b from-[#5be88e] to-[#16a34a] px-3.5 py-1.5 font-black text-[#181412] text-xs">
                {reports.length} Laporan
              </span>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="verify-title" className="relative pt-3.5">
        <div className="pointer-events-none relative z-20 -mb-3.5 flex justify-center px-3">
          <h2
            id="verify-title"
            className="comic-sticker pointer-events-auto inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-5 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-[0.12em]"
          >
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
            <ShieldCheck
              aria-hidden
              className="size-3.5 stroke-[2.6] text-[#15803d]"
            />
            Verifikasi kiriman
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
          </h2>
        </div>

        <div className="comic-card comic-halftone-cream flex flex-col gap-3.5 rounded-[24px] p-4 pt-7 sm:p-5 sm:pt-7">
          <p className="text-center font-semibold text-[#574c44] text-sm">
            Kiriman tanpa label tampil lebih dulu. Hanya kiriman yang sudah
            ditinjau yang mendapat lencana “Terverifikasi admin”.
          </p>
          {posts.length ? (
            posts.map((post) => {
              const agent = communityAgent(post.agentId);
              return (
                <Card
                  key={post.id}
                  className="comic-card-sm gap-0 overflow-hidden rounded-[20px] bg-white py-0 ring-0"
                >
                  <div
                    aria-hidden
                    className={
                      post.verified
                        ? "h-2 w-full border-[#181412] border-b-2 bg-[#22c55e]"
                        : "h-2 w-full border-[#181412] border-b-2 bg-[#ffd426]"
                    }
                  />
                  <CardHeader className="p-5 pb-3">
                    <CardTitle className="break-words font-black text-[#181412] text-lg [overflow-wrap:anywhere]">
                      {post.title}
                    </CardTitle>
                    <p className="mt-1 flex flex-wrap items-center gap-2 font-semibold text-[#574c44] text-xs">
                      <span className="font-extrabold text-[#181412]">
                        {post.author}
                      </span>
                      <span>· {CATEGORIES[post.category].label}</span>
                      {agent && (
                        <Badge
                          variant="outline"
                          className="rounded-md border-[1.5px] border-[#181412] bg-[#dbeafe] font-extrabold text-[#154cc2]"
                        >
                          Agen Lumina · {agent.field}
                        </Badge>
                      )}
                      <Badge
                        className={
                          post.verified
                            ? "rounded-md border-[1.5px] border-[#181412] bg-[#22c55e] font-black text-[#181412]"
                            : "rounded-md border-[1.5px] border-[#181412] bg-[#fff8dc] font-black text-[#181412]"
                        }
                      >
                        {post.verified
                          ? "Terverifikasi admin"
                          : "Belum ditinjau"}
                      </Badge>
                    </p>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4 px-5 pb-5">
                    <p className="line-clamp-4 whitespace-pre-wrap break-words font-medium text-[#2b2623] text-sm leading-relaxed [overflow-wrap:anywhere]">
                      {post.body}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-[#181412]/15 border-t-2 border-dashed pt-3">
                      <Link
                        href={`/komunitas/${post.id}`}
                        className="inline-flex items-center gap-1 font-black text-[#1f64eb] text-xs underline-offset-2 hover:underline"
                      >
                        Baca diskusi
                        <ArrowUpRight aria-hidden className="size-3.5" />
                      </Link>
                      <VerificationControls
                        id={post.id}
                        verified={post.verified}
                      />
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <p className="comic-card-sm rounded-2xl bg-white p-6 font-semibold text-[#574c44] text-sm">
              Belum ada kiriman untuk ditinjau.
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="reports-title" className="relative pt-3.5">
        <div className="pointer-events-none relative z-20 -mb-3.5 flex justify-center px-3">
          <h2
            id="reports-title"
            className="comic-sticker pointer-events-auto inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-5 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-[0.12em]"
          >
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
            <Flag
              aria-hidden
              className="size-3.5 stroke-[2.6] text-[#ef4423]"
            />
            Laporan komunitas
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
          </h2>
        </div>

        <div className="comic-card comic-halftone-cream flex flex-col gap-3.5 rounded-[24px] p-4 pt-7 sm:p-5 sm:pt-7">
          <p className="text-center font-semibold text-[#574c44] text-sm">
            Tinjau isi sebelum mengambil tindakan.
          </p>
          {reports.length ? (
            reports.map((r) => (
              <Card
                key={`${r.kind}-${r.id}`}
                className="comic-card-sm gap-0 overflow-hidden rounded-[20px] bg-white py-0 ring-0"
              >
                <div
                  aria-hidden
                  className="h-2 w-full border-[#181412] border-b-2 bg-[#ef4423]"
                />
                <CardHeader className="p-5 pb-3">
                  <CardTitle className="break-words font-black text-[#181412] text-lg [overflow-wrap:anywhere]">
                    {r.title}
                  </CardTitle>
                  <p className="tabular mt-1 font-bold text-[#b42318] text-xs">
                    {r.reports} laporan · {r.reason} ·{" "}
                    {r.kind === "post" ? "topik" : "balasan"}
                  </p>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 px-5 pb-5">
                  <p className="whitespace-pre-wrap break-words font-medium text-[#2b2623] text-sm leading-relaxed [overflow-wrap:anywhere]">
                    {r.body}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-[#181412]/15 border-t-2 border-dashed pt-3">
                    <Link
                      href={`/komunitas/${r.postId}`}
                      className="inline-flex items-center gap-1 font-black text-[#1f64eb] text-xs underline-offset-2 hover:underline"
                    >
                      Baca diskusi
                      <ArrowUpRight aria-hidden className="size-3.5" />
                    </Link>
                    <ModerationControls id={r.id} kind={r.kind} />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="comic-card-sm rounded-2xl bg-white p-6 font-semibold text-[#574c44] text-sm">
              Tidak ada laporan yang menunggu ditinjau.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
