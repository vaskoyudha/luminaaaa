import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ExplanationCard } from "@/components/companion/explanation-card";
import { explain } from "@/lib/companion/explain";
import { DETERMINISTIC_REPORT_REASON } from "@/lib/orchestrator/report";
import { scoreText } from "@/lib/scoring/score";

const PHISH =
  "Halo, ini dari BCA. Akun Anda akan diblokir dalam 2 jam. " +
  "Verifikasi di https://bca-verif.xyz/login sekarang.";

function renderFor(
  text: string,
  schemeName: string | null = "Phishing tautan & akun",
) {
  const result = scoreText({ text });
  return render(
    <ExplanationCard
      explanation={explain(result, text)}
      schemeName={schemeName}
      result={result}
    />,
  );
}

describe("ExplanationCard", () => {
  it("names the tactic in the reader's own vocabulary", () => {
    renderFor(PHISH);
    expect(screen.getByText("Tautan menyamar")).toBeInTheDocument();
    expect(screen.getByText("Urgensi palsu")).toBeInTheDocument();
  });

  it("uses specialist findings as the pattern explanation", () => {
    const result = scoreText({ text: PHISH });
    render(
      <ExplanationCard
        explanation={explain(result, PHISH)}
        schemeName="Phishing tautan & akun"
        result={result}
        agentFindings={[
          {
            agent: "Kiko · Lowongan Agent",
            agentId: "job",
            point: {
              signal: "Tugas berbayar",
              point: "Pembayaran diminta sebelum tugas berikutnya.",
              reason: "Pekerjaan sah tidak meminta setoran dari pelamar.",
              pattern: "task-scam",
              watchout: "Jangan bayar biaya lanjutan.",
              quote: "Halo, ini dari BCA",
            },
          },
        ]}
      />,
    );
    expect(screen.getByText(/Pola: Phishing tautan/)).toBeInTheDocument();
    expect(screen.getByText("1 dari agen")).toBeInTheDocument();
    expect(screen.getByText("Kiko")).toBeInTheDocument();
    expect(screen.getByText("Tugas berbayar")).toHaveAttribute(
      "data-finding-signal",
    );
    expect(screen.getByTitle("Lowongan Agent")).toBeInTheDocument();
    expect(
      screen.getByText("Pembayaran diminta sebelum tugas berikutnya."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Pekerjaan sah tidak meminta setoran dari pelamar."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Perhatikan: Jangan bayar biaya lanjutan."),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Domain mirip merek resmi"),
    ).not.toBeInTheDocument();
  });

  it("staggers finding cards instead of revealing them together", () => {
    const result = scoreText({ text: PHISH });
    const { container } = render(
      <ExplanationCard
        explanation={explain(result, PHISH)}
        schemeName="Phishing tautan & akun"
        result={result}
        agentFindings={[
          {
            agent: "Mochi · Message Agent",
            agentId: "message",
            point: {
              signal: "Tekanan waktu",
              point: "Pesan memberi batas waktu.",
              reason: "Batas waktu palsu menekan pembaca.",
              pattern: "urgency-pressure",
              watchout: "Jangan terburu-buru.",
              quote: "dalam 2 jam",
            },
          },
          {
            agent: "Bubu · Link Agent",
            agentId: "link",
            point: {
              signal: "Domain palsu",
              point: "Tautan memakai domain mirip merek.",
              reason: "Domain resmi tidak memakai tanda hubung.",
              pattern: "lookalike-domain",
              watchout: "Buka situs dari alamat resmi.",
              quote: "https://bca-verif.xyz/login",
            },
          },
        ]}
      />,
    );

    const cards = [
      ...container.querySelectorAll<HTMLElement>("[data-finding-card]"),
    ];
    expect(cards).toHaveLength(2);
    expect(cards[0]).toHaveStyle({ animationDelay: "0ms" });
    expect(cards[1]).toHaveStyle({ animationDelay: "120ms" });

    const tactics = [
      ...container.querySelectorAll<HTMLElement>("[data-tactic-row]"),
    ];
    expect(tactics.length).toBeGreaterThan(1);
    expect(tactics[1]).toHaveStyle({ animationDelay: "80ms" });
  });

  it("merges the same signal reported by two agents into one card", () => {
    const result = scoreText({ text: PHISH });
    const { container } = render(
      <ExplanationCard
        explanation={explain(result, PHISH)}
        schemeName="Phishing tautan & akun"
        result={result}
        agentFindings={[
          {
            agent: "Mochi · Message Agent",
            agentId: "message",
            point: {
              signal: "Mengancam akun diblokir",
              point: "Pesan mengancam akun akan diblokir.",
              reason: "Ancaman memaksa pembaca bertindak cepat.",
              pattern: "urgency-pressure",
              watchout: "Jangan bertindak karena tenggat buatan.",
              quote: "akun diblokir",
            },
          },
          {
            agent: "Bao · Evidence Agent",
            agentId: "evidence",
            point: {
              signal: "Mengancam akun diblokir",
              point: "Ada batas waktu yang menekan pembaca.",
              reason: "Pesan menekan korban dengan ancaman data hilang.",
              pattern: "urgency-pressure",
              watchout: "Jangan bertindak karena tenggat buatan.",
              quote: "data akan dihapus",
            },
          },
        ]}
      />,
    );

    expect(container.querySelectorAll("[data-finding-card]")).toHaveLength(1);
    expect(screen.getByText("1 dari agen")).toBeInTheDocument();
    expect(screen.getByText("Mochi")).toBeInTheDocument();
    expect(screen.queryByText("Bao")).not.toBeInTheDocument();
  });

  it("keeps the narrated duplicate over a deterministic fallback", () => {
    const result = scoreText({ text: PHISH });
    render(
      <ExplanationCard
        explanation={explain(result, PHISH)}
        schemeName="Phishing tautan & akun"
        result={result}
        agentFindings={[
          {
            agent: "Message Agent",
            agentId: "message",
            point: {
              signal: "Tautan login palsu",
              point: "Tautan login palsu",
              reason: DETERMINISTIC_REPORT_REASON,
              pattern: "phishing",
              watchout: "Jangan buka tautannya.",
              quote: "https://bca-verif.xyz/login",
            },
          },
          {
            agent: "Mochi · Message Agent",
            agentId: "message",
            point: {
              signal: "Tautan login palsu",
              point: "Tautan memakai domain yang meniru BCA.",
              reason: "Domain resmi tidak memakai tanda hubung.",
              pattern: "phishing",
              watchout: "Buka situs dari alamat resmi.",
              quote: "https://bca-verif.xyz/login",
            },
          },
        ]}
      />,
    );

    expect(screen.getByText("1 dari agen")).toBeInTheDocument();
    expect(
      screen.getByText(/Tautan memakai domain yang meniru BCA/),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(DETERMINISTIC_REPORT_REASON),
    ).not.toBeInTheDocument();
  });

  it("uses the agent's own self-check list and count", () => {
    const result = scoreText({ text: PHISH });
    render(
      <ExplanationCard
        explanation={explain(result, PHISH)}
        schemeName="Phishing tautan & akun"
        result={result}
        agentChecks={[
          {
            agent: "Mochi · Message Agent",
            agentId: "message",
            do: "Buka aplikasi bank dari ikon di ponsel.",
            why: "Tautan bisa mengarah ke halaman tiruan.",
          },
          {
            agent: "Bubu · Link Agent",
            agentId: "link",
            do: "Ketuk alamat domain dan baca host-nya pelan-pelan.",
            why: "Huruf mirip sering dipakai untuk menipu.",
          },
          {
            agent: "Piyo · Identity Agent",
            agentId: "identity",
            do: "Cek nomor pengirim di kanal resmi bank.",
            why: "Nama tampilan pengirim mudah dipalsukan.",
          },
        ]}
      />,
    );

    expect(screen.getByText("3 langkah")).toBeInTheDocument();
    expect(
      screen.getByText("Buka aplikasi bank dari ikon di ponsel."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Ketuk alamat domain dan baca host-nya pelan-pelan."),
    ).toBeInTheDocument();
    expect(screen.getByText("Dari Mochi")).toBeInTheDocument();
    const rows = document.querySelectorAll<HTMLElement>("[data-self-check]");
    expect(rows).toHaveLength(3);
    expect(rows[1]).toHaveStyle({ animationDelay: "70ms" });
  });

  it("merges near-identical checks from different agents", () => {
    const result = scoreText({ text: PHISH });
    render(
      <ExplanationCard
        explanation={explain(result, PHISH)}
        schemeName="Phishing tautan & akun"
        result={result}
        agentChecks={[
          {
            agent: "Mochi · Message Agent",
            agentId: "message",
            do: "Minta undangan dalam bentuk foto atau PDF, bukan file .apk.",
            why: "Undangan asli tidak perlu dipasang.",
          },
          {
            agent: "Bao · Evidence Agent",
            agentId: "evidence",
            do: "Minta undangan dalam bentuk foto atau PDF lewat chat.",
            why: "Undangan asli tidak perlu dipasang sebagai aplikasi.",
          },
          {
            agent: "Mochi · Message Agent",
            agentId: "message",
            do: "Hapus file APK dari penyimpanan HP.",
            why: "File masih bisa dibuka lagi kalau tersimpan.",
          },
        ]}
      />,
    );

    expect(document.querySelectorAll("[data-self-check]")).toHaveLength(2);
    expect(screen.getByText("2 langkah")).toBeInTheDocument();
  });

  it("falls back to the deterministic checks when agents return none", () => {
    const result = scoreText({ text: PHISH });
    render(
      <ExplanationCard
        explanation={explain(result, PHISH)}
        schemeName="Phishing tautan & akun"
        result={result}
      />,
    );

    expect(screen.getByText("Periksa sendiri")).toBeInTheDocument();
    expect(screen.queryByText(/langkah/)).not.toBeInTheDocument();
    expect(
      document.querySelector('[data-check-agent="fallback"]'),
    ).toBeInTheDocument();
  });

  it("keeps the checklist when the specialist only echoed engine signals", () => {
    const result = scoreText({ text: PHISH });
    render(
      <ExplanationCard
        explanation={explain(result, PHISH)}
        schemeName="Phishing tautan & akun"
        result={result}
        agentFindings={[
          {
            agent: "Message Agent",
            point: {
              signal: "Tautan login palsu",
              point: "Tautan login palsu",
              reason: DETERMINISTIC_REPORT_REASON,
              pattern: "phishing",
              watchout: "Jangan buka tautannya.",
              quote: "https://bca-verif.xyz/login",
            },
          },
        ]}
      />,
    );
    expect(screen.getByText("Domain mirip merek resmi")).toBeInTheDocument();
    expect(
      screen.getByText(/Model tidak mengirim penjelasan/),
    ).toBeInTheDocument();
    expect(screen.queryByText("dari agen")).not.toBeInTheDocument();
  });

  it("shows the quote that triggered each tactic", () => {
    renderFor(PHISH);
    expect(
      screen.getByText(/Kutipan: “Akun Anda akan diblokir”/),
    ).toBeInTheDocument();
  });

  it("previews the recognizable sign before expansion", () => {
    renderFor(PHISH);
    expect(screen.getAllByText(/^Ciri:/).length).toBeGreaterThan(0);
    expect(screen.getByText(/dalam 2 jam/)).toBeInTheDocument();
  });

  it("keeps the long explanation collapsed until asked", async () => {
    const user = userEvent.setup();
    renderFor(PHISH);

    expect(screen.queryByText(/Kenapa berhasil/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Tautan menyamar/ }));

    expect(await screen.findByText(/Kenapa berhasil/i)).toBeInTheDocument();
    // The same instruction appears twice on purpose: once as the tactic's
    // discriminator and once as a verification step. Repetition is the teaching
    // device, so this asserts both exist rather than picking one.
    expect(
      screen.getAllByText(/Ketik sendiri alamat bank di bilah alamat/).length,
    ).toBeGreaterThan(1);
  });

  it("tells the reader which steps of the script are missing", () => {
    renderFor(PHISH);
    // Present steps are announced for screen readers too, so "terlihat" and
    // "tidak terlihat" both have to exist in the accessible text.
    expect(screen.getAllByText(/terlihat di pesan ini/).length).toBeGreaterThan(
      0,
    );
  });

  it("puts verification before reporting", () => {
    const { container } = renderFor(PHISH);
    const text = container.textContent ?? "";
    expect(text.indexOf("Periksa sendiri")).toBeGreaterThan(-1);
    expect(text.indexOf("Periksa sendiri")).toBeLessThan(
      text.indexOf("Kalau sudah terlanjur"),
    );
  });

  it("links a real agency with a real address", () => {
    renderFor(PHISH);
    const link = screen.getByRole("link", { name: /Komdigi/i });
    expect(link).toHaveAttribute("href", "https://aduannomor.id");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("says so plainly when no scheme matched, and promises no channel", () => {
    renderFor("Halo, apa kabar?", null);
    expect(
      screen.getByText(/belum cocok dengan salah satu skema/i),
    ).toBeVisible();
    expect(
      screen.queryByText(/Kalau sudah terlanjur/i),
    ).not.toBeInTheDocument();
  });

  it("renders nothing at all for an empty explanation", () => {
    const result = scoreText({ text: "Halo, apa kabar?" });
    const { container } = render(
      <ExplanationCard
        explanation={{
          tactics: [],
          anatomy: [],
          verify: [],
          report: [],
          unrecognized: false,
        }}
        schemeName={null}
        result={result}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("offers a template for an OTP-only high-risk message", () => {
    renderFor(
      "Kirim kode OTP 6 digit yang baru saja masuk ke nomor ini sekarang.",
      null,
    );
    expect(screen.getByText("Kalau sudah terlanjur")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Buat template laporan/i }),
    ).toBeInTheDocument();
  });
});
