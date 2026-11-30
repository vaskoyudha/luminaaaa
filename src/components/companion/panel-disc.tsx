"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const PANEL_DISC_OUTER = {
  sm: "size-6",
  md: "size-7",
  lg: "size-9",
} as const;

const PANEL_DISC_INNER = {
  sm: "size-4",
  md: "size-5",
  lg: "size-7",
} as const;

const PANEL_DISC_GLYPH = {
  sm: "size-2.5",
  md: "size-3",
  lg: "size-4",
} as const;

const PANEL_DISC_NUMBER = {
  sm: "text-[9.5px]",
  md: "text-[10.5px]",
  lg: "text-[13px]",
} as const;

type PanelDiscTone = "brand" | "warn" | "danger" | "muted";
type PanelDiscSize = "sm" | "md" | "lg";

const PANEL_DISC_OUTER_TONE: Record<PanelDiscTone, string> = {
  brand: "bg-brand-soft",
  danger: "bg-danger/15",
  warn: "bg-warn/15",
  muted: "bg-chip",
};

const PANEL_DISC_INNER_TONE: Record<PanelDiscTone, string> = {
  brand: "bg-brand text-white",
  danger: "bg-danger text-white",
  warn: "bg-warn text-white",
  muted: "bg-panel text-ink-mute",
};

/**
 * The panel's one icon language, mirroring the reference card headers: a pale
 * peach halo around a solid orange disc with a white glyph. No borders.
 * Numbers use the same disc, so a count reads as a glyph.
 */
function PanelDisc({
  size = "md",
  tone = "brand",
  className,
  children,
}: {
  size?: PanelDiscSize;
  tone?: PanelDiscTone;
  className?: string;
  children?: ReactNode;
}): ReactNode {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full",
        PANEL_DISC_OUTER[size],
        PANEL_DISC_OUTER_TONE[tone],
        className,
      )}
    >
      <span
        className={cn(
          "flex items-center justify-center rounded-full",
          PANEL_DISC_INNER[size],
          PANEL_DISC_INNER_TONE[tone],
        )}
      >
        {children}
      </span>
    </span>
  );
}

export function PanelIcon({
  icon: Icon,
  size = "md",
  tone = "brand",
  className,
  children,
}: {
  icon: LucideIcon;
  size?: PanelDiscSize;
  tone?: PanelDiscTone;
  className?: string;
  children?: ReactNode;
}): ReactNode {
  return (
    <span className="relative inline-flex shrink-0">
      <PanelDisc className={className} size={size} tone={tone}>
        <Icon className={PANEL_DISC_GLYPH[size]} strokeWidth={2.2} />
      </PanelDisc>
      {children}
    </span>
  );
}

/** A point index rendered in the panel's icon disc, no separate badge style. */
export function PanelNumber({
  value,
  size = "md",
  tone = "brand",
  className,
}: {
  value: number;
  size?: PanelDiscSize;
  tone?: PanelDiscTone;
  className?: string;
}): ReactNode {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full",
        PANEL_DISC_OUTER[size],
        PANEL_DISC_OUTER_TONE[tone],
        className,
      )}
    >
      <span
        className={cn(
          "flex items-center justify-center rounded-full",
          PANEL_DISC_INNER[size],
          PANEL_DISC_INNER_TONE[tone],
        )}
      >
        <span
          className={cn(
            "font-semibold tabular-nums leading-none",
            PANEL_DISC_NUMBER[size],
          )}
        >
          {value}
        </span>
      </span>
    </span>
  );
}
