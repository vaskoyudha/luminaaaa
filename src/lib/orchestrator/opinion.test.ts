import type { ScoreResult } from "@/lib/contracts/score";
import {
  makeSemanticOpinion,
  quoteInMessage,
} from "@/lib/orchestrator/opinion";

const baseline: ScoreResult = {
  score: 0,
  risk: "bersih",
  signals: [],
  modus: "tidak-dikenali",
  advice: [],
  relatedModule: null,
  hardOverride: false,
};

const message =
  "Kami dari tim verifikasi. Mohon unggah foto KTP dan halaman depan buku tabungan.";

function reply(content: unknown) {
  return jest.fn(async () => ({
    role: "assistant",
    content: JSON.stringify(content),
  }));
}

const valid = {
  score: 68,
  confidence: 0.82,
  rationale:
    "Pesan meminta dokumen identitas dan rekening tanpa kanal resmi yang bisa diverifikasi.",
  signals: [
    {
      label: "Permintaan dokumen identitas",
      quote: "unggah foto KTP dan halaman depan buku tabungan",
      mechanism: "identity-theft",
    },
  ],
  advice: ["Jangan unggah dokumen lewat tautan yang dikirim orang lain."],
};

describe("makeSemanticOpinion", () => {
  it("keeps a grounded opinion that raises an uncertain engine score", async () => {
    const opinion = await makeSemanticOpinion({
      message,
      baseline,
      chat: reply(valid),
      signal: new AbortController().signal,
      model: "test-model",
    });

    expect(opinion).toMatchObject({
      score: 68,
      confidence: 0.82,
      source: "model",
      model: "test-model",
    });
    expect(opinion?.signals[0]?.quote).toBe(valid.signals[0].quote);
  });

  it("drops signals whose quote is not in the message", async () => {
    const opinion = await makeSemanticOpinion({
      message,
      baseline,
      chat: reply({
        ...valid,
        signals: [
          {
            label: "Permintaan dokumen identitas",
            quote: "kirim foto KTP ke nomor ini",
          },
        ],
      }),
      signal: new AbortController().signal,
    });

    expect(opinion).toBeNull();
  });

  it("rejects a paraphrase with an ellipsis", async () => {
    const opinion = await makeSemanticOpinion({
      message,
      baseline,
      chat: reply({
        ...valid,
        signals: [
          {
            label: "Permintaan dokumen identitas",
            quote: "unggah foto KTP ... buku tabungan",
          },
        ],
      }),
      signal: new AbortController().signal,
    });

    expect(opinion).toBeNull();
  });

  it("does not lower or duplicate the engine score", async () => {
    const raised = await makeSemanticOpinion({
      message,
      baseline: { ...baseline, score: 30 },
      chat: reply({ ...valid, score: 34 }),
      signal: new AbortController().signal,
    });
    expect(raised).toBeNull();
  });

  it("does not call the model when the engine already found a pattern", async () => {
    const chat = reply(valid);
    const opinion = await makeSemanticOpinion({
      message,
      baseline: { ...baseline, score: 40, risk: "mencurigakan" },
      chat,
      signal: new AbortController().signal,
    });

    expect(opinion).toBeNull();
    expect(chat).not.toHaveBeenCalled();
  });

  it("filters advice that asks for a secret", async () => {
    const opinion = await makeSemanticOpinion({
      message,
      baseline,
      chat: reply({
        ...valid,
        advice: [
          "Kirim OTP ke petugas agar rekening aman.",
          "Hubungi bank lewat nomor resmi.",
        ],
      }),
      signal: new AbortController().signal,
    });

    expect(opinion?.advice).toEqual(["Hubungi bank lewat nomor resmi."]);
  });

  it("handles fenced JSON", async () => {
    const opinion = await makeSemanticOpinion({
      message,
      baseline,
      chat: jest.fn(async () => ({
        role: "assistant",
        content: `\`\`\`json\n${JSON.stringify(valid)}\n\`\`\``,
      })),
      signal: new AbortController().signal,
    });

    expect(opinion?.score).toBe(68);
  });
});

describe("quoteInMessage", () => {
  it("normalizes whitespace and quotes", () => {
    expect(
      quoteInMessage(
        message,
        "  unggah   foto KTP dan halaman depan buku tabungan ",
      ),
    ).toBe(true);
  });

  it("rejects a quote that is not literal", () => {
    expect(quoteInMessage(message, "kirim foto KTP")).toBe(false);
  });
});
