import { render, screen } from "@testing-library/react";
import { AGENT_SEQUENCE } from "@/components/companion/agents";
import { ScoreCard } from "@/components/companion/score-card";
import { scoreWithTrace } from "@/lib/scoring/score";

jest.mock("next/link", () => {
  const Link = ({
    children,
    href,
    ...rest
  }: React.ComponentProps<"a"> & { href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  );
  return { __esModule: true, default: Link };
});

const CLEAN =
  "Aku sudah transfer uang kas kelas kemarin sore, tolong dicatat ya.";
const SCAM =
  "Selamat! Anda menang undian. Kirim OTP dan transfer biaya admin Rp250.000 ke rekening 1234567890 sekarang.";

describe("ScoreCard · a clean message looks like a clean message", () => {
  it("says nothing matched instead of naming a scheme", () => {
    const { result, trace } = scoreWithTrace({ text: CLEAN });
    render(<ScoreCard result={result} trace={trace} />);

    expect(
      screen.getByText(/tidak ada pola penipuan yang cocok/i),
    ).toBeInTheDocument();
    expect(screen.getByText("Belum dikenali")).toBeInTheDocument();
    expect(screen.queryByText("Jual beli palsu")).not.toBeInTheDocument();
  });

  it("shows what was inspected and how much of it ran", () => {
    const { result, trace } = scoreWithTrace({ text: CLEAN });
    render(<ScoreCard result={result} trace={trace} />);

    expect(screen.getByText(/yang diperiksa/i)).toBeInTheDocument();
    expect(
      screen.getByText(
        new RegExp(
          `1 dari ${AGENT_SEQUENCE.length} agen benar-benar memeriksa`,
          "i",
        ),
      ),
    ).toBeInTheDocument();
  });

  it("carries its provenance", () => {
    const { result, trace } = scoreWithTrace({ text: CLEAN });
    render(<ScoreCard result={result} trace={trace} />);

    expect(screen.getByText(/deterministik/i)).toBeInTheDocument();
    expect(screen.getByText(/di perangkat/i)).toBeInTheDocument();
  });

  it("keeps only the verdict in compact mode", () => {
    const { result, trace } = scoreWithTrace({ text: SCAM });
    render(<ScoreCard result={result} trace={trace} compact />);

    expect(screen.getByTestId("score-card")).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Kenapa" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /yang perlu dilakukan/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /yang diperiksa/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Deterministik")).toBeInTheDocument();
    expect(screen.getByText("Skor dihitung di perangkat")).toBeInTheDocument();
  });

  it("offers no module or simulation for a message with no scheme", () => {
    const { result, trace } = scoreWithTrace({ text: CLEAN });
    render(<ScoreCard result={result} trace={trace} />);

    expect(
      screen.queryByRole("link", { name: /pelajari pola ini/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /coba simulasi/i }),
    ).not.toBeInTheDocument();
  });
});

describe("ScoreCard · consensus provenance", () => {
  it("shows consensus provenance and both scores", () => {
    const { result } = scoreWithTrace({ text: CLEAN });
    render(
      <ScoreCard
        result={{
          ...result,
          score: 78,
          risk: "tinggi",
          source: "consensus",
          baselineScore: 0,
          consensus: {
            pattern: "overpayment-refund",
            agents: ["marketplace", "qris"],
            pointSignals: ["Kelebihan transfer"],
          },
          signals: [
            {
              label: "Kelebihan transfer",
              weight: 0.5,
              evidence: "transfer berlebih",
              agent: "marketplace",
              source: "consensus",
            },
          ],
        }}
      />,
    );

    expect(
      screen.getByText(/Dinilai Lumina dari konsensus 2 agen/),
    ).toBeInTheDocument();
    expect(screen.getByText(/Engine 0/)).toBeInTheDocument();
    expect(
      screen.queryByText(/Tidak ada pola penipuan yang cocok/i),
    ).not.toBeInTheDocument();
  });

  it("renders a result without the new optional fields", () => {
    const { result, trace } = scoreWithTrace({ text: CLEAN });
    render(<ScoreCard result={result} trace={trace} />);

    expect(screen.queryByText(/Dinilai Lumina/)).not.toBeInTheDocument();
    expect(
      screen.getByText(/tidak ada pola penipuan yang cocok/i),
    ).toBeInTheDocument();
    expect(screen.getByText("Belum dikenali")).toBeInTheDocument();
  });
});

describe("ScoreCard · semantic second opinion", () => {
  const opinion = {
    score: 68,
    confidence: 0.8,
    rationale:
      "Pesan meminta dokumen identitas tanpa kanal resmi yang bisa diverifikasi.",
    signals: [
      {
        label: "Permintaan dokumen identitas",
        quote: "Aku sudah transfer uang kas kelas",
        mechanism: "identity-theft",
      },
    ],
    advice: ["Jangan unggah dokumen lewat chat."],
    model: "test-model",
    ms: 12,
    source: "model" as const,
  };

  it("shows both numbers and keeps the engine verdict", () => {
    const { result } = scoreWithTrace({ text: CLEAN });
    render(<ScoreCard result={{ ...result, semantic: opinion }} />);

    expect(screen.getAllByText("Opini kedua").length).toBeGreaterThan(0);
    expect(
      screen.getAllByText(
        (_content, element) =>
          element?.tagName === "P" &&
          element.textContent?.replace(/\s/g, "") === "68/100",
      ).length,
    ).toBe(2);
    expect(screen.getAllByText("Perlu ditinjau").length).toBeGreaterThan(0);
    expect(screen.getByText("Belum dikenali")).toBeInTheDocument();
    expect(screen.getByText(opinion.rationale)).toBeInTheDocument();
    expect(screen.getByText(/Skor engine tetap 0\/100/)).toBeInTheDocument();
    expect(
      screen.queryByText(/tidak ada pola penipuan yang cocok/i),
    ).not.toBeInTheDocument();
  });

  it("hides a second opinion that does not materially raise the score", () => {
    const { result } = scoreWithTrace({ text: CLEAN });
    render(
      <ScoreCard
        result={{
          ...result,
          semantic: { ...opinion, score: 5 },
        }}
      />,
    );

    expect(screen.queryByText("Opini kedua")).not.toBeInTheDocument();
    expect(screen.queryByText("Perlu ditinjau")).not.toBeInTheDocument();
  });
});
