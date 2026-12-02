"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Post image gallery for the feed and the thread, framed like retro-comic
 * panels with a keyboard-accessible lightbox preview.
 */
export function PostImages({
  images,
  priority = false,
  testId = "post-image",
  className,
}: {
  images: string[];
  priority?: boolean;
  testId?: string;
  className?: string;
}) {
  const [preview, setPreview] = useState<number | null>(null);

  if (!images.length) return null;

  const tiles = images.slice(0, 4);
  const extra = images.length - tiles.length;
  const index = preview ?? 0;
  const open = preview !== null;
  const step = (delta: number) =>
    setPreview((current) => {
      const next = (current ?? 0) + delta;
      return (next + images.length) % images.length;
    });

  return (
    <>
      <div
        data-testid={testId}
        className={cn(
          "mt-3 grid gap-2",
          tiles.length > 1 ? "grid-cols-2" : "grid-cols-1",
          className,
        )}
      >
        {tiles.map((src, tile) => (
          <button
            key={src}
            type="button"
            onClick={() => setPreview(tile)}
            aria-label={
              images.length > 1
                ? `Buka pratinjau gambar ${tile + 1} dari ${images.length}`
                : "Buka pratinjau gambar"
            }
            className={cn(
              "group relative z-10 overflow-hidden rounded-2xl border-2 border-[#181412] bg-[#fff8dc] shadow-[3px_3px_0_#181412] outline-none transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#181412] focus-visible:ring-3 focus-visible:ring-[#ffd426]",
              tiles.length > 1 && tile === 0 && tiles.length % 2 === 1
                ? "col-span-2 aspect-[16/9]"
                : "aspect-[4/3]",
            )}
          >
            <Image
              src={src}
              alt=""
              fill
              referrerPolicy="no-referrer"
              loading={priority && tile === 0 ? "eager" : "lazy"}
              sizes="(max-width: 640px) 100vw, 720px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            {tile === 0 && extra > 0 ? (
              <span className="comic-sticker tabular absolute right-2.5 bottom-2.5 rounded-lg bg-[#ffd426] px-2.5 py-0.5 font-black text-[#181412] text-[11px]">
                +{extra} gambar
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <DialogPrimitive.Root
        open={open}
        onOpenChange={(next) => {
          if (!next) setPreview(null);
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#181412]/88 backdrop-blur-sm" />
          <DialogPrimitive.Content
            className="fixed inset-0 z-50 flex flex-col p-3 text-white outline-none sm:p-6"
            onClick={(event) => {
              if (event.target === event.currentTarget) setPreview(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                event.preventDefault();
                step(1);
              }
              if (event.key === "ArrowLeft") {
                event.preventDefault();
                step(-1);
              }
            }}
          >
            <DialogPrimitive.Title className="sr-only">
              Pratinjau gambar
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              {images.length > 1
                ? "Gunakan tombol panah kiri dan kanan untuk berpindah gambar, lalu Escape untuk menutup."
                : "Tekan Escape untuk menutup pratinjau."}
            </DialogPrimitive.Description>

            <div className="flex items-center justify-between">
              {images.length > 1 ? (
                <p className="comic-sticker tabular rounded-xl bg-[#ffd426] px-3 py-1 font-black text-[#181412] text-xs">
                  {index + 1} / {images.length}
                </p>
              ) : (
                <span />
              )}
              <DialogPrimitive.Close asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Tutup pratinjau"
                  className="comic-btn-white size-11 rounded-xl text-[#181412] hover:bg-transparent"
                >
                  <X aria-hidden className="size-5 stroke-[2.5]" />
                </Button>
              </DialogPrimitive.Close>
            </div>

            <div className="relative mt-2 flex min-h-0 flex-1 items-center justify-center">
              <div className="relative h-full w-full max-w-5xl">
                <Image
                  src={images[index]}
                  alt=""
                  fill
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 1024px"
                  className="object-contain"
                />
              </div>
              {images.length > 1 ? (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Gambar sebelumnya"
                    onClick={() => step(-1)}
                    className="comic-btn-yellow absolute left-0 size-12 rounded-xl text-[#181412] hover:bg-transparent"
                  >
                    <ChevronLeft aria-hidden className="size-6 stroke-[2.5]" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Gambar berikutnya"
                    onClick={() => step(1)}
                    className="comic-btn-yellow absolute right-0 size-12 rounded-xl text-[#181412] hover:bg-transparent"
                  >
                    <ChevronRight aria-hidden className="size-6 stroke-[2.5]" />
                  </Button>
                </>
              ) : null}
            </div>

            {images.length > 1 ? (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {images.map((src, thumb) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setPreview(thumb)}
                    aria-label={`Lihat gambar ${thumb + 1}`}
                    aria-current={thumb === index ? "true" : undefined}
                    className={cn(
                      "relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all",
                      thumb === index
                        ? "border-[#ffd426] shadow-[0_0_0_2px_#181412]"
                        : "border-white/30 opacity-60 hover:opacity-100",
                    )}
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      referrerPolicy="no-referrer"
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}
