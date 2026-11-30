import { z } from "zod";
import { CheckLinkArgsSchema } from "@/lib/contracts/tool";

/**
 * Bounded agent-loop contracts.
 *
 * This mirrors the part of Pi's agent loop that matters here: a tool call is
 * untrusted data, its result comes back as one typed observation, and the next
 * model request is rebuilt from those observations. The schemas are strict so a
 * model cannot smuggle a checked message, an evidence quote, a filename, or a
 * URL into a tool result.
 */

export const MAX_AGENT_STEPS = 3;
export const MAX_OBSERVATIONS = 2;

/**
 * A link scan is a public, deterministic verdict about one URL.
 *
 * The scanner's free-form reasons are capped and the URL is carried only in
 * `arguments`; there is no field for the message or attachment that mentioned
 * the link.
 */
const LinkObservationSchema = z
  .object({
    name: z.literal("check_link"),
    callId: z.string().min(1).max(100),
    arguments: CheckLinkArgsSchema,
    ok: z.boolean(),
    result: z
      .object({
        verdict: z.enum(["Safe", "Suspicious", "Risky"]).optional(),
        score: z.number().min(0).max(100).optional(),
        badReasons: z.array(z.string().max(240)).max(5).default([]),
        goodReasons: z.array(z.string().max(240)).max(5).default([]),
        incomplete: z.boolean().default(false),
        domain: z.string().max(255).nullable().optional(),
        error: z
          .enum([
            "rate-limited",
            "upstream-timeout",
            "upstream-invalid",
            "upstream-failed",
            "not-configured",
          ])
          .optional(),
        note: z.string().max(300).optional(),
      })
      .strict(),
  })
  .strict();

export const ToolObservationSchema = z.discriminatedUnion("name", [
  LinkObservationSchema,
]);

export type ToolObservation = z.infer<typeof ToolObservationSchema>;
