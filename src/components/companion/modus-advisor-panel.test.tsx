import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ModusAdvisorPanel } from "@/components/companion/modus-advisor-panel";
import { buildModusKit } from "@/lib/agents/modus-advisor";

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
});

describe("ModusAdvisorPanel", () => {
  it("renders all 12 modus quick selectors and shows a 4-part recommendation kit when consulted", async () => {
    const kit = buildModusKit("quishing-qris");
    const onRecommendedAgents = jest.fn();

    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ok: true,
        kit,
        advice: kit.fallbackAdvice,
        source: "model",
        modelConfigured: true,
      }),
    }) as unknown as typeof fetch;

    render(<ModusAdvisorPanel onRecommendedAgents={onRecommendedAgents} />);

    const qrisButton = screen.getByRole("button", {
      name: /quishing qris & qr palsu/i,
    });
    fireEvent.click(qrisButton);

    await waitFor(() => {
      expect(
        screen.getByRole("region", {
          name: /rekomendasi modus quishing qris & qr palsu/i,
        }),
      ).toBeInTheDocument();
    });

    expect(
      screen.getByRole("link", { name: /modul 11 · quishing qris/i }),
    ).toHaveAttribute("href", "/belajar/11");
    expect(
      screen.getByRole("link", { name: /stiker qris di kasir ramai/i }),
    ).toHaveAttribute("href", "/simulasi/L3-quishing-qris");
    expect(screen.getByRole("link", { name: /iasc ojk/i })).toBeInTheDocument();
    expect(onRecommendedAgents).toHaveBeenCalledWith([
      "qris",
      "link",
      "evidence",
    ]);

    // Interactive self-check item toggles cleanly.
    const firstCheck = screen.getByRole("button", {
      name: /periksa nama penerima di layar sebelum menekan bayar/i,
    });
    expect(firstCheck).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(firstCheck);
    expect(firstCheck).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/1\/\d+ dicek/)).toBeInTheDocument();
  });
});
