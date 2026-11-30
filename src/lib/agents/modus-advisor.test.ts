import {
  buildModusKit,
  matchModusFromText,
  modusesForAgent,
} from "@/lib/agents/modus-advisor";
import { MODUS } from "@/lib/modus";

describe("modus-advisor", () => {
  it("matches Indonesian questions across diverse scam moduses", () => {
    expect(
      matchModusFromText(
        "Bagaimana cara menghindari stiker QRIS palsu di kasir?",
      )?.id,
    ).toBe("quishing-qris");
    expect(
      matchModusFromText(
        "Apa bahaya CS bank palsu yang minta share screen AnyDesk?",
      )?.id,
    ).toBe("social-engineering");
    expect(
      matchModusFromText("Ciri penipuan undangan nikah file apk di WhatsApp")
        ?.id,
    ).toBe("apk-whatsapp");
    expect(
      matchModusFromText(
        "Kenapa penipuan jual beli online selalu minta DP di luar rekber?",
      )?.id,
    ).toBe("jual-beli-palsu");
    expect(
      matchModusFromText(
        "Bagaimana mengenali investasi kripto bodong untung pasti?",
      )?.id,
    ).toBe("investasi-bodong");
    expect(
      matchModusFromText(
        "Tolong kasih tips menghadapi pinjol ilegal sebar data",
      )?.id,
    ).toBe("pinjol-fiktif");
    expect(
      matchModusFromText(
        "Penipuan lowongan kerja sampingan tugas like subscribe",
      )?.id,
    ).toBe("lowongan-tugas-berbayar");
    expect(
      matchModusFromText("Cara menghindari love scam dan pemerasan video call")
        ?.id,
    ).toBe("love-scam");
    expect(matchModusFromText("Halo selamat pagi")).toBeNull();
  });

  it("builds a complete grounded 4-part kit for every one of the 12 moduses", () => {
    for (const modus of MODUS) {
      const kit = buildModusKit(modus.id);
      expect(kit.modus.id).toBe(modus.id);
      expect(kit.modus.isGeneral).toBe(false);
      expect(kit.specialists.length).toBeGreaterThanOrEqual(2);
      expect(kit.preventionSteps.length).toBeGreaterThanOrEqual(2);
      expect(kit.moduleLink?.href).toBe(`/belajar/${modus.no}`);
      expect(kit.reportChannels.length).toBeGreaterThanOrEqual(1);
      expect(kit.reportChannels[0]?.contacts.length).toBeGreaterThanOrEqual(1);
      expect(kit.fallbackAdvice.summary.length).toBeGreaterThan(20);

      if (modus.scenarioId) {
        expect(kit.simulationLink?.href).toBe(`/simulasi/${modus.scenarioId}`);
      } else {
        expect(kit.simulationLink).toBeNull();
      }
    }
  });

  it("returns handled moduses for every specialist agent", () => {
    expect(modusesForAgent("qris").map((m) => m.id)).toContain("quishing-qris");
    expect(modusesForAgent("marketplace").map((m) => m.id)).toContain(
      "jual-beli-palsu",
    );
    expect(modusesForAgent("job").map((m) => m.id)).toContain(
      "lowongan-tugas-berbayar",
    );
    expect(modusesForAgent("link").map((m) => m.id)).toContain(
      "phishing-tautan",
    );
  });
});
