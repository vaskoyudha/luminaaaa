"use client";

import { Info, ShieldAlert } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import {
  AGENT_COMIC_THEME,
  AGENT_REGISTRY,
  type DetectorAgent,
} from "@/components/companion/agents";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/**
 * The one place an agent's description lives when it is not printed inline.
 *
 * The chat trace opens this popover from the agent profile and the evidence
 * panel reuses the same body for its inline detail card, so the copy cannot
 * drift between surfaces: `AGENT_REGISTRY` is the single source. Triggers are
 * real buttons, not hover affordances, because touch and keyboard readers have
 * no hover.
 */
export function AgentProfileDetails({ agent }: { agent: DetectorAgent }) {
  const profile = AGENT_REGISTRY[agent];
  const theme = AGENT_COMIC_THEME[agent];
  const Icon = profile.icon;

  return (
    <div className="comic-scope overflow-hidden rounded-[14px] border-2 border-[#181412] bg-[#fffdf9] shadow-[3px_3px_0_#181412]">
      <div
        className={cn(
          "comic-inset-header flex items-start gap-2.5 px-3 py-2.5",
          theme.banner,
        )}
      >
        <span className="comic-portrait-tile relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[11px] bg-white text-[#181412]">
          {profile.portrait ? (
            <Image
              alt=""
              className="object-cover"
              fill
              sizes="40px"
              src={profile.portrait}
            />
          ) : (
            <Icon aria-hidden className="size-4.5 stroke-[2.2]" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p
              className={cn(
                "font-black text-[13.5px] leading-tight",
                theme.darkText ? "text-[#181412]" : "comic-3d-header-white",
              )}
            >
              {profile.displayName}
            </p>
            <span
              className={cn(
                "comic-sticker rounded-[7px] px-1.5 py-0.5 font-mono font-extrabold text-[9px] uppercase tracking-[0.06em] leading-none",
                theme.sticker,
              )}
            >
              {profile.label}
            </span>
          </div>
          <p
            className={cn(
              "mt-1 font-semibold text-[11px] leading-snug",
              theme.darkText ? "text-[#181412]/85" : "text-white/95",
            )}
          >
            {profile.purpose}
          </p>
        </div>
      </div>

      <div className="bg-[#fffdf9] p-3">
        <p className="font-mono font-extrabold text-[9.5px] text-[#5c534c] uppercase tracking-[0.12em]">
          Ciri yang dicek
        </p>
        <ul className="mt-1.5 flex flex-wrap gap-1.5">
          {profile.mechanism.map((item) => (
            <li
              className="rounded-[7px] border-[1.5px] border-[#181412] bg-[#fcf6e8] px-2 py-0.5 font-bold text-[10px] text-[#181412]"
              key={item}
            >
              {item}
            </li>
          ))}
        </ul>

        {profile.caveat ? (
          <p className="mt-2.5 flex items-start gap-1.5 rounded-[9px] border-[1.5px] border-[#181412] bg-[#fff8dc] px-2.5 py-1.5 font-semibold text-[10.5px] text-[#181412] leading-snug">
            <ShieldAlert
              aria-hidden
              className="mt-0.5 size-3.5 shrink-0 text-[#f05a1a]"
            />
            <span>{profile.caveat}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function AgentInfoPopover({
  agent,
  children,
  align = "start",
  className,
  contentClassName,
  side = "right",
}: {
  agent: DetectorAgent;
  children: ReactNode;
  align?: "start" | "center" | "end";
  className?: string;
  contentClassName?: string;
  side?: "top" | "right" | "bottom" | "left";
}) {
  const profile = AGENT_REGISTRY[agent];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          aria-label={`Apa yang dilakukan ${profile.displayName}?`}
          className={cn(
            "group/info min-w-0 rounded-[10px] text-left outline-none transition-colors hover:bg-txt/[0.03] focus-visible:ring-2 focus-visible:ring-brand-strong",
            className,
          )}
          type="button"
        >
          {children}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align={align}
        className={cn(
          "w-72 border-0 bg-transparent p-0 shadow-none ring-0",
          contentClassName,
        )}
        side={side}
      >
        <AgentProfileDetails agent={agent} />
      </PopoverContent>
    </Popover>
  );
}

/** The small affordance that tells a reader the profile is clickable. */
export function AgentInfoHint({ className }: { className?: string }) {
  return (
    <Info
      aria-hidden
      className={cn(
        "size-3 shrink-0 text-dim transition-colors group-hover/info:text-brand-ink",
        className,
      )}
    />
  );
}
