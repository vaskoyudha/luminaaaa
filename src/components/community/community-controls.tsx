"use client";

import {
  Bookmark,
  Flag,
  Heart,
  MoreHorizontal,
  Pencil,
  ShieldCheck,
  ShieldOff,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  PostEditor,
  ReplyEditor,
} from "@/components/community/community-editor";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  deleteContent,
  flagContent,
  markHelpful,
  markSaved,
  moderateContent,
  verifyPost,
} from "@/lib/community/actions";
import type {
  CommunityPost,
  CommunityReply,
  MutationResult,
} from "@/lib/community/schema";
import { cn } from "@/lib/utils";

function useMutation() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  return {
    pending,
    message,
    run: async (task: () => Promise<MutationResult>, done?: () => void) => {
      if (pending) return;
      setPending(true);
      setMessage("");
      try {
        const r = await task();
        if (r.ok) {
          done?.();
          router.refresh();
        } else setMessage(r.error);
      } catch {
        setMessage("Perubahan belum tersimpan. Coba lagi.");
      } finally {
        setPending(false);
      }
    },
  };
}

export function HelpfulButton({
  post,
  canWrite,
  compact = false,
}: {
  post: CommunityPost;
  canWrite: boolean;
  compact?: boolean;
}) {
  const m = useMutation();
  const label = `${post.hasHelped ? "Sudah membantu" : "Membantu"} · ${post.helpful}`;
  const className = cn(
    "tabular min-h-10 rounded-xl border-2 px-3 font-extrabold text-xs whitespace-nowrap transition-[transform,background-color,box-shadow,border-color]",
    compact
      ? "border-[#181412]/15 bg-[#fffdf7] text-[#4a433e] hover:border-[#181412] hover:bg-[#ffe4de] hover:text-[#b42318] aria-pressed:border-[#181412] aria-pressed:bg-[#ffe4de] aria-pressed:text-[#b42318] aria-pressed:shadow-[2px_2px_0_#181412]"
      : "comic-btn-white text-[#181412] aria-pressed:border-[#181412] aria-pressed:bg-[#ffe4de] aria-pressed:text-[#b42318]",
  );
  return (
    <div className="min-w-0">
      {canWrite ? (
        <Button
          variant="ghost"
          className={className}
          aria-label={label}
          aria-pressed={post.hasHelped}
          disabled={m.pending}
          onClick={() =>
            void m.run(() =>
              markHelpful({ id: post.id, value: !post.hasHelped }),
            )
          }
        >
          <Heart
            aria-hidden
            className={cn(
              "size-4 stroke-[2.3]",
              post.hasHelped && "text-[#ef4423]",
            )}
            fill={post.hasHelped ? "currentColor" : "none"}
          />
          {label}
        </Button>
      ) : (
        <Button asChild variant="ghost" className={className}>
          <Link
            href="/masuk"
            aria-label={`Masuk untuk memberi reaksi Membantu · ${post.helpful}`}
          >
            <Heart aria-hidden className="size-4 stroke-[2.3]" />
            Membantu · {post.helpful}
          </Link>
        </Button>
      )}
      {m.message && (
        <p role="alert" className="mt-2 font-bold text-[#b42318] text-xs">
          {m.message}
        </p>
      )}
    </div>
  );
}

export function SaveButton({
  post,
  canWrite,
  compact = false,
}: {
  post: CommunityPost;
  canWrite: boolean;
  compact?: boolean;
}) {
  const m = useMutation();
  const label = post.hasSaved ? "Tersimpan" : "Simpan";
  const className = cn(
    "min-h-10 rounded-xl border-2 px-3 font-extrabold text-xs whitespace-nowrap transition-[transform,background-color,box-shadow,border-color]",
    compact
      ? "border-[#181412]/15 bg-[#fffdf7] text-[#4a433e] hover:border-[#181412] hover:bg-[#ffd426] hover:text-[#181412] aria-pressed:border-[#181412] aria-pressed:bg-[#ffd426] aria-pressed:text-[#181412] aria-pressed:shadow-[2px_2px_0_#181412]"
      : "comic-btn-white text-[#181412] aria-pressed:bg-[#ffd426]",
  );
  return (
    <div className="min-w-0">
      {canWrite ? (
        <Button
          variant="ghost"
          className={className}
          aria-label={
            post.hasSaved
              ? "Hapus dari diskusi tersimpan"
              : "Simpan diskusi ini"
          }
          aria-pressed={post.hasSaved}
          disabled={m.pending}
          onClick={() =>
            void m.run(() => markSaved({ id: post.id, value: !post.hasSaved }))
          }
        >
          <Bookmark
            aria-hidden
            className="size-4 stroke-[2.3]"
            fill={post.hasSaved ? "currentColor" : "none"}
          />
          {label}
        </Button>
      ) : (
        <Button asChild variant="ghost" className={className}>
          <Link href="/masuk" aria-label="Masuk untuk menyimpan diskusi">
            <Bookmark aria-hidden className="size-4 stroke-[2.3]" />
            Simpan
          </Link>
        </Button>
      )}
      {m.message && (
        <p role="alert" className="mt-2 font-bold text-[#b42318] text-xs">
          {m.message}
        </p>
      )}
    </div>
  );
}

