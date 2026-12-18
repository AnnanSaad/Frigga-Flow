
export interface ChangedFileInput {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  changes: number;
  patch?: string;
}

export interface InvestigationInput {
  incidentId: string;
  title: string;
  description: string;
  severity: string;
  service: string;
  repository?: string;
  commitHash?: string;
  evidence?: string[];
  changedFiles?: ChangedFileInput[];
}

export interface InvestigationResult {
  summary: string;
  hypotheses: {
    cause: string;
    reasoning: string;
    confidence: "low" | "medium";
  }[];
  recommendedChecks: string[];
  missingContext: string[];
  requiresHumanVerification: boolean;
}

const SOURCE_EXTENSIONS = [
  ".js", ".jsx", ".ts", ".tsx", ".py",
  ".go", ".java", ".cpp", ".c", ".cs",
  ".rb", ".php", ".rs", ".swift", ".kt"
];

const CONFIG_EXTENSIONS = [
  ".json", ".yaml", ".yml", ".toml",
  ".env", ".ini", ".conf"
];

const DOCUMENTATION_FILES = [
  "readme",
  "changelog",
  "license",
  "contributing",
  "code_of_conduct"
];

function classifyChangedFile(filename: string) {
  const lower = filename.toLowerCase();
  const basename = lower.split("/").pop() || lower;

  if (
    DOCUMENTATION_FILES.some(
      name => basename === name || basename.startsWith(`${name}.`)
    ) ||
    lower.endsWith(".md") ||
    lower.endsWith(".rst") ||
    lower.endsWith(".txt")
  ) {
    return "documentation";
  }

  if (
    lower.includes("/test/") ||
    lower.includes("/tests/") ||
    lower.includes("__tests__") ||
    /\.(test|spec)\.[a-z]+$/i.test(lower)
  ) {
    return "test";
  }

  if (
    lower.endsWith("package-lock.json") ||
    lower.endsWith("pnpm-lock.yaml") ||
    lower.endsWith("yarn.lock") ||
    lower.endsWith("poetry.lock") ||
    lower.endsWith("requirements.txt")
  ) {
    return "dependency";
  }

  if (
    CONFIG_EXTENSIONS.some(ext => lower.endsWith(ext)) ||
    lower.endsWith("dockerfile") ||
    lower.endsWith(".dockerignore")
  ) {
    return "configuration";
  }

  if (SOURCE_EXTENSIONS.some(ext => lower.endsWith(ext))) {
    return "source";
  }

  return "other";
}

