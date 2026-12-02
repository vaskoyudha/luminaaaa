import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Compass,
  ExternalLink,
  Flame,
  HelpCircle,
  MessageCircle,
  PenLine,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { Mascot } from "@/components/brand/mascot";
import { CommunityBottomNav } from "@/components/community/community-bottom-nav";
import {
  ContentControls,
  HelpfulButton,
  SaveButton,
} from "@/components/community/community-controls";
import {
  ReplyEditor,
  TimelineComposer,
} from "@/components/community/community-editor";
import { ExplorePanel } from "@/components/community/community-explore";
import { PostImages } from "@/components/community/community-gallery";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type CommunityAgentProfile,
  communityAgent,
} from "@/lib/community/agents";
import {
  CATEGORIES,
  type Category,
  type CommunityPost,
  type CommunityQuery,
  type CommunityReply,
  communityDate,
  PAGE_SIZE,
  REPLY_PAGE_SIZE,
} from "@/lib/community/schema";
import { cn } from "@/lib/utils";

const CATEGORY_ACCENT: Record<
  Category,
  {
    strip: string;
    text: string;
    avatar: string;
    icon: typeof Flame;
  }
> = {
  "modus-baru": {
    strip: "bg-[#ef4423]",
    text: "text-[#c8280b]",
    avatar: "bg-[#ffe4de] text-[#b42318]",
    icon: Flame,
  },
  pertanyaan: {
    strip: "bg-[#1f64eb]",
    text: "text-[#154cc2]",
    avatar: "bg-[#dbeafe] text-[#154cc2]",
    icon: HelpCircle,
  },
  pengalaman: {
    strip: "bg-[#22c55e]",
    text: "text-[#15803d]",
    avatar: "bg-[#dcfce7] text-[#15803d]",
    icon: ShieldCheck,
  },
};

export function CommunityRules({ moderator = false }: { moderator?: boolean }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="relative pt-3.5">
        <div className="pointer-events-none relative z-10 -mb-3.5 flex justify-center px-3">
          <span className="comic-sticker inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-4 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-[0.12em]">
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
            Ruang Saling Menjaga
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
          </span>
        </div>
        <Card
          data-community-panel
          className="comic-card gap-0 overflow-hidden rounded-[22px] bg-white py-0 ring-0"
        >
          <CardHeader className="comic-halftone-yellow comic-inset-header px-4 pt-6 pb-3 text-[#181412]">
            <CardTitle className="sr-only">Ruang saling menjaga</CardTitle>
            <CardDescription className="font-bold text-[#181412]/85 text-xs">
              Satu cerita bisa membuat orang lain lebih waspada.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4">
            <ul className="space-y-2.5 font-semibold text-[#4a433e] text-sm">
              <li>
                Bahas polanya. Samarkan nama, nomor, rekening, dan data korban.
              </li>
              <li>
                Bedakan pengalaman pribadi dengan informasi yang punya sumber.
              </li>
              <li>
                Jangan menyalahkan korban, menawarkan jasa pemulihan dana, atau
                meminta kode rahasia.
              </li>
              <li>
                Kiriman berlabel “Terverifikasi admin” sudah ditinjau pengelola;
                label itu bukan jaminan fakta. Banyak reaksi bukan bukti
                kebenaran.
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
      <div className="relative pt-3.5">
        <div className="pointer-events-none relative z-10 -mb-3.5 flex justify-center px-3">
          <span className="comic-sticker inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-4 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-[0.12em]">
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
            Periksa Sebelum Menyebarkan
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
          </span>
        </div>
        <Card
          data-community-panel
          className="comic-card gap-0 overflow-hidden rounded-[22px] bg-white py-0 ring-0"
        >
          <CardHeader className="comic-blueprint-panel comic-inset-header relative px-4 pt-6 pb-3 text-white">
            <span
              aria-hidden
              className="comic-rivet absolute top-2.5 right-2.5"
            />
            <CardTitle className="sr-only">
              Periksa sebelum menyebarkan
            </CardTitle>
            <CardDescription className="font-semibold text-white/90 text-xs">
              Gunakan Companion untuk memahami tanda bahaya pada pesanmu.
            </CardDescription>
          </CardHeader>
          <CardContent className="comic-halftone-cream p-4">
            <Button
              asChild
              variant="ghost"
              className="comic-btn-yellow min-h-11 w-full rounded-xl font-black text-xs hover:bg-transparent"
            >
              <Link href="/companion" data-pressable>
                Buka Companion
                <ArrowUpRight aria-hidden className="size-4 stroke-[2.5]" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
      {moderator && (
        <Button
          asChild
          variant="ghost"
          className="comic-btn-yellow min-h-11 rounded-xl font-black text-xs hover:bg-transparent"
        >
          <Link href="/komunitas/moderasi" data-pressable>
            Tinjau laporan komunitas
          </Link>
        </Button>
      )}
    </div>
  );
}

