import { runAgentLoop } from "@/lib/companion/agent-loop";
import type { AnswerRequest } from "@/lib/contracts/answer";
import type { ToolObservation } from "@/lib/contracts/loop";
import type { ToolCall } from "@/lib/contracts/tool";

function request(): AnswerRequest {
  return {
    lane: "tanya",
    question: "cek tautan https://example.com ini aman?",
    history: [],
    digest: null,
    modules: [],
    tactics: [],
    contentQuestion: false,
    attachmentContext: [],
    hasVerdict: false,
    observations: [],
    final: false,
  };
}

function linkCall(id = "call-1") {
  return {
    id,
    name: "check_link" as const,
    arguments: { url: "https://example.com" },
  };
}

function observation(callId: string): ToolObservation {
  return {
    name: "check_link",
    callId,
    arguments: { url: "https://example.com" },
    ok: true,
    result: {
      verdict: "Safe",
      score: 4,
      badReasons: [],
      goodReasons: ["Domain aktif"],
      incomplete: false,
      domain: "example.com",
    },
  };
}

function answer(
  text: string,
  toolCalls: ToolCall[] = [],
): {
  outcome: "model";
  text: string;
  toolCalls: ToolCall[];
} {
  return { outcome: "model", text, toolCalls };
}

describe("runAgentLoop", () => {
  it("makes one request when the model does not call a tool", async () => {
    const calls: AnswerRequest[] = [];
    const result = await runAgentLoop({
      request: request(),
      signal: new AbortController().signal,
      requestStep: async (input) => {
        calls.push(input);
        return answer("Halo.");
      },
      execute: async () => {
        throw new Error("must not execute");
      },
    });

    expect(result.outcome).toBe("model");
    expect(result.text).toBe("Halo.");
    expect(result.steps).toBe(1);
    expect(result.observations).toEqual([]);
    expect(calls[0]?.final).toBe(false);
  });

  it("feeds a link observation into the next request", async () => {
    const calls: AnswerRequest[] = [];
    let step = 0;
    const result = await runAgentLoop({
      request: request(),
      signal: new AbortController().signal,
      requestStep: async (input) => {
        calls.push(input);
        step += 1;
        return step === 1
          ? answer("", [linkCall()])
          : answer("Tautan ini tampak aman.");
      },
      execute: async (call) => ({
        kind: "observation",
        observation: observation(call.id),
      }),
    });

    expect(result.outcome).toBe("model");
    expect(result.text).toBe("Tautan ini tampak aman.");
    expect(result.steps).toBe(2);
    expect(result.observations).toHaveLength(1);
    expect(calls[1]?.observations[0]?.name).toBe("check_link");
    expect(calls[1]?.final).toBe(false);
  });

  it("ends on report_draft without a second model call", async () => {
    let requests = 0;
    const result = await runAgentLoop({
      request: { ...request(), hasVerdict: true },
      signal: new AbortController().signal,
      requestStep: async () => {
        requests += 1;
        return answer("Saya buka laporannya.", [
          { id: "report-1", name: "report_draft", arguments: {} },
        ]);
      },
      execute: async () => ({ kind: "terminal", terminal: "report" }),
    });

    expect(requests).toBe(1);
    expect(result.terminal).toBe("report");
    expect(result.text).toBe("Saya buka laporannya.");
  });

  it("stops at the step cap and withholds tools on the last request", async () => {
    const calls: AnswerRequest[] = [];
    const result = await runAgentLoop({
      request: request(),
      signal: new AbortController().signal,
      maxSteps: 3,
      requestStep: async (input) => {
        calls.push(input);
        return answer("", [linkCall(`call-${calls.length}`)]);
      },
      execute: async (call) => ({
        kind: "observation",
        observation: observation(call.id),
      }),
    });

    expect(calls).toHaveLength(3);
    expect(calls[2]?.final).toBe(true);
    expect(result.steps).toBe(3);
    expect(result.observations).toHaveLength(2);
    expect(result.ignored).toBe(1);
  });

  it("keeps a tool observation when the next step fails", async () => {
    let step = 0;
    const result = await runAgentLoop({
      request: request(),
      signal: new AbortController().signal,
      requestStep: async () => {
        step += 1;
        if (step === 1) return answer("Saya periksa dulu.", [linkCall()]);
        return { outcome: "failed", text: "", toolCalls: [] };
      },
      execute: async (call) => ({
        kind: "observation",
        observation: observation(call.id),
      }),
    });

    expect(result.outcome).toBe("failed");
    expect(result.text).toBe("Saya periksa dulu.");
    expect(result.observations).toHaveLength(1);
    expect(result.failed).toBe(true);
  });

  it("does not make a second request after an abort", async () => {
    const control = new AbortController();
    let requests = 0;
    const pending = runAgentLoop({
      request: request(),
      signal: control.signal,
      requestStep: async () => {
        requests += 1;
        return answer("", [linkCall()]);
      },
      execute: async (call) => {
        control.abort();
        return {
          kind: "observation",
          observation: observation(call.id),
        };
      },
    });

    const result = await pending;
    expect(requests).toBe(1);
    expect(result.outcome).toBe("timeout");
  });
});