export function ContentControls({
  post,
  reply,
  canWrite,
  compact = false,
}: {
  post: CommunityPost;
  reply?: CommunityReply;
  canWrite: boolean;
  compact?: boolean;
}) {
  const router = useRouter();
  const m = useMutation();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [reported, setReported] = useState(false);
  const item = reply ?? post;
  const target = {
    id: item.id,
    kind: reply ? ("reply" as const) : ("post" as const),
  };
  return (
    <div className="flex flex-col gap-2">
      {compact && canWrite && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-10 rounded-xl border-2 border-transparent text-[#574c44] hover:border-[#181412] hover:bg-[#fff8dc] hover:text-[#181412]"
              aria-label={`Opsi kiriman oleh ${item.author}`}
              disabled={m.pending}
            >
              <MoreHorizontal aria-hidden className="size-4 stroke-[2.4]" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="rounded-2xl border-2 border-[#181412] bg-white p-1.5 shadow-[4px_4px_0_#181412]"
          >
            <DropdownMenuGroup>
              {item.isOwner ? (
                <>
                  <DropdownMenuItem
                    onSelect={() => setEditing(true)}
                    className="rounded-xl font-bold text-[#181412] focus:bg-[#fff8dc]"
                  >
                    <Pencil aria-hidden className="size-4" />
                    Ubah
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => setDeleting(true)}
                    className="rounded-xl font-bold text-[#b42318] focus:bg-[#fff1ec] focus:text-[#b42318]"
                  >
                    <Trash2 aria-hidden className="size-4" />
                    Hapus
                  </DropdownMenuItem>
                </>
              ) : (
                [
                  ["data-pribadi", "Laporkan data pribadi"],
                  ["spam", "Laporkan spam atau promosi"],
                  ["berbahaya", "Laporkan konten berbahaya"],
                ].map(([reason, label]) => (
                  <DropdownMenuItem
                    key={reason}
                    disabled={reported}
                    className="rounded-xl font-bold text-[#181412] focus:bg-[#fff8dc]"
                    onSelect={() =>
                      void m.run(
                        () => flagContent({ ...target, reason }),
                        () => setReported(true),
                      )
                    }
                  >
                    <Flag aria-hidden className="size-4 text-[#ef4423]" />
                    {label}
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <div className="flex flex-wrap items-center gap-1">
        {item.isOwner && (
          <>
            <Dialog open={editing} onOpenChange={setEditing}>
              {!compact && (
                <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    className="comic-btn-white min-h-11 rounded-xl font-black text-xs hover:bg-transparent"
                  >
                    <Pencil aria-hidden />
                    Ubah
                  </Button>
                </DialogTrigger>
              )}
              <DialogContent className="max-h-[85dvh] overflow-y-auto rounded-[24px] border-[2.5px] border-[#181412] bg-white shadow-[6px_6px_0_#181412] sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="font-black text-[#181412] text-xl">
                    {reply ? "Ubah balasan" : "Ubah diskusi"}
                  </DialogTitle>
                  <DialogDescription className="font-semibold text-[#574c44]">
                    Perubahanmu akan terlihat publik.
                  </DialogDescription>
                </DialogHeader>
                {reply ? (
                  <ReplyEditor
                    postId={post.id}
                    reply={reply}
                    onDone={() => setEditing(false)}
                  />
                ) : (
                  <PostEditor post={post} onDone={() => setEditing(false)} />
                )}
              </DialogContent>
            </Dialog>
            <Dialog open={deleting} onOpenChange={setDeleting}>
              {!compact && (
                <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    className="comic-btn-white min-h-11 rounded-xl font-black text-xs hover:bg-transparent"
                  >
                    <Trash2 aria-hidden />
                    Hapus
                  </Button>
                </DialogTrigger>
              )}
              <DialogContent className="rounded-[24px] border-[2.5px] border-[#181412] bg-white shadow-[6px_6px_0_#181412]">
                <DialogHeader>
                  <DialogTitle className="font-black text-[#181412] text-xl">
                    Hapus {reply ? "balasan" : "diskusi"} ini?
                  </DialogTitle>
                  <DialogDescription className="font-semibold text-[#574c44]">
                    Kontenmu akan dihapus dari tampilan publik.
                    {!reply
                      ? " Balasan pada diskusi ini juga tidak akan ditampilkan."
                      : ""}
                  </DialogDescription>
                </DialogHeader>
                <div className="flex flex-wrap justify-end gap-2.5 pt-2">
                  <DialogClose asChild>
                    <Button
                      variant="ghost"
                      className="comic-btn-white min-h-11 rounded-xl px-5 font-black text-xs hover:bg-transparent"
                    >
                      Batal
                    </Button>
                  </DialogClose>
                  <Button
                    disabled={m.pending}
                    className="comic-btn-red min-h-11 rounded-xl px-5 font-black text-xs"
                    onClick={() =>
                      void m.run(
                        () => deleteContent(target),
                        () => {
                          setDeleting(false);
                          if (!reply) router.push("/komunitas");
                        },
                      )
                    }
                  >
                    Ya, hapus
                  </Button>
                </div>
                {m.message && (
                  <p role="alert" className="font-bold text-[#b42318] text-sm">
                    {m.message}
                  </p>
                )}
              </DialogContent>
            </Dialog>
          </>
        )}
        {!compact && canWrite && !item.isOwner && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="comic-btn-white min-h-11 rounded-xl font-black text-xs hover:bg-transparent"
                disabled={m.pending || reported}
              >
                <Flag aria-hidden />
                {reported ? "Sudah dilaporkan" : "Laporkan"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="rounded-2xl border-2 border-[#181412] bg-white p-1.5 shadow-[4px_4px_0_#181412]"
            >
              {[
                ["data-pribadi", "Memuat data pribadi"],
                ["spam", "Spam atau promosi"],
                ["berbahaya", "Konten berbahaya"],
              ].map(([reason, label]) => (
                <DropdownMenuItem
                  key={reason}
                  className="rounded-xl font-bold text-[#181412] focus:bg-[#fff8dc]"
                  onSelect={() =>
                    void m.run(
                      () => flagContent({ ...target, reason }),
                      () => setReported(true),
                    )
                  }
                >
                  {label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      {reported && (
        <output className="rounded-xl border-2 border-[#181412] bg-[#fff8dc] px-2.5 py-1 font-bold text-[#181412] text-xs">
          Laporan tersimpan untuk ditinjau pengelola komunitas.
        </output>
      )}
      {m.message && !deleting && (
        <p role="alert" className="font-bold text-[#b42318] text-xs">
          {m.message}
        </p>
      )}
    </div>
  );
}

export function ModerationControls({
  id,
  kind,
}: {
  id: string;
  kind: "post" | "reply";
}) {
  const m = useMutation();
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2.5">
        <Button
          className="comic-btn-red min-h-11 rounded-xl px-5 font-black text-xs whitespace-nowrap"
          disabled={m.pending}
          onClick={() =>
            void m.run(() => moderateContent({ id, kind, hide: true }))
          }
        >
          Sembunyikan konten
        </Button>
        <Button
          variant="ghost"
          className="comic-btn-white min-h-11 rounded-xl px-5 font-black text-xs whitespace-nowrap hover:bg-transparent"
          disabled={m.pending}
          onClick={() =>
            void m.run(() => moderateContent({ id, kind, hide: false }))
          }
        >
          Tetap tampilkan
        </Button>
      </div>
      {m.message && (
        <Alert
          variant="destructive"
          className="rounded-xl border-2 border-[#ef4423] bg-[#fff1ec] text-[#b42318]"
        >
          <AlertDescription className="font-bold text-[#b42318]">
            {m.message}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

export function VerificationControls({
  id,
  verified,
}: {
  id: string;
  verified: boolean;
}) {
  const m = useMutation();
  return (
    <div className="flex flex-col gap-2">
      {verified ? (
        <Button
          variant="ghost"
          className="comic-btn-yellow min-h-11 w-fit rounded-xl px-5 font-black text-xs whitespace-nowrap hover:bg-transparent"
          disabled={m.pending}
          onClick={() => void m.run(() => verifyPost({ id, value: false }))}
        >
          <ShieldOff aria-hidden className="size-4 stroke-[2.4]" />
          Batalkan verifikasi
        </Button>
      ) : (
        <Button
          variant="ghost"
          className="comic-btn-green min-h-11 w-fit rounded-xl px-5 font-black text-xs whitespace-nowrap hover:bg-transparent"
          disabled={m.pending}
          onClick={() => void m.run(() => verifyPost({ id, value: true }))}
        >
          <ShieldCheck aria-hidden className="size-4 stroke-[2.4]" />
          Verifikasi kiriman
        </Button>
      )}
      {m.message && (
        <Alert
          variant="destructive"
          className="rounded-xl border-2 border-[#ef4423] bg-[#fff1ec] text-[#b42318]"
        >
          <AlertDescription className="font-bold text-[#b42318]">
            {m.message}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
