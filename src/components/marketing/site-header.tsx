"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ThemedLuminaLogo } from "@/components/brand/lumina-logo";
import { MarketingAuth } from "@/components/marketing/marketing-auth";
import { Button } from "@/components/ui/button";
import { scrollToId } from "@/lib/scroll";
import { brand, navLinks } from "@/lib/site";

const SCROLL_THRESHOLD = 16;

function readScrollY() {
  return Math.max(
    window.scrollY || 0,
    window.pageYOffset || 0,
    document.documentElement.scrollTop || 0,
    document.body.scrollTop || 0,
    Math.max(0, -document.documentElement.getBoundingClientRect().top),
  );
}

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;
    let sentinelHidden = false;

    const syncScroll = () => {
      const y = readScrollY();
      setScrolled((wasScrolled) => {
        if (sentinelHidden) return true;
        return wasScrolled
          ? y > SCROLL_THRESHOLD - 8
          : y > SCROLL_THRESHOLD + 8;
      });
    };

    const onScroll = () => syncScroll();
    const onInputScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncScroll);
    };

    syncScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("scroll", onScroll, {
      passive: true,
      capture: true,
    });
    window.addEventListener("wheel", onInputScroll, { passive: true });
    window.addEventListener("touchmove", onInputScroll, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined" && sentinelRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          sentinelHidden = !entry.isIntersecting;
          syncScroll();
        },
        { threshold: 0 },
      );
      observer.observe(sentinelRef.current);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("wheel", onInputScroll);
      window.removeEventListener("touchmove", onInputScroll);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const linkTone = "text-ls-ink hover:text-ls-ink-2";
  const pillActive = scrolled;
  const surfaceVisible = scrolled || menuOpen;

  return (
    <>
      <div
        ref={sentinelRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-5 w-full"
      />
      <div className="fixed inset-x-0 top-0 z-40">
        <nav
          aria-label="Navigasi utama"
          data-scrolled={pillActive ? "true" : "false"}
          className={`mx-auto max-w-[1680px] transition-[padding] duration-[420ms] ease-[cubic-bezier(0.33,1,0.68,1)] ${
            pillActive
              ? "px-3 pt-2.5 sm:px-6 sm:pt-3"
              : "px-4 pt-4 sm:px-8 sm:pt-5"
          }`}
        >
          <div
            className={`relative mx-auto flex items-center justify-between gap-2 border transition-[width,border-radius,padding,min-height,background-color,border-color,box-shadow] duration-[420ms] ease-[cubic-bezier(0.33,1,0.68,1)] sm:gap-4 ${
              pillActive
                ? "min-h-[52px] w-[calc(100%-0.5rem)] rounded-[32px] py-1 pr-1.5 pl-2.5 sm:w-[min(100%,620px)] sm:pr-2 sm:pl-4 lg:w-[min(100%,900px)] lg:pl-5"
                : "min-h-14 w-full rounded-[16px] py-1.5 pr-1.5 pl-2.5 sm:pr-2 sm:pl-4 lg:pl-6"
            } ${
              surfaceVisible
                ? "border-ls-line-strong bg-ls-card/95 shadow-[0_14px_36px_-10px_rgb(0_0_0/0.22),0_4px_12px_-2px_rgb(0_0_0/0.1)] backdrop-blur-xl"
                : "border-transparent bg-transparent shadow-none"
            }`}
          >
            <div className="relative flex items-center gap-4 lg:gap-7">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-controls="landing-mobile-nav"
                aria-label={
                  menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
                }
                className={`flex size-10 shrink-0 items-center justify-center text-ls-ink transition-[background-color,border-radius] duration-300 hover:bg-ls-surface-alt/70 lg:hidden ${
                  pillActive ? "rounded-full" : "rounded-xl"
                }`}
              >
                {menuOpen ? (
                  <X aria-hidden="true" className="size-5" />
                ) : (
                  <Menu aria-hidden="true" className="size-5" />
                )}
              </button>
              <div
                className={`hidden items-center font-medium text-sm transition-[gap] duration-[420ms] ease-[cubic-bezier(0.33,1,0.68,1)] lg:flex ${
                  pillActive ? "gap-4 xl:gap-5" : "gap-5 xl:gap-7"
                }`}
              >
                {navLinks.map((link) =>
                  link.href ? (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`transition-colors duration-300 ${linkTone}`}
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <button
                      key={link.id}
                      type="button"
                      onClick={() => scrollToId(link.id ?? "section-home")}
                      className={`transition-colors duration-300 ${linkTone}`}
                    >
                      {link.label}
                    </button>
                  ),
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                scrollToId("section-home");
              }}
              aria-label={`${brand.name} — kembali ke atas`}
              className="group relative mr-auto flex shrink-0 items-center transition-transform duration-200 ease-out hover:-translate-y-0.5 lg:absolute lg:top-1/2 lg:left-1/2 lg:mr-0 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:hover:-translate-y-[calc(50%+2px)]"
            >
              {/* The wordmark is the widest thing in the bar; below `sm` the
                  auth cluster leaves ~94px for it, so the height steps down.
                  Below 368px the Masuk trigger is hidden so the wordmark keeps
                  its full width instead of being clipped under the auth cluster. */}
              <span
                className={`flex shrink-0 items-center justify-center transition-[height] duration-300 ease-out ${
                  pillActive ? "h-6 sm:h-7" : "h-7 sm:h-[42px]"
                }`}
              >
                <ThemedLuminaLogo className="h-full w-auto" priority />
              </span>
            </button>

            <div className="relative flex items-center gap-1.5 sm:gap-2.5">
              <MarketingAuth />
              <Link
                href="/companion"
                data-pressable
                aria-label={brand.navCta}
                className={`flex h-10 w-10 shrink-0 items-center justify-center bg-flame-500 text-espresso-950 shadow-[inset_0_1px_0_0_var(--color-flame-300),0_3px_0_0_var(--color-flame-600)] transition-[background-color,color,transform,translate,box-shadow,border-radius] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_0_var(--color-flame-300),0_5px_0_0_var(--color-flame-600)] active:translate-y-[3px]! active:transform-none active:bg-[color-mix(in_oklab,var(--color-flame-500)_90%,var(--color-espresso-950))] active:shadow-[inset_0_1px_0_0_var(--color-flame-300),0_0px_0_0_var(--color-flame-600)] active:[--t-approach:80ms] active:duration-75 sm:hidden ${
                  pillActive ? "rounded-full" : "rounded-xl"
                }`}
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.4"
                  aria-hidden="true"
                >
                  <path d="m7 6 5.5 6L7 18" />
                  <path d="m13 6 5.5 6L13 18" />
                </svg>
              </Link>
              <Button
                asChild
                className={`relative -top-0.5 hidden h-auto gap-2 border-0 bg-flame-500 bg-clip-border py-1.5 pr-1.5 pl-4 font-semibold text-espresso-950 text-xs shadow-[inset_0_1px_0_0_var(--color-flame-300),0_4px_0_0_var(--color-flame-600)] transition-[background-color,color,transform,translate,box-shadow,border-radius] duration-300 ease-out hover:-translate-y-0.5 hover:bg-flame-500 hover:shadow-[inset_0_1px_0_0_var(--color-flame-300),0_6px_0_0_var(--color-flame-600)] active:translate-y-[4px]! active:transform-none active:bg-[color-mix(in_oklab,var(--color-flame-500)_90%,var(--color-espresso-950))] active:shadow-[inset_0_1px_0_0_var(--color-flame-300),0_0px_0_0_var(--color-flame-600)] active:[--t-approach:80ms] active:duration-75 sm:inline-flex sm:text-sm ${
                  pillActive ? "rounded-full" : "rounded-xl"
                }`}
              >
                <Link href="/companion">
                  <span>{brand.navCta}</span>
                  <span
                    className={`flex h-7 w-7 items-center justify-center bg-ls-card text-ls-ink transition-[color,background-color,border-radius] duration-300 ease-out ${
                      pillActive ? "rounded-full" : "rounded-md"
                    }`}
                  >
                    <svg
                      className="h-3.5 w-3.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2.4"
                      aria-hidden="true"
                    >
                      <path d="m7 6 5.5 6L7 18" />
                      <path d="m13 6 5.5 6L13 18" />
                    </svg>
                  </span>
                </Link>
              </Button>
            </div>
          </div>

          <div
            id="landing-mobile-nav"
            aria-hidden={!menuOpen}
            className={`mx-auto grid transition-[grid-template-rows,opacity,margin,width] duration-300 ease-[cubic-bezier(0.33,1,0.68,1)] lg:hidden ${
              pillActive
                ? "w-[calc(100%-0.5rem)] sm:w-[min(100%,620px)]"
                : "w-full"
            } ${
              menuOpen
                ? "mt-2 grid-rows-[1fr] opacity-100"
                : "pointer-events-none mt-0 grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <div className="flex flex-col gap-1 rounded-[1.5rem] border border-ls-line-strong bg-ls-card/95 p-2 shadow-[0_14px_36px_-10px_rgb(0_0_0/0.22)] backdrop-blur-xl">
                {navLinks.map((link) =>
                  link.href ? (
                    <Link
                      key={link.href}
                      href={link.href}
                      tabIndex={menuOpen ? 0 : -1}
                      onClick={() => setMenuOpen(false)}
                      className={`rounded-xl px-3.5 py-2.5 font-medium text-sm transition-colors duration-200 hover:bg-ls-surface-alt/80 ${linkTone}`}
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <button
                      key={link.id}
                      type="button"
                      tabIndex={menuOpen ? 0 : -1}
                      onClick={() => {
                        setMenuOpen(false);
                        scrollToId(link.id ?? "section-home");
                      }}
                      className={`rounded-xl px-3.5 py-2.5 text-left font-medium text-sm transition-colors duration-200 hover:bg-ls-surface-alt/80 ${linkTone}`}
                    >
                      {link.label}
                    </button>
                  ),
                )}
              </div>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}
