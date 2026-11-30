/** @jest-environment node */
import { POST } from "@/app/api/companion/advise/route";

jest.mock("@/lib/server/request", () => ({
  ...jest.requireActual("@/lib/server/request"),
  limitAI: jest.fn().mockResolvedValue(null),
}));

const originalFetch = global.fetch;
const savedEnv = {
  LUMINA_LLM_URL: process.env.LUMINA_LLM_URL,
  LUMINA_LLM_MODEL: process.env.LUMINA_LLM_MODEL,
  LUMINA_LLM_KEY: process.env.LUMINA_LLM_KEY,
};

afterEach(() => {
  global.fetch = originalFetch;
  for (const [key, value] of Object.entries(savedEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe("POST /api/companion/advise", () => {
  it("returns grounded fallback recommendations when LLM env is unset", async () => {
    delete process.env.LUMINA_LLM_URL;
    delete process.env.LUMINA_LLM_MODEL;
    delete process.env.LUMINA_LLM_KEY;

    const req = new Request("http://localhost/api/companion/advise", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        question: "Bagaimana cara menghindari penipuan QRIS palsu di kasir?",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.source).toBe("fallback");
    expect(data.modelConfigured).toBe(false);
    expect(data.kit.modus.id).toBe("quishing-qris");
    expect(data.kit.specialists[0].id).toBe("qris");
    expect(data.kit.moduleLink.href).toBe("/belajar/11");
    expect(data.kit.simulationLink.href).toBe("/simulasi/L3-quishing-qris");
    expect(data.kit.reportChannels.length).toBeGreaterThanOrEqual(1);
  });

  it("uses the configured OpenAI-compatible LLM and parses structured JSON advice", async () => {
    process.env.LUMINA_LLM_URL = "https://llm.example/v1";
    process.env.LUMINA_LLM_MODEL = "o2a/deepseek-v4.1-flash-free";
    process.env.LUMINA_LLM_KEY = "test-key";

    const llmReply = {
      summary:
        "Ruru dan tim agen siap bantu! Pada modus quishing QRIS, pelaku menempel stiker QR palsu di atas QRIS asli agar pembayaran masuk ke rekening mereka.",
      watchouts: [
        "Stiker QR terlihat menempel miring atau menumpuk di atas akrilik asli.",
        "Nama merchant di layar konfirmasi tidak cocok dengan nama toko.",
        "QR mengarahkan ke halaman browser, bukan nominal pembayaran QRIS.",
      ],
      actionSteps: [
        "Selalu cek nama penerima sesuai prinsip PASTI sebelum menekan bayar.",
        "Raba tepi stiker QRIS dan tanyakan ke kasir bila terlihat ditempel ulang.",
        "Segera laporkan ke kasir dan IASC OJK jika terlanjur mentransfer.",
      ],
      specialistNotes: [
        {
          agentId: "qris",
          note: "Periksa kecocokan nama merchant dan lokasi kota sebelum konfirmasi PIN.",
        },
        {
          agentId: "link",
          note: "Tutup langsung browser jika QR justru membuka situs login.",
        },
      ],
    };

    const fetchMock = jest.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [
          {
            message: {
              content: `\`\`\`json\n${JSON.stringify(llmReply)}\n\`\`\``,
            },
          },
        ],
      }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const req = new Request("http://localhost/api/companion/advise", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        question: "Apa ciri penipuan QRIS palsu?",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.source).toBe("model");
    expect(data.modelConfigured).toBe(true);
    expect(data.advice.summary).toContain("Ruru dan tim agen");
    expect(data.advice.actionSteps).toHaveLength(3);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "https://llm.example/v1/chat/completions",
    );
  });

  it("rejects malformed request bodies with 400", async () => {
    const req = new Request("http://localhost/api/companion/advise", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ unexpected: true }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