export function CommunityUnavailable() {
  return (
    <div className="mx-auto w-full max-w-3xl py-4">
      <div className="comic-card overflow-hidden rounded-[22px] bg-white">
        <div className="comic-halftone-orange comic-inset-header flex items-center gap-2 px-5 py-2.5 text-white">
          <AlertTriangle aria-hidden className="size-4 text-[#ffd426]" />
          <span className="font-black text-[#ffd426] text-[11px] uppercase tracking-[0.14em]">
            Gangguan Layanan
          </span>
        </div>
        <Alert className="rounded-none border-0 bg-[#fffdf7] p-6">
          <AlertTitle className="font-black text-[#181412] text-lg">
            Komunitas belum bisa dimuat
          </AlertTitle>
          <AlertDescription className="mt-1 font-semibold text-[#574c44]">
            Koneksi layanan sedang bermasalah. Muat ulang halaman untuk mencoba
            lagi. Diskusi yang sudah tersimpan tetap berada di akun penulisnya.
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}

function queryHref(query: CommunityQuery, change: Partial<CommunityQuery>) {
  const next = { ...query, ...change };
  const p = new URLSearchParams();
  if (next.q) p.set("q", next.q);
  if (next.category) p.set("category", next.category);
  if (next.sort !== "terbaru") p.set("sort", next.sort);
  if (next.page > 1) p.set("page", String(next.page));
  if (next.mine) p.set("mine", "1");
  if (next.saved) p.set("saved", "1");
  return `/komunitas${p.size ? `?${p}` : ""}`;
}

/** The timeline composer derives the title from the first line of the text it
 * publishes, so the feed must not print that line twice. Only exact matches are
 * removed — the check never trims text the author wrote. */
function postBody(post: CommunityPost) {
  const [first, ...rest] = post.body.split("\n");
  if (first.trim() === post.title.trim()) return rest.join("\n").trim();
  const truncated = post.title.length === 140 && !post.body.includes("\n");
  return truncated && post.body.startsWith(post.title)
    ? post.body.slice(post.title.length).trimStart()
    : post.body;
}

function AuthorAvatar({
  name,
  portrait,
  toneClass = "bg-[#ffd426] text-[#181412]",
}: {
  name: string;
  portrait?: string | null;
  toneClass?: string;
}) {
  return (
    <Avatar className="comic-num-tile size-11 shrink-0 rounded-xl">
      {portrait ? <AvatarImage src={portrait} alt="" /> : null}
      <AvatarFallback
        className={cn("rounded-xl font-black text-sm", toneClass)}
      >
        {name.trim().charAt(0).toUpperCase() || "A"}
      </AvatarFallback>
    </Avatar>
  );
}

function Identity({
  name,
  date,
  updated,
  agent,
  verified,
}: {
  name: string;
  date: string;
  updated?: string;
  agent?: CommunityAgentProfile | null;
  verified?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
      <p className="max-w-full truncate font-black text-[#181412] text-sm">
        {name}
      </p>
      {agent && (
        <Badge
          variant="outline"
          className="rounded-md border-[1.5px] border-[#181412] bg-[#dbeafe] px-2 py-0.5 font-extrabold text-[#154cc2] text-[10.5px]"
        >
          Agen Lumina · {agent.field}
        </Badge>
      )}
      {verified && (
        <Badge className="rounded-md border-[1.5px] border-[#181412] bg-[#22c55e] px-2 py-0.5 font-black text-[#181412] text-[10.5px]">
          <ShieldCheck aria-hidden className="size-3.5 stroke-[2.5]" />
          Terverifikasi admin
        </Badge>
      )}
      <p className="font-semibold text-[#6b5e55] text-xs">
        <time dateTime={date}>{communityDate(date)}</time>
        {updated && updated !== date ? " · disunting" : ""}
      </p>
    </div>
  );
}

/** Provenance line: who wrote this and whether an admin reviewed it. */
function Provenance({
  post,
  className = "mt-2.5",
}: {
  post: CommunityPost;
  className?: string;
}) {
  const agent = communityAgent(post.agentId);
  return (
    <p className={cn("font-semibold text-[#6b5e55] text-xs", className)}>
      {post.verified
        ? "Ditinjau admin · terverifikasi"
        : agent
          ? "Agen Lumina · belum ditinjau admin"
          : "Dibagikan anggota · belum terverifikasi"}
    </p>
  );
}

export function CommunityFeed({
  posts,
  total,
  query,
  canWrite,
  viewerName,
}: {
  posts: CommunityPost[];
  total: number;
  query: CommunityQuery;
  canWrite: boolean;
  viewerName?: string;
}) {
  const filtered =
    !!query.q ||
    !!query.category ||
    query.mine ||
    query.saved ||
    query.sort === "belum-dibalas";

  return (
    <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-5">
      {/* Playful Blueprint Hero with Floating Riveted Plaque & Yellow Halftone Mascot Box */}
      <section className="relative pt-3.5" aria-label="Pengantar komunitas">
        <div className="pointer-events-none relative z-10 -mb-4 flex justify-center">
          <span className="comic-sticker inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-5 py-1.5 font-black text-[#181412] text-[11px] uppercase tracking-[0.12em]">
            <span
              aria-hidden
              className="size-2 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
            Forum Komunitas Lumina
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

          <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.75fr)]">
            {/* Left: Recessed Cobalt Welcome Box */}
            <div className="flex flex-col justify-between rounded-2xl border-2 border-[#181412] bg-[#1342ab]/90 p-4 shadow-[3px_3px_0_#181412] sm:p-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="comic-sticker inline-flex -rotate-1 items-center gap-1.5 rounded-lg bg-gradient-to-b from-[#5be88e] to-[#16a34a] px-2.5 py-0.5 font-black text-[#181412] text-[10px] uppercase tracking-wider">
                    <Sparkles aria-hidden className="size-3" />
                    Saling Jaga Bareng
                  </span>
                  <span className="tabular font-black text-[#ffd426] text-[11px] uppercase">
                    {total} Topik Aktif
                  </span>
                </div>

                <h1 className="mt-3 font-black text-[24px] text-white leading-[1.12] tracking-tight text-balance sm:text-[28px]">
                  Kenali modus baru, bareng komunitas!
                </h1>
                <p className="mt-1.5 font-semibold text-sm text-white/90 leading-relaxed">
                  Bagikan pola mencurigakan, tanya sebelum klik tautan asing,
                  dan bantu anggota lain tetap waspada.
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {canWrite ? (
                  <Button
                    asChild
                    variant="ghost"
                    className="comic-btn-yellow min-h-11 rounded-xl px-5 font-black text-xs whitespace-nowrap hover:bg-transparent"
                  >
                    <Link href="/komunitas/baru" data-pressable>
                      <PenLine aria-hidden className="size-4 stroke-[2.5]" />
                      Mulai diskusi
                      <ArrowRight aria-hidden className="size-4 stroke-[2.6]" />
                    </Link>
                  </Button>
                ) : (
                  <Button
                    asChild
                    variant="ghost"
                    className="comic-btn-yellow min-h-11 rounded-xl px-5 font-black text-xs whitespace-nowrap hover:bg-transparent"
                  >
                    <Link href="/masuk" data-pressable>
                      Masuk untuk berdiskusi
                      <ArrowRight aria-hidden className="size-4 stroke-[2.6]" />
                    </Link>
                  </Button>
                )}
                <Button
                  asChild
                  variant="ghost"
                  className="comic-btn-white min-h-11 rounded-xl px-4 font-black text-xs whitespace-nowrap hover:bg-transparent"
                >
                  <Link href="/companion" data-pressable>
                    <Compass
                      aria-hidden
                      className="size-4 stroke-[2.4] text-[#ef4423]"
                    />
                    Cek di Companion
                  </Link>
                </Button>
              </div>
            </div>

            {/* Right: Yellow Halftone Mascot Spotlight Box */}
            <div className="comic-halftone-yellow hidden flex-col items-center justify-between rounded-2xl p-3.5 text-center text-[#181412] lg:flex">
              <div className="flex w-full items-center justify-between gap-1.5">
                <span className="rounded-md border-[1.5px] border-[#181412] bg-[#181412] px-2 py-0.5 font-black text-[#ffd426] text-[9.5px] uppercase tracking-wider">
                  POS JAGA
                </span>
                <span className="rounded-md border-[1.5px] border-[#181412] bg-[#22c55e] px-2 py-0.5 font-black text-[#181412] text-[9.5px] uppercase">
                  PUBLIK
                </span>
              </div>

              <div className="my-1.5 flex items-center justify-center">
                <Mascot effect className="size-24" />
              </div>

              <div className="grid w-full grid-cols-2 gap-1.5">
                <div className="comic-card-sm rounded-xl bg-white px-2 py-1.5">
                  <span className="tabular block font-black text-[#1f64eb] text-xs">
                    {total}
                  </span>
                  <span className="block font-bold text-[#574c44] text-[9.5px]">
                    Topik
                  </span>
                </div>
                <div className="comic-card-sm rounded-xl bg-white px-2 py-1.5">
                  <span className="block font-black text-[#15803d] text-xs">
                    3 Kategori
                  </span>
                  <span className="block font-bold text-[#574c44] text-[9.5px]">
                    Terbuka
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Control Deck: Centered Top-Edge Pill + Sort Tabs + Quick Composer + Explore Drawer */}
      <div className="relative pt-3.5">
        <div className="pointer-events-none relative z-20 -mb-3.5 flex justify-center px-3">
          <span className="comic-sticker inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-5 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-[0.12em]">
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
            Papan Diskusi & Filter
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
          </span>
        </div>

        <div className="comic-card flex min-w-0 flex-col overflow-clip rounded-[22px] bg-white">
          <div
            aria-hidden
            className="comic-blueprint-panel comic-inset-header relative h-6 w-full"
          >
            <span className="comic-rivet absolute top-2 left-3" />
            <span className="comic-rivet absolute top-2 right-3" />
          </div>
          <nav
            aria-label="Urutan diskusi"
            data-community-header
            className="sticky top-0 z-10 grid grid-cols-3 divide-x-2 divide-[#181412] border-[#181412] border-b-[2.5px] bg-[#fffaf0]"
          >
            {[
              ["terbaru", "Terbaru"],
              ["ramai", "Ramai"],
              ["belum-dibalas", "Belum dibalas"],
            ].map(([sort, label]) => {
              const active = query.sort === sort;
              return (
                <Link
                  key={sort}
                  href={queryHref(query, {
                    sort: sort as CommunityQuery["sort"],
                    page: 1,
                  })}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-12 items-center justify-center px-2 text-center text-xs whitespace-nowrap transition-colors sm:text-sm",
                    active
                      ? "bg-gradient-to-b from-[#ffeb5e] to-[#f0b100] font-black text-[#181412]"
                      : "font-bold text-[#4a433e] hover:bg-[#fff3c4] hover:text-[#181412]",
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          <TimelineComposer canWrite={canWrite} viewerName={viewerName} />

          <ExplorePanel defaultOpen={!!query.q || !!query.category}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 bg-white px-4 py-3 font-black text-[#181412] text-xs uppercase tracking-wider transition-colors hover:bg-[#fff8dc] sm:px-5 [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2">
                <Search
                  aria-hidden
                  className="size-4 stroke-[2.5] text-[#1f64eb]"
                />
                Cari dan filter diskusi
              </span>
              <span className="rounded-full border-[1.5px] border-[#181412] bg-[#fff8dc] px-2.5 py-0.5 font-extrabold text-[#181412] text-[10px]">
                Filter
              </span>
            </summary>
            <div className="space-y-3.5 border-[#181412] border-t-2 bg-[#fffdf7] px-4 py-4 sm:px-5">
              <form
                method="get"
                action="/komunitas"
                className="flex min-w-0 items-center gap-2.5"
              >
                <Label htmlFor="community-search" className="sr-only">
                  Cari diskusi
                </Label>
                <Input
                  id="community-search"
                  name="q"
                  defaultValue={query.q}
                  placeholder="Cari di komunitas"
                  maxLength={120}
                  className="h-11 min-w-0 rounded-xl border-2 border-[#181412] bg-white font-semibold text-[#181412] shadow-[2.5px_2.5px_0_#181412] placeholder:font-medium placeholder:text-[#7a6f68] focus-visible:ring-2 focus-visible:ring-[#ffd426]"
                />
                {query.category && (
                  <input type="hidden" name="category" value={query.category} />
                )}
                <input type="hidden" name="sort" value={query.sort} />
                <Button
                  type="submit"
                  variant="ghost"
                  className="comic-btn-blue min-h-11 shrink-0 rounded-xl px-4 font-black text-xs whitespace-nowrap hover:bg-transparent"
                >
                  <Search aria-hidden className="size-4 stroke-[2.5]" />
                  Cari
                </Button>
              </form>
              <nav
                aria-label="Kategori diskusi"
                className="flex flex-wrap gap-2"
              >
                {[
                  [undefined, "Semua diskusi"],
                  ...Object.entries(CATEGORIES).map(([key, c]) => [
                    key,
                    c.label,
                  ]),
                ].map(([key, label]) => {
                  const active = query.category === key;
                  return (
                    <Button
                      key={key ?? "all"}
                      asChild
                      variant="ghost"
                      className={cn(
                        "min-h-10 rounded-xl px-3.5 font-black text-xs whitespace-nowrap hover:bg-transparent",
                        active ? "comic-btn-dark" : "comic-btn-white",
                      )}
                    >
                      <Link
                        href={queryHref(query, {
                          category: key as CommunityQuery["category"],
                          page: 1,
                        })}
                        aria-current={active ? "page" : undefined}
                      >
                        {label}
                      </Link>
                    </Button>
                  );
                })}
              </nav>
            </div>
          </ExplorePanel>
        </div>
      </div>

      {/* Two-Tone Split-Pill Section Divider (matches MODUL | BELAJARMU reference) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
        <div className="comic-split-pill">
          <span className="bg-gradient-to-b from-[#ffeb5e] to-[#f0b100] px-3.5 py-1.5 font-black text-[#181412] text-xs uppercase tracking-wider">
            LINIMASA
          </span>
          <span className="border-[#181412] border-l-2 bg-gradient-to-b from-[#3b82f6] to-[#154cc2] px-3.5 py-1.5 font-black text-white text-xs uppercase tracking-wider">
            KOMUNITAS
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <h2 className="comic-sticker tabular inline-flex items-center rounded-full bg-gradient-to-b from-[#5be88e] to-[#16a34a] px-4 py-1.5 font-black text-[#181412] text-xs tracking-wide [overflow-wrap:anywhere]">
            {query.q
              ? `Hasil untuk “${query.q}” · `
              : query.saved
                ? "Disimpan · "
                : query.mine
                  ? "Riwayat diskusi · "
                  : ""}
            {total} diskusi
          </h2>
          {filtered && (
            <Link
              href="/komunitas"
              className="comic-btn-white inline-flex min-h-8 items-center rounded-full px-3 font-black text-[#181412] text-[11px]"
            >
              Reset
            </Link>
          )}
        </div>
      </div>

      {/* Individual Comic Post Cards */}
      {query.saved && !canWrite ? (
        <div className="comic-card comic-halftone-cream overflow-hidden rounded-[22px]">
          <Empty className="items-start border-0 px-6 py-10 text-left sm:px-8">
            <EmptyHeader className="items-start text-left">
              <EmptyTitle className="font-black text-[#181412] text-2xl leading-tight">
                Masuk untuk melihat simpananmu
              </EmptyTitle>
              <EmptyDescription className="font-semibold text-[#4a433e]">
                Diskusi tersimpan terikat ke akun Lumina, bukan ke perangkat
                ini.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent className="items-start">
              <Button
                asChild
                className="comic-btn-red min-h-11 rounded-2xl px-6 font-black text-xs whitespace-nowrap"
              >
                <Link href="/masuk" data-pressable>
                  Masuk
                </Link>
              </Button>
            </EmptyContent>
          </Empty>
        </div>
      ) : posts.length ? (
        <section aria-label="Linimasa diskusi" className="flex flex-col gap-4">
          {posts.map((post, index) => {
            const theme = CATEGORY_ACCENT[post.category];
            const CategoryIcon = theme.icon;
            const agent = communityAgent(post.agentId);
            return (
              <article
                key={post.id}
                aria-labelledby={`post-${post.id}`}
                className="comic-card comic-card-interactive relative min-w-0 overflow-hidden rounded-[22px] bg-white"
              >
                <div
                  aria-hidden
                  className={cn(
                    "h-2 w-full border-[#181412] border-b-2",
                    theme.strip,
                  )}
                />
                <div className="grid min-w-0 grid-cols-[2.75rem_minmax(0,1fr)] gap-3 p-4 sm:p-5">
                  <AuthorAvatar
                    name={post.author}
                    portrait={agent?.portrait}
                    toneClass={theme.avatar}
                  />
                  <div className="min-w-0">
                    <div className="-mt-1.5 -mr-1.5 flex items-start justify-between gap-2">
                      <div className="min-w-0 pt-1.5">
                        <Identity
                          name={post.author}
                          date={post.createdAt}
                          updated={post.updatedAt}
                          agent={agent}
                          verified={post.verified}
                        />
                      </div>
                      <div className="relative z-10 shrink-0">
                        <ContentControls
                          post={post}
                          canWrite={canWrite}
                          compact
                        />
                      </div>
                    </div>

                    <p
                      className={cn(
                        "mt-1.5 inline-flex items-center gap-1 font-black text-[11px] uppercase tracking-wider",
                        theme.text,
                      )}
                    >
                      <CategoryIcon
                        aria-hidden
                        className="size-3.5 stroke-[2.5]"
                      />
                      {CATEGORIES[post.category].label}
                    </p>

                    <h3
                      id={`post-${post.id}`}
                      className="mt-1 font-black text-[#181412] text-[18px] leading-snug tracking-tight [overflow-wrap:anywhere]"
                    >
                      <Link
                        href={`/komunitas/${post.id}`}
                        className="underline-offset-2 after:absolute after:inset-0 after:content-[''] hover:text-[#1f64eb] hover:underline"
                      >
                        {post.title}
                      </Link>
                    </h3>

                    {postBody(post) && (
                      <p className="mt-1.5 line-clamp-6 whitespace-pre-line font-medium text-[#2b2623] text-[15px] leading-relaxed [overflow-wrap:anywhere]">
                        {postBody(post)}
                      </p>
                    )}

                    <PostImages
                      images={post.imageUrls}
                      priority={index === 0}
                    />

                    <Provenance post={post} />

                    <div className="relative z-10 mt-3 flex flex-wrap items-center gap-2 border-[#181412]/15 border-t-2 border-dashed pt-3">
                      <Button
                        asChild
                        variant="ghost"
                        className="tabular min-h-10 rounded-xl border-2 border-[#181412]/15 bg-[#fffdf7] px-3 font-extrabold text-[#4a433e] text-xs whitespace-nowrap hover:border-[#181412] hover:bg-[#dbeafe] hover:text-[#154cc2]"
                      >
                        <Link href={`/komunitas/${post.id}#balasan`}>
                          <MessageCircle
                            aria-hidden
                            className="size-4 stroke-[2.3]"
                          />
                          {post.replies} balasan
                        </Link>
                      </Button>
                      <HelpfulButton post={post} canWrite={canWrite} compact />
                      <SaveButton post={post} canWrite={canWrite} compact />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="comic-card comic-halftone-cream overflow-hidden rounded-[22px]">
          <Empty className="items-start rounded-none border-0 px-6 py-10 text-left sm:px-8">
            <EmptyHeader className="items-start text-left">
              <EmptyTitle className="font-black text-[#181412] text-2xl leading-tight">
                {filtered
                  ? "Belum ada diskusi yang cocok"
                  : "Percakapan pertama bisa dimulai darimu"}
              </EmptyTitle>
              <EmptyDescription className="font-semibold text-[#4a433e]">
                {filtered
                  ? "Coba kata kunci lain atau tampilkan semua diskusi."
                  : "Punya cerita atau pola mencurigakan? Bagikan konteksnya agar anggota lain bisa ikut memahami."}
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent className="items-start">
              <Button
                asChild
                className="comic-btn-red min-h-11 rounded-2xl px-6 font-black text-xs whitespace-nowrap"
              >
                <Link
                  href={
                    filtered
                      ? "/komunitas"
                      : canWrite
                        ? "/komunitas/baru"
                        : "/masuk"
                  }
                  data-pressable
                >
                  {filtered
                    ? "Lihat semua diskusi"
                    : canWrite
                      ? "Mulai diskusi"
                      : "Masuk untuk berdiskusi"}
                </Link>
              </Button>
            </EmptyContent>
          </Empty>
        </div>
      )}

      <Pagination
        page={query.page}
        total={total}
        size={PAGE_SIZE}
        href={(page) => queryHref(query, { page })}
      />

      <CommunityBottomNav
        active={
          query.saved
            ? "disimpan"
            : query.mine
              ? "riwayat"
              : query.q || query.category
                ? "cari"
                : query.sort === "ramai"
                  ? "kabar"
                  : "beranda"
        }
      />
    </div>
  );
}

export function Pagination({
  page,
  total,
  size,
  href,
}: {
  page: number;
  total: number;
  size: number;
  href: (page: number) => string;
}) {
  const pages = Math.max(1, Math.ceil(total / size));
  if (pages <= 1 && page === 1) return null;
  return (
    <nav
      aria-label="Halaman diskusi"
      className="flex flex-wrap items-center justify-between gap-3 py-2"
    >
      {page > 1 ? (
        <Button
          asChild
          variant="ghost"
          className="comic-btn-white min-h-11 rounded-xl px-4 font-black text-xs whitespace-nowrap hover:bg-transparent"
        >
          <Link href={href(page - 1)} data-pressable>
            <ArrowLeft aria-hidden className="size-4 stroke-[2.5]" />
            Sebelumnya
          </Link>
        </Button>
      ) : (
        <span />
      )}
      <span className="comic-sticker tabular rounded-full bg-gradient-to-b from-[#ffeb5e] to-[#f0b100] px-4 py-1.5 font-black text-[#181412] text-xs">
        Halaman {page} dari {pages}
      </span>
      {page < pages ? (
        <Button
          asChild
          variant="ghost"
          className="comic-btn-white min-h-11 rounded-xl px-4 font-black text-xs whitespace-nowrap hover:bg-transparent"
        >
          <Link href={href(page + 1)} data-pressable>
            Berikutnya
            <ArrowRight aria-hidden className="size-4 stroke-[2.5]" />
          </Link>
        </Button>
      ) : (
        <span />
      )}
    </nav>
  );
}

export function CommunityThread({
  post,
  replies,
  canWrite,
  page,
  viewerName,
}: {
  post: CommunityPost;
  replies: CommunityReply[];
  canWrite: boolean;
  page: number;
  viewerName?: string;
}) {
  const theme = CATEGORY_ACCENT[post.category];
  const CategoryIcon = theme.icon;
  const agent = communityAgent(post.agentId);

  return (
    <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-5 pb-6">
      {/* Main Thread Card — Centered Top-Edge Heading Pill + Blueprint Header */}
      <div className="relative pt-3.5">
        <div className="pointer-events-none relative z-20 -mb-3.5 flex justify-center px-3">
          <span className="comic-sticker pointer-events-auto inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-5 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-[0.12em]">
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
            Diskusi Komunitas
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
          </span>
        </div>

        <div className="comic-card flex min-w-0 flex-col overflow-clip rounded-[24px] bg-white">
          <div
            data-community-header
            className="comic-blueprint-panel comic-inset-header sticky top-0 z-10 flex items-center gap-3 px-4 pt-6 pb-3.5 text-white sm:px-5"
          >
            <span
              aria-hidden
              className="comic-rivet absolute top-2.5 left-3 hidden sm:block"
            />
            <span
              aria-hidden
              className="comic-rivet absolute top-2.5 right-3 hidden sm:block"
            />
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="comic-btn-white size-10 shrink-0 rounded-xl text-[#181412] hover:bg-transparent"
            >
              <Link href="/komunitas" aria-label="Kembali ke semua diskusi">
                <ArrowLeft aria-hidden className="size-4 stroke-[2.6]" />
              </Link>
            </Button>
            <div className="min-w-0">
              <h1 className="truncate font-black text-lg text-white leading-tight">
                Diskusi
              </h1>
              <p className="truncate font-bold text-[#ffd426] text-xs">
                Komunitas anti-penipuan Lumina
              </p>
            </div>
          </div>

          <article
            aria-labelledby="thread-title"
            className="min-w-0 p-5 sm:p-6"
          >
            <div className="flex items-start gap-3">
              <AuthorAvatar
                name={post.author}
                portrait={agent?.portrait}
                toneClass={theme.avatar}
              />
              <div className="min-w-0 flex-1">
                <Identity
                  name={post.author}
                  date={post.createdAt}
                  updated={post.updatedAt}
                  agent={agent}
                  verified={post.verified}
                />
                <p
                  className={cn(
                    "mt-1.5 inline-flex items-center gap-1 font-black text-[11px] uppercase tracking-wider",
                    theme.text,
                  )}
                >
                  <CategoryIcon aria-hidden className="size-3.5 stroke-[2.5]" />
                  {CATEGORIES[post.category].label}
                </p>
              </div>
              <div className="shrink-0">
                <ContentControls post={post} canWrite={canWrite} compact />
              </div>
            </div>

            <h2
              id="thread-title"
              className="mt-4 break-words font-black text-[#181412] text-2xl leading-snug tracking-tight text-balance [overflow-wrap:anywhere]"
            >
              {post.title}
            </h2>

            {post.imageUrls.length ? (
              <PostImages
                images={post.imageUrls}
                priority
                testId="thread-image"
                className="mt-4"
              />
            ) : null}

            {postBody(post) && (
              <p className="mt-4 whitespace-pre-wrap break-words font-medium text-[#2b2623] text-base leading-relaxed [overflow-wrap:anywhere]">
                {postBody(post)}
              </p>
            )}

            {post.sourceUrl && (
              <div className="comic-card-sm mt-5 min-w-0 rounded-2xl bg-[#fff8dc] p-4">
                <p className="inline-flex items-center gap-1.5 font-black text-[#181412] text-xs uppercase tracking-wider">
                  <ExternalLink aria-hidden className="size-3.5 stroke-[2.4]" />
                  Sumber yang dibagikan penulis
                </p>
                <a
                  href={post.sourceUrl}
                  target="_blank"
                  rel="nofollow noopener noreferrer ugc"
                  className="mt-1.5 block break-all font-bold text-[#1f64eb] text-sm underline underline-offset-4 hover:text-[#154cc2]"
                >
                  {post.sourceUrl}
                </a>
                <p className="mt-2 font-semibold text-[#574c44] text-xs">
                  Periksa domain sebelum membuka. Tautan anggota tidak
                  diverifikasi Lumina.
                </p>
              </div>
            )}

            <Provenance post={post} className="mt-4" />

            <div className="mt-4 flex flex-wrap items-center gap-2.5 border-[#181412]/15 border-t-2 border-dashed pt-4 text-sm">
              <a
                href="#balasan"
                className="tabular flex min-h-10 items-center gap-1.5 rounded-xl border-2 border-[#181412]/15 bg-[#fffdf7] px-3 font-extrabold text-[#4a433e] text-xs whitespace-nowrap transition-colors hover:border-[#181412] hover:bg-[#dbeafe] hover:text-[#154cc2]"
              >
                <MessageCircle aria-hidden className="size-4 stroke-[2.3]" />
                {post.replies} balasan
              </a>
              <HelpfulButton post={post} canWrite={canWrite} compact />
              <SaveButton post={post} canWrite={canWrite} compact />
            </div>
          </article>
        </div>
      </div>

      {/* Replies Board Card — Centered Top-Edge Heading Pill + Sunny Yellow Halftone Header */}
      <section
        id="balasan"
        aria-labelledby="replies-title"
        className="relative min-w-0 scroll-mt-16 pt-3.5"
      >
        <div className="pointer-events-none relative z-20 -mb-3.5 flex justify-center px-3">
          <h2
            id="replies-title"
            className="comic-sticker tabular pointer-events-auto inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#ffeb5e] via-[#ffd426] to-[#f0b100] px-5 py-1 font-black text-[#181412] text-[10.5px] uppercase tracking-[0.12em]"
          >
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
            Balasan · {post.replies}
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full border-[1.5px] border-[#181412] bg-white"
            />
          </h2>
        </div>

        <div className="comic-card min-w-0 overflow-clip rounded-[24px] bg-white">
          <div className="comic-halftone-yellow comic-inset-header flex items-center justify-between gap-2 px-5 pt-6 pb-2.5 text-[#181412]">
            <p className="font-extrabold text-[#181412] text-xs">
              Tanggapan & pengalaman anggota
            </p>
            <span className="rounded-full border-2 border-[#181412] bg-white px-3 py-0.5 font-black text-[#181412] text-[10.5px]">
              Kronologis
            </span>
          </div>

          {canWrite ? (
            <ReplyEditor postId={post.id} inline viewerName={viewerName} />
          ) : (
            <div className="comic-halftone-cream flex flex-col gap-3 border-[#181412] border-b-[2.5px] px-5 py-5 sm:px-6">
              <p className="font-bold text-[#181412] text-sm">
                Masuk untuk membalas menggunakan akun Lumina.
              </p>
              <Button
                asChild
                className="comic-btn-red min-h-11 w-fit rounded-xl px-5 font-black text-xs whitespace-nowrap"
              >
                <Link href="/masuk" data-pressable>
                  Masuk untuk membalas
                </Link>
              </Button>
            </div>
          )}

          {replies.length ? (
            <div className="divide-y-2 divide-[#181412]/12">
              {replies.map((reply) => (
                <article
                  key={reply.id}
                  id={`balasan-${reply.id}`}
                  aria-label={`Balasan dari ${reply.author}`}
                  className="grid min-w-0 grid-cols-[2.75rem_minmax(0,1fr)] gap-3 bg-white px-4 py-4 transition-colors hover:bg-[#fffdf7] sm:px-6"
                >
                  <AuthorAvatar
                    name={reply.author}
                    toneClass="bg-[#fff8dc] text-[#181412]"
                  />
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Identity
                        name={reply.author}
                        date={reply.createdAt}
                        updated={reply.updatedAt}
                      />
                      <div className="shrink-0">
                        <ContentControls
                          post={post}
                          reply={reply}
                          canWrite={canWrite}
                          compact
                        />
                      </div>
                    </div>
                    <p className="mt-1.5 whitespace-pre-wrap break-words font-medium text-[#2b2623] text-sm leading-relaxed [overflow-wrap:anywhere]">
                      {reply.body}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-[#fffdf7] px-5 py-8 sm:px-6">
              <p className="font-semibold text-[#574c44] text-sm leading-relaxed">
                Belum ada balasan. Bagikan sudut pandangmu dengan tetap
                menghormati penulis.
              </p>
            </div>
          )}

          <div className="px-4 pb-3 sm:px-6">
            <Pagination
              page={page}
              total={post.replies}
              size={REPLY_PAGE_SIZE}
              href={(p) => `/komunitas/${post.id}?page=${p}`}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
