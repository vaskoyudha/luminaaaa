/**
 * One chat-completions boundary with an optional fallback model.
 *
 * The free models behind `LUMINA_LLM_URL` can return 429 while a different
 * model on the same endpoint is still available. Falling back only on quota
 * and upstream failures keeps a malformed request from being retried against a
 * second model, and keeps the primary model as the normal path.
 */

export interface LlmConfig {
  base: string;
  model: string;
  apiKey?: string;
  fallbackModel?: string;
}

/**
 * Reads the server-side OpenAI-compatible LLM configuration exclusively from
 * `process.env`. Credentials never enter client bundles or tracked files.
 */
export function getLlmConfig(): LlmConfig | null {
  const base = process.env.LUMINA_LLM_URL?.trim();
  const model = process.env.LUMINA_LLM_MODEL?.trim();
  if (!base || !model) return null;
  const apiKey = process.env.LUMINA_LLM_KEY?.trim() || undefined;
  const fallbackModel =
    process.env.LUMINA_LLM_FALLBACK_MODEL?.trim() || undefined;
  return { base, model, apiKey, fallbackModel };
}

export interface ChatFetchInput {
  base: string;
  apiKey?: string;
  model: string;
  fallbackModel?: string;
  /** Everything except `model` and `reasoning_effort`. */
  body: Record<string, unknown>;
  signal: AbortSignal;
}

function attempts(
  model: string,
  fallbackModel?: string,
): { model: string; effort?: string }[] {
  const configuredPrimaryEffort =
    process.env.LUMINA_LLM_REASONING_EFFORT?.trim() || undefined;
  const primary = {
    model,
    effort: configuredPrimaryEffort,
  };
  const fallback = fallbackModel?.trim();
  if (!fallback || fallback === model) return [primary];
  return [
    primary,
    {
      model: fallback,
      effort:
        process.env.LUMINA_LLM_FALLBACK_REASONING_EFFORT?.trim() || undefined,
    },
  ];
}

function retryable(status: number): boolean {
  return status === 429 || status >= 500;
}

export async function fetchChat({
  base,
  apiKey,
  model,
  fallbackModel,
  body,
  signal,
}: ChatFetchInput): Promise<Response> {
  const chain = attempts(model, fallbackModel);
  const endpoint = `${base.replace(/\/+$/, "")}/chat/completions`;
  const headers: Record<string, string> = {
    "content-type": "application/json",
    ...(apiKey ? { authorization: `Bearer ${apiKey}` } : {}),
  };
  let last: Response | null = null;

  for (const [index, attempt] of chain.entries()) {
    const payload = {
      ...body,
      model: attempt.model,
      ...(attempt.effort ? { reasoning_effort: attempt.effort } : {}),
    };
    let response = await fetch(endpoint, {
      method: "POST",
      signal,
      headers,
      body: JSON.stringify(payload),
    });

    /*
     * Some OpenAI-compatible gateways (including DeepSeek routes) reject an
     * explicit `reasoning_effort` parameter with HTTP 400. Retry that single
     * model once without `reasoning_effort` before giving up.
     */
    if (response.status === 400 && attempt.effort) {
      await response.body?.cancel();
      response = await fetch(endpoint, {
        method: "POST",
        signal,
        headers,
        body: JSON.stringify({ ...body, model: attempt.model }),
      });
    }

    if (response.ok || index === chain.length - 1) return response;
    if (!retryable(response.status)) return response;
    last = response;
    await response.body?.cancel();
  }

  return last as Response;
}
