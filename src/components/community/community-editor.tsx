"use client";

import { Globe2, Loader2, Send, ShieldAlert, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { publishPost, publishReply } from "@/lib/community/actions";
import {
  CATEGORIES,
  type Category,
  type CommunityPost,
  type CommunityReply,
} from "@/lib/community/schema";
import { cn } from "@/lib/utils";

/** Tactile comic quick-composer on the community timeline. */
export function TimelineComposer({
  canWrite,
  viewerName,
}: {
  canWrite: boolean;
  viewerName?: string;
}) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<Category>("modus-baru");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const charCount = body.trim().length;
  const ready = charCount >= 30;

  return (
    <form
      className="comic-halftone-cream grid min-w-0 grid-cols-[2.75rem_minmax(0,1fr)] gap-3 border-[#181412] border-b-[2.5px] px-4 py-4 sm:px-5"
      onSubmit={async (event) => {
        event.preventDefault();
        if (pending || !canWrite) return;
        setPending(true);
        setError("");
        try {
          const text = body.trim();
          const firstLine = text.split("\n")[0];
          const result = await publishPost({
            title: (firstLine.length >= 10 ? firstLine : text).slice(0, 140),
            body: text,
            category,
            sourceUrl: "",
          });
          if (!result.ok) {
            setError(result.error);
            return;
          }
          setBody("");
          router.refresh();
        } catch {
          setError("Topik belum tersimpan. Coba lagi.");
        } finally {
          setPending(false);
        }
      }}
    >
      <Avatar className="comic-num-tile size-11 shrink-0 rounded-xl">
        <AvatarFallback className="rounded-xl bg-[#ffd426] font-black text-[#181412] text-sm">
          {viewerName?.trim().charAt(0).toUpperCase() || (
            <Globe2 aria-hidden className="size-5 stroke-[2.2]" />
          )}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        {canWrite ? (
          <>
            <label htmlFor="timeline-body" className="sr-only">
              Apa yang sedang terjadi?
            </label>
            <div className="rounded-2xl border-2 border-[#181412] bg-white px-3.5 py-2 shadow-[2.5px_2.5px_0_#181412] focus-within:ring-2 focus-within:ring-[#ffd426]">
              <Textarea
                id="timeline-body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Apa yang sedang terjadi?"
                required
                minLength={30}
                maxLength={6000}
                rows={2}
                disabled={pending}
                className="min-h-20 resize-y rounded-none border-0 bg-transparent px-0 py-1 font-medium text-[#181412] text-base shadow-none ring-0 placeholder:font-medium placeholder:text-[#7a6f68] focus-visible:ring-0"
              />
            </div>
            <div className="mt-3 flex min-w-0 flex-wrap items-center gap-2">
              <label className="min-w-0 text-xs">
                <span className="sr-only">Jenis diskusi</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  disabled={pending}
                  className="min-h-10 max-w-full cursor-pointer rounded-xl border-2 border-[#181412] bg-[#fff8dc] px-3 font-extrabold text-[#181412] text-xs shadow-[2px_2px_0_#181412] outline-none focus-visible:ring-2 focus-visible:ring-[#1f64eb]"
                >
                  {Object.entries(CATEGORIES).map(([key, c]) => (
                    <option key={key} value={key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <span
                className={cn(
                  "tabular font-bold text-xs",
                  ready ? "text-[#15803d]" : "text-[#6b5e55]",
                )}
              >
                {charCount}/30+ karakter
              </span>
              <Button
                type="submit"
                disabled={pending || !ready}
                className="comic-btn-red ml-auto min-h-10 rounded-xl px-5 font-black text-xs whitespace-nowrap disabled:opacity-50"
              >
                {pending ? (
                  <Loader2 aria-hidden className="size-3.5 animate-spin" />
                ) : (
                  <Send aria-hidden className="size-3.5 stroke-[2.5]" />
                )}
                {pending ? "Mengirim…" : "Posting"}
              </Button>
            </div>
            <p className="mt-2.5 flex flex-wrap items-center gap-x-1.5 font-semibold text-[#574c44] text-xs leading-relaxed">
              <Globe2
                aria-hidden
                className="size-3.5 shrink-0 text-[#1f64eb]"
              />
              Semua orang dapat membaca · minimal 30 karakter. Samarkan data
              pribadi; nama tampil publik.
            </p>
          </>
        ) : (
          <div className="rounded-2xl border-2 border-[#181412] bg-white p-4 shadow-[3px_3px_0_#181412]">
            <p className="font-black text-[#181412] text-base">
              Apa yang sedang terjadi?
            </p>
            <p className="mt-1 font-semibold text-[#574c44] text-sm">
              Masuk untuk berbagi cerita. Semua orang bisa membaca.
            </p>
            <Button
              asChild
              className="comic-btn-red mt-3 min-h-11 rounded-xl px-5 font-black text-xs whitespace-nowrap"
            >
              <Link href="/masuk" data-pressable>
                Masuk untuk berdiskusi
              </Link>
            </Button>
          </div>
        )}
        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl border-2 border-[#ef4423] bg-[#fff1ec] px-3 py-2 font-bold text-[#b42318] text-sm"
          >
            {error}
          </p>
        )}
      </div>
    </form>
  );
}

export function PostEditor({
  post,
  onDone,
}: {
  post?: CommunityPost;
  onDone?: () => void;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(post?.title ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [category, setCategory] = useState<Category>(
    post?.category ?? "modus-baru",
  );
  const [sourceUrl, setSourceUrl] = useState(post?.sourceUrl ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  return (
    <form
      className="flex min-w-0 flex-col gap-5"
      onSubmit={async (e) => {
        e.preventDefault();
        if (pending) return;
        setPending(true);
        setError("");
        try {
          const r = await publishPost({
            id: post?.id,
            title,
            body,
            category,
            sourceUrl,
          });
          if (r.ok) {
            onDone?.();
            router.push(`/komunitas/${r.id}`);
            router.refresh();
          } else setError(r.error);
        } catch {
          setError("Topik belum tersimpan. Coba lagi.");
        } finally {
          setPending(false);
        }
      }}
    >
      <FieldSet>
        <FieldLegend
          variant="label"
          className="font-black text-[#181412] text-sm"
        >
          Jenis diskusi
        </FieldLegend>
        <div className="flex flex-wrap gap-2.5">
          {Object.entries(CATEGORIES).map(([key, c]) => {
            const active = category === key;
            return (
              <Button
                key={key}
                type="button"
                variant="ghost"
                aria-pressed={active}
                className={cn(
                  "min-h-11 rounded-xl px-4 font-black text-xs whitespace-nowrap hover:bg-transparent",
                  active ? "comic-btn-dark" : "comic-btn-white",
                )}
                onClick={() => setCategory(key as Category)}
              >
                {c.label}
              </Button>
            );
          })}
        </div>
        <FieldDescription className="font-semibold text-[#574c44]">
          {CATEGORIES[category].description}
        </FieldDescription>
      </FieldSet>

      <Field>
        <FieldLabel htmlFor="post-title" className="font-black text-[#181412]">
          Judul diskusi
        </FieldLabel>
        <Input
          id="post-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          minLength={10}
          maxLength={140}
          placeholder="Contoh: Ada pesan kurir meminta instal file APK"
          className="min-h-11 rounded-xl border-2 border-[#181412] bg-[#fffdf7] font-semibold text-[#181412] shadow-[2.5px_2.5px_0_#181412] placeholder:font-medium placeholder:text-[#7a6f68] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#ffd426]"
        />
        <FieldDescription className="font-semibold text-[#574c44]">
          10–140 karakter. Sebutkan polanya, hindari data pribadi.
        </FieldDescription>
      </Field>

      <Field>
        <FieldLabel htmlFor="post-body" className="font-black text-[#181412]">
          Ceritakan konteksnya
        </FieldLabel>
        <Textarea
          id="post-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
          minLength={30}
          maxLength={6000}
          rows={9}
          placeholder="Apa yang terjadi? Bagaimana cara pelaku menghubungi? Apa yang ingin kamu tanyakan atau bagikan?"
          className="min-h-48 resize-y rounded-2xl border-2 border-[#181412] bg-[#fffdf7] font-medium text-[#181412] shadow-[2.5px_2.5px_0_#181412] placeholder:font-medium placeholder:text-[#7a6f68] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#ffd426]"
        />
        <FieldDescription className="font-semibold text-[#574c44]">
          Samarkan nama, nomor telepon, rekening, dan data korban. Jangan tulis
          OTP atau password.
        </FieldDescription>
      </Field>

      <Field>
        <FieldLabel htmlFor="post-source" className="font-black text-[#181412]">
          Tautan sumber (opsional)
        </FieldLabel>
        <Input
          id="post-source"
          type="url"
          value={sourceUrl}
          onChange={(e) => setSourceUrl(e.target.value)}
          maxLength={1000}
          placeholder="https://sumber-resmi..."
          className="min-h-11 rounded-xl border-2 border-[#181412] bg-[#fffdf7] font-semibold text-[#181412] shadow-[2.5px_2.5px_0_#181412] placeholder:font-medium placeholder:text-[#7a6f68] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#ffd426]"
        />
        <FieldDescription className="font-semibold text-[#574c44]">
          Tambahkan berita atau informasi resmi bila tersedia.
        </FieldDescription>
      </Field>

      <Alert className="comic-card-sm rounded-2xl bg-[#fff8dc] text-[#181412]">
        <ShieldAlert aria-hidden className="size-4 text-[#ef4423]" />
        <AlertDescription className="font-semibold text-[#4a433e]">
          Topik dan nama tampilanmu akan terlihat publik. Email akun tidak
          ditampilkan. Teks pemeriksaan Companion tidak disalin otomatis.
        </AlertDescription>
      </Alert>

      {error && (
        <Alert
          variant="destructive"
          role="alert"
          className="rounded-2xl border-2 border-[#ef4423] bg-[#fff1ec] text-[#b42318] shadow-[3px_3px_0_#181412]"
        >
          <AlertDescription className="font-bold text-[#b42318]">
            {error}
          </AlertDescription>
        </Alert>
      )}

      <Button
        type="submit"
        disabled={pending}
        className="comic-btn-red min-h-12 w-full rounded-2xl px-6 font-black text-sm whitespace-nowrap sm:w-fit"
      >
        {pending ? (
          <Loader2 aria-hidden className="size-4 animate-spin" />
        ) : (
          <Send aria-hidden className="size-4 stroke-[2.5]" />
        )}
        {pending
          ? "Menyimpan…"
          : post
            ? "Simpan perubahan"
            : "Terbitkan diskusi"}
      </Button>
    </form>
  );
}

export function ReplyEditor({
  postId,
  reply,
  onDone,
  inline = false,
  viewerName,
}: {
  postId: string;
  reply?: CommunityReply;
  onDone?: () => void;
  /** Inline comic composer directly under the thread post. */
  inline?: boolean;
  viewerName?: string;
}) {
  const router = useRouter();
  const [body, setBody] = useState(reply?.body ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");
    try {
      const result = await publishReply({ id: reply?.id, postId, body });
      if (result.ok) {
        if (!reply) setBody("");
        onDone?.();
        if (!reply && result.page && result.replyId) {
          router.push(
            `/komunitas/${postId}?page=${result.page}#balasan-${result.replyId}`,
          );
        }
        router.refresh();
      } else setError(result.error);
    } catch {
      setError("Balasan belum tersimpan. Coba lagi.");
    } finally {
      setPending(false);
    }
  }
  if (inline && !reply) {
    return (
      <form
        className="comic-halftone-cream grid min-w-0 grid-cols-[2.75rem_minmax(0,1fr)] gap-3 border-[#181412] border-b-[2.5px] px-4 py-4 sm:px-6"
        onSubmit={submit}
      >
        <Avatar className="comic-num-tile size-11 shrink-0 rounded-xl">
          <AvatarFallback className="rounded-xl bg-[#ffd426] font-black text-[#181412] text-sm">
            {viewerName?.trim().charAt(0).toUpperCase() || (
              <Sparkles aria-hidden className="size-5 stroke-[2.2]" />
            )}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <label htmlFor="new-reply" className="sr-only">
            Tulis balasan
          </label>
          <div className="rounded-2xl border-2 border-[#181412] bg-white px-3.5 py-2 shadow-[2.5px_2.5px_0_#181412] focus-within:ring-2 focus-within:ring-[#ffd426]">
            <Textarea
              id="new-reply"
              required
              minLength={5}
              maxLength={3000}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={2}
              placeholder="Posting balasanmu…"
              disabled={pending}
              className="min-h-16 resize-y rounded-none border-0 bg-transparent px-0 py-1 font-medium text-[#181412] text-base shadow-none ring-0 placeholder:font-medium placeholder:text-[#7a6f68] focus-visible:ring-0"
            />
          </div>
          <div className="mt-3 flex min-w-0 flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-[#574c44] text-xs leading-relaxed">
              Balasan publik · samarkan data pribadi.
            </p>
            <Button
              disabled={pending}
              className="comic-btn-blue min-h-11 rounded-xl px-5 font-black text-xs whitespace-nowrap"
              type="submit"
            >
              {pending ? (
                <Loader2 aria-hidden className="size-3.5 animate-spin" />
              ) : (
                <Send aria-hidden className="size-3.5 stroke-[2.5]" />
              )}
              {pending ? "Menyimpan…" : "Kirim balasan"}
            </Button>
          </div>
          {error && (
            <p
              role="alert"
              className="mt-2.5 rounded-xl border-2 border-[#ef4423] bg-[#fff1ec] px-3 py-2 font-bold text-[#b42318] text-sm"
            >
              {error}
            </p>
          )}
        </div>
      </form>
    );
  }
  return (
    <form className="flex flex-col gap-3" onSubmit={submit}>
      <Field>
        <FieldLabel
          htmlFor={reply ? `reply-${reply.id}` : "new-reply"}
          className="font-black text-[#181412]"
        >
          {reply ? "Ubah balasan" : "Tulis balasan"}
        </FieldLabel>
        <Textarea
          id={reply ? `reply-${reply.id}` : "new-reply"}
          required
          minLength={5}
          maxLength={3000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={4}
          placeholder="Bagikan sudut pandang, langkah yang kamu ketahui, atau sumber yang dapat diperiksa."
          className="rounded-2xl border-2 border-[#181412] bg-[#fffdf7] font-medium text-[#181412] shadow-[2.5px_2.5px_0_#181412] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#ffd426]"
        />
        <FieldDescription className="font-semibold text-[#574c44]">
          Balasan bersifat publik. Hormati korban dan samarkan data pribadi.
        </FieldDescription>
      </Field>
      {error && (
        <Alert
          variant="destructive"
          role="alert"
          className="rounded-2xl border-2 border-[#ef4423] bg-[#fff1ec] text-[#b42318]"
        >
          <AlertDescription className="font-bold text-[#b42318]">
            {error}
          </AlertDescription>
        </Alert>
      )}
      <Button
        disabled={pending}
        className="comic-btn-blue min-h-11 w-fit rounded-xl px-5 font-black text-xs whitespace-nowrap"
        type="submit"
      >
        {pending ? "Menyimpan…" : reply ? "Simpan balasan" : "Kirim balasan"}
      </Button>
    </form>
  );
}
