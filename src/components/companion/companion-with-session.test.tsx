jest.mock("@/lib/auth/server-session", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/agent/runs", () => ({
  latestAgentRun: jest.fn(async () => null),
}));
jest.mock("@/components/companion/companion-chat", () => ({
  CompanionChat: (props: {
    session: { nama: string } | null;
    initialPanel?: string;
  }) => (
    <div
      data-testid="chat"
      data-session={props.session?.nama ?? ""}
      data-panel={props.initialPanel ?? ""}
    />
  ),
}));

import { render, screen } from "@testing-library/react";
import { CompanionWithSession } from "@/components/companion/companion-with-session";
import { getSession } from "@/lib/auth/server-session";

describe("CompanionWithSession", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("passes the signed-in session to the chat", async () => {
    jest.mocked(getSession).mockResolvedValue({
      id: "user-1",
      nama: "Sari",
      email: "sari@example.com",
      created_at: "2026-01-01T00:00:00.000Z",
      exp: 1_900_000_000,
    });

    render(await CompanionWithSession());
    const chat = screen.getByTestId("chat");
    expect(chat).toHaveAttribute("data-session", "Sari");
  });

  it("renders signed out when there is no session", async () => {
    jest.mocked(getSession).mockResolvedValue(null);

    render(await CompanionWithSession());
    const chat = screen.getByTestId("chat");
    expect(chat).toHaveAttribute("data-session", "");
  });

  it("opens the agent panel from the query string", async () => {
    jest.mocked(getSession).mockResolvedValue(null);

    render(
      await CompanionWithSession({
        searchParams: Promise.resolve({ panel: "agen" }),
      }),
    );
    expect(screen.getByTestId("chat")).toHaveAttribute("data-panel", "agen");
  });
});
