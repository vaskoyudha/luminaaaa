import { CompanionChat } from "@/components/companion/companion-chat";
import { latestAgentRun } from "@/lib/agent/runs";
import { getSession } from "@/lib/auth/server-session";
import { getModule } from "@/lib/content/store";
import { isOrchestratorEnabled } from "@/lib/orchestrator/flag";

/**
 * The session read belongs to request time.
 *
 * A failed read is a signed-out visitor, not an error page: the message
 * checker is entirely local and must stay usable without an account.
 */
export async function CompanionWithSession({
  searchParams = Promise.resolve({}),
  agentPanel = false,
}: {
  searchParams?: Promise<{ panel?: string; modul?: string }>;
  agentPanel?: boolean;
} = {}) {
  const session = await getSession();
  const [{ panel, modul }, latestRun] = await Promise.all([
    searchParams,
    session
      ? latestAgentRun(session.id).catch(() => null)
      : Promise.resolve(null),
  ]);
  const module =
    modul && /^[1-9]\d?$/.test(modul)
      ? await getModule(Number(modul)).catch(() => null)
      : null;

  return (
    <CompanionChat
      session={session ? { nama: session.nama, email: session.email } : null}
      initialPanel={agentPanel || panel === "agen" ? "agen" : undefined}
      latestRun={latestRun}
      orchestrator={isOrchestratorEnabled()}
      initialModule={
        module?.content
          ? { no: module.metadata.no, title: module.metadata.nama }
          : undefined
      }
    />
  );
}