export function investigateIncident(
  incident: InvestigationInput
): InvestigationResult {
  const text = [
    incident.title,
    incident.description,
    ...(incident.evidence || [])
  ].join(" ").toLowerCase();

  const hypotheses: InvestigationResult["hypotheses"] = [];
  const recommendedChecks: string[] = [];
  const missingContext: string[] = [];

  // Runtime signal analysis.
  if (text.includes("timeout") || text.includes("timed out")) {
    hypotheses.push({
      cause: "Slow dependency or request processing",
      reasoning:
        "Timeout evidence may indicate a slow database, external provider, network dependency or blocked request.",
      confidence: "medium"
    });

    recommendedChecks.push(
      "Inspect request duration and timeout logs.",
      "Check database and external provider response times.",
      "Review connection pool usage and pending requests."
    );
  }

  if (
    text.includes("latency") ||
    text.includes("slow") ||
    text.includes("response time")
  ) {
    hypotheses.push({
      cause: "Performance regression",
      reasoning:
        "Elevated response times may indicate inefficient processing, increased dependency latency or resource contention.",
      confidence: "medium"
    });

    recommendedChecks.push(
      "Compare latency across affected endpoints.",
      "Inspect CPU, memory and database query performance."
    );
  }

  if (
    text.includes("500") ||
    text.includes("internal server error") ||
    text.includes("5xx")
  ) {
    hypotheses.push({
      cause: "Backend service failure",
      reasoning:
        "Server-side errors suggest an unhandled exception, failing dependency or application-level error.",
      confidence: "medium"
    });

    recommendedChecks.push(
      "Inspect application error logs and stack traces.",
      "Check recent changes to the failing endpoint."
    );
  }

  if (
    text.includes("database") ||
    text.includes("mongo") ||
    text.includes("connection pool")
  ) {
    hypotheses.push({
      cause: "Database connectivity or resource exhaustion",
      reasoning:
        "Database-related evidence may indicate connection failures, exhausted pools or slow queries.",
      confidence: "medium"
    });

    recommendedChecks.push(
      "Inspect database connection health.",
      "Review slow queries and connection pool metrics."
    );
  }

  // GitHub changed-file classification.
  const changedFiles = incident.changedFiles || [];

  const sourceFiles = changedFiles.filter(
    file => classifyChangedFile(file.filename) === "source"
  );

  const configFiles = changedFiles.filter(
    file => classifyChangedFile(file.filename) === "configuration"
  );

  const dependencyFiles = changedFiles.filter(
    file => classifyChangedFile(file.filename) === "dependency"
  );

  const documentationFiles = changedFiles.filter(
    file => classifyChangedFile(file.filename) === "documentation"
  );

  const testFiles = changedFiles.filter(
    file => classifyChangedFile(file.filename) === "test"
  );

  const otherFiles = changedFiles.filter(
    file => classifyChangedFile(file.filename) === "other"
  );

  if (sourceFiles.length > 0) {
    const filenames = sourceFiles
      .map(file => file.filename)
      .join(", ");

    hypotheses.push({
      cause: "Potential issue in recently changed application code",
      reasoning:
        `The inspected commit modifies application source files: ${filenames}. ` +
        "These changes may be relevant, but the available diff does not establish causation.",
      confidence: "low"
    });

    recommendedChecks.push(
      `Review source-code changes in: ${filenames}.`,
      "Compare the changed code with the previous deployment.",
      "Trace the affected request path through the modified functions.",
      "Reproduce the incident against the previous and current versions."
    );
  }

  if (configFiles.length > 0) {
    recommendedChecks.push(
      `Review configuration changes: ${configFiles.map(file => file.filename).join(", ")}.`,
      "Compare environment variables, timeouts and service configuration with the previous deployment."
    );
  }

  if (dependencyFiles.length > 0) {
    recommendedChecks.push(
      `Review dependency changes: ${dependencyFiles.map(file => file.filename).join(", ")}.`,
      "Check dependency release notes and compatibility changes."
    );
  }

  if (
    documentationFiles.length > 0 &&
    sourceFiles.length === 0 &&
    configFiles.length === 0 &&
    dependencyFiles.length === 0
  ) {
    recommendedChecks.push(
      "The inspected commit contains documentation changes only; do not treat it as evidence of an application-code regression."
    );
  }

  if (testFiles.length > 0) {
    recommendedChecks.push(
      `Review changed tests: ${testFiles.map(file => file.filename).join(", ")}.`
    );
  }

  if (otherFiles.length > 0) {
    recommendedChecks.push(
      `Manually classify other changed files: ${otherFiles.map(file => file.filename).join(", ")}.`
    );
  }

  if (hypotheses.length === 0) {
    hypotheses.push({
      cause: "Insufficient evidence to identify a likely cause",
      reasoning:
        "The incident does not contain enough recognizable technical signals for automated classification.",
      confidence: "low"
    });

    recommendedChecks.push(
      "Collect application logs and stack traces.",
      "Capture request IDs, timestamps and affected endpoints.",
      "Collect service and dependency health metrics."
    );
  }

  if (!incident.commitHash) {
    missingContext.push("Deployment commit is missing.");
  }

  if (!incident.repository) {
    missingContext.push("Repository mapping is missing.");
  }

  if (!incident.evidence?.length) {
    missingContext.push("Runtime evidence is missing.");
  }

  if (!changedFiles.length) {
    missingContext.push("GitHub changed-file information is unavailable.");
  }

  if (
    incident.severity === "critical" ||
    incident.severity === "high"
  ) {
    recommendedChecks.unshift(
      "Prioritize impact assessment and verify service health."
    );
  }

  if (incident.commitHash) {
    recommendedChecks.push(
      `Inspect deployment commit ${incident.commitHash} and compare it with its parent.`
    );
  }

  const changeSummary = changedFiles.length
    ? `${changedFiles.length} changed file(s) inspected: ` +
      `${sourceFiles.length} source, ` +
      `${configFiles.length} configuration, ` +
      `${dependencyFiles.length} dependency, ` +
      `${documentationFiles.length} documentation, ` +
      `${testFiles.length} test, ` +
      `${otherFiles.length} other.`
    : "No GitHub changed-file information was available.";

  return {
    summary:
      `Automated investigation generated for ${incident.service}. ` +
      `${hypotheses.length} potential cause(s) identified. ` +
      changeSummary,
    hypotheses,
    recommendedChecks: [...new Set(recommendedChecks)],
    missingContext: [...new Set(missingContext)],
    requiresHumanVerification: true
  };
}
