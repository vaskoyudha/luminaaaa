import { z } from "zod";

/**
 * The second opinion is evidence, not a verdict. It never replaces the engine
 * score; it is attached so the reader can see that an independent reading found
 * a pattern the rules missed.
 *
 * Every signal must carry a verbatim quote. The quote is the anti-hallucination
 * check: a claim the message does not contain is dropped before it can reach
 * the panel.
 */
export const SemanticSignalSchema = z
  .object({
    label: z.string().trim().min(3).max(160),
    quote: z.string().trim().min(3).max(240),
    mechanism: z.string().trim().min(2).max(80).optional(),
  })
  .strict();

export type SemanticSignal = z.infer<typeof SemanticSignalSchema>;

export const SemanticOpinionSchema = z
  .object({
    score: z.number().int().min(0).max(100),
    confidence: z.number().min(0).max(1),
    rationale: z.string().trim().min(3).max(600),
    signals: z.array(SemanticSignalSchema).min(1).max(5),
    advice: z.array(z.string().trim().min(3).max(240)).max(3).default([]),
    model: z.string().trim().min(1).max(120),
    ms: z.number().int().min(0),
    source: z.literal("model"),
  })
  .strict();

export type SemanticOpinion = z.infer<typeof SemanticOpinionSchema>;

/**
 * The only rule for showing a second opinion: it must be grounded, confident,
 * and materially higher than the engine. A low-confidence or near-identical
 * opinion is noise, not a review.
 */
export function shouldShowSecondOpinion(result: {
  score: number;
  semantic?: SemanticOpinion | null;
}): boolean {
  const opinion = result.semantic;
  if (!opinion) return false;
  if (opinion.confidence < 0.35) return false;
  if (opinion.score < 40) return false;
  return opinion.score >= result.score + 10;
}
