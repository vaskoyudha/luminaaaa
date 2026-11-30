import { CONTENT_FIXTURE } from "@/lib/content/fixtures";

jest.mock("@/lib/learning/actions", () => ({
  getAccountProgress: jest.fn(),
  submitQuiz: jest.fn(),
  submitSimulation: jest.fn(),
}));

import { fireEvent, render, screen, within } from "@testing-library/react";
import { SimulasiContent as SimulasiPage } from "@/app/(chat)/simulasi/page";
import { LevelPicker } from "@/components/simulasi/level-picker";
import { SimulasiHub } from "@/components/simulasi/simulasi-hub";
import { SimulasiSelectionProvider } from "@/components/simulasi/simulasi-selection-context";

// The page now lives under the shared workspace shell, whose session read pulls
// `next/server`; jsdom has no `Request`. The session is irrelevant to the
// rendered briefing, so stub it before the module graph loads.
jest.mock("@/lib/auth/server-session", () => ({
  getSession: jest.fn().mockResolvedValue(null),
}));

// `WorkspaceFrame` is a client shell; there is no Next router inside jsdom.
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    refresh: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
  }),
  usePathname: () => "/simulasi",
}));

describe("halaman misi simulasi", () => {
  it("menampilkan cerita fiktif, tiga babak, tiga akhir, dan seluruh 9 jalur misi yang hidup", async () => {
    render(await SimulasiPage());

    expect(
      screen.getByRole("heading", { level: 1, name: "Paket sebelum pulang" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/besok ulang tahun ibu/i)).toBeInTheDocument();
    expect(screen.getAllByText(/perkiraan 3–5 menit/i).length).toBeGreaterThan(
      0,
    );
    expect(
      screen.getAllByText(/tanpa menyerahkan kendali ponselmu/i).length,
    ).toBeGreaterThan(0);
    expect(screen.getByText(/3 kemungkinan akhir/i)).toBeInTheDocument();

    const status = screen.getByRole("region", { name: "Status simulasi" });
    expect(within(status).getAllByRole("listitem")).toHaveLength(3);
    expect(
      within(status).getByRole("timer", { name: /sisa waktu/i }),
    ).toBeInTheDocument();

    const chapters = screen.getByRole("region", { name: "Alur misi" });
    expect(within(chapters).getAllByRole("listitem")).toHaveLength(3);

    expect(
      screen.getByRole("link", { name: /mulai briefing/i }),
    ).toHaveAttribute("href", "/simulasi/L1-kurir-apk");

    // All nine missions are written now, so the level picker links to each of
    // them and no "Rencana" badge remains.
    const levels = screen.getByRole("region", { name: "Level simulasi" });
    const levelLinks = within(levels).getAllByRole("link");
    expect(levelLinks).toHaveLength(9);
    expect(levelLinks.map((link) => link.getAttribute("href"))).toEqual([
      "/simulasi/L1-kurir-apk",
      "/simulasi/L2-jual-beli-palsu",
      "/simulasi/L2-phishing-tautan",
      "/simulasi/L3-lowongan-berbayar",
      "/simulasi/L3-pinjol-fiktif",
      "/simulasi/L3-quishing-qris",
      "/simulasi/L4-fake-call",
      "/simulasi/L4-share-screen",
      "/simulasi/L5-investasi-kripto",
    ]);
    expect(screen.queryByText("Rencana")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: "Level lain" }),
    ).not.toBeInTheDocument();
  });

  it("memungkinkan pratinjau misi interaktif, sinkronisasi rail kanan, dan filter level", () => {
    const available = CONTENT_FIXTURE.simulations.map((item) => ({
      id: item.scenario.scenario.id,
      title: item.mission.title,
      note: `Level ${item.scenario.scenario.level} · ${item.mission.duration}`,
      href: `/simulasi/${item.scenario.scenario.id}`,
    }));

    render(
      <SimulasiSelectionProvider initialId="L1-kurir-apk">
        <SimulasiHub simulations={CONTENT_FIXTURE.simulations} />
        <LevelPicker available={available} planned={[]} />
      </SimulasiSelectionProvider>,
    );

    // Switch preview to the new L4 share-screen mission card.
    const shareScreenCard = screen.getByRole("button", {
      name: /layar yang diminta petugas/i,
    });
    fireEvent.click(shareScreenCard);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Layar yang diminta petugas",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /mulai briefing/i }),
    ).toHaveAttribute("href", "/simulasi/L4-share-screen");

    // Hovering a level in the right rail also updates the live hero preview.
    const qrisRailLink = screen.getByRole("link", {
      name: /stiker qris di kasir ramai/i,
    });
    fireEvent.mouseEnter(qrisRailLink);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Stiker QRIS di kasir ramai",
      }),
    ).toBeInTheDocument();

    // Filter to Level 4–5 (should keep 3 missions: L4-fake-call, L4-share-screen, L5-investasi-kripto).
    const highFilter = screen.getByRole("button", { name: /level 4–5/i });
    fireEvent.click(highFilter);

    expect(
      screen.getByRole("button", {
        name: /sinyal cuan yang tak bisa ditarik/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /stiker qris di kasir ramai/i }),
    ).not.toBeInTheDocument();
  });
});

jest.mock("next/server", () => ({
  connection: jest.fn().mockResolvedValue(undefined),
}));
jest.mock("@/lib/content/store", () => ({
  listModules: jest.fn(async () => CONTENT_FIXTURE.modules),
  listSimulations: jest.fn(async () => CONTENT_FIXTURE.simulations),
  moduleSummaries: jest.fn((modules) =>
    modules.map((m: (typeof CONTENT_FIXTURE.modules)[number]) => ({
      ...m.metadata,
      ready: !!m.content,
    })),
  ),
}));
