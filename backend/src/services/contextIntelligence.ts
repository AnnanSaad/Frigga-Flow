
import RepositoryMapping from "../models/RepositoryMapping.js";

interface RuntimeEvent {
  service: string;
  repository?: string;
  commitHash?: string;
  evidence?: string[];
}

export async function enrichRuntimeContext(event: RuntimeEvent) {
  const mapping = await RepositoryMapping.findOne({
    service: event.service,
    active: true
  });

  const repository = mapping?.repository || event.repository || "";

  const warnings: string[] = [];

  if (!mapping && !event.repository) {
    warnings.push("No repository mapping found for this service.");
  }

  if (!event.commitHash) {
    warnings.push("Deployment commit is missing.");
  }

  if (!event.evidence?.length) {
    warnings.push("Runtime evidence is missing.");
  }

  return {
    repository,
    defaultBranch: mapping?.defaultBranch || "main",
    mappingConfidence: mapping ? 0.98 : repository ? 0.65 : 0,
    warnings,
    contextComplete: warnings.length === 0
  };
}
