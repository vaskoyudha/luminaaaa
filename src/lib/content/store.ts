import "server-only";
import { authDatabase } from "@/lib/auth/database";
import {
  ContentBundleSchema,
  LearningModuleSchema,
  type LearningSummary,
  SimulationSchema,
} from "@/lib/content/schema";
import rawBundle from "../../../content/competition.json";

type ParsedContentBundle = ReturnType<typeof ContentBundleSchema.parse>;

let cachedFallbackBundle: ParsedContentBundle | null = null;

function fallbackBundle(): ParsedContentBundle {
  if (!cachedFallbackBundle) {
    cachedFallbackBundle = ContentBundleSchema.parse(rawBundle);
  }
  return cachedFallbackBundle;
}

function hasConfiguredDatabase(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  return Boolean(url && !url.includes("REPLACE_ME"));
}

export async function listModules() {
  if (hasConfiguredDatabase()) {
    try {
      const { rows } = await authDatabase().query(
        "SELECT metadata, content FROM learning_modules ORDER BY no",
      );
      if (rows.length > 0) {
        return rows.map((row) => LearningModuleSchema.parse(row));
      }
    } catch {
      // Fall back to the bundled curriculum when PostgreSQL is unavailable.
    }
  }
  return [...fallbackBundle().modules].sort(
    (a, b) => a.metadata.no - b.metadata.no,
  );
}
export async function getModule(no: number) {
  if (hasConfiguredDatabase()) {
    try {
      const { rows } = await authDatabase().query(
        "SELECT metadata, content FROM learning_modules WHERE no = $1",
        [no],
      );
      return rows[0] ? LearningModuleSchema.parse(rows[0]) : null;
    } catch {
      // Fall back to the bundled curriculum when PostgreSQL is unavailable.
    }
  }
  return (
    fallbackBundle().modules.find((module) => module.metadata.no === no) ?? null
  );
}
export function moduleSummaries(
  modules: Awaited<ReturnType<typeof listModules>>,
): LearningSummary[] {
  return modules.map(({ metadata, content }) => ({
    ...metadata,
    ready: !!content,
    modulStatus: content ? "lengkap" : "segera",
    scenarioId: content?.scenarioId ?? null,
  }));
}
export async function listSimulations() {
  if (hasConfiguredDatabase()) {
    try {
      const { rows } = await authDatabase().query(
        "SELECT payload FROM simulation_scenarios ORDER BY id",
      );
      if (rows.length > 0) {
        return rows.map((row) => SimulationSchema.parse(row.payload));
      }
    } catch {
      // Fall back to the bundled simulations when PostgreSQL is unavailable.
    }
  }
  return [...fallbackBundle().simulations].sort((a, b) =>
    a.scenario.scenario.id.localeCompare(b.scenario.scenario.id),
  );
}
export async function getSimulation(id: string) {
  if (hasConfiguredDatabase()) {
    try {
      const { rows } = await authDatabase().query(
        "SELECT payload FROM simulation_scenarios WHERE id = $1",
        [id],
      );
      return rows[0] ? SimulationSchema.parse(rows[0].payload) : null;
    } catch {
      // Fall back to the bundled simulations when PostgreSQL is unavailable.
    }
  }
  return (
    fallbackBundle().simulations.find(
      (simulation) => simulation.scenario.scenario.id === id,
    ) ?? null
  );
}
