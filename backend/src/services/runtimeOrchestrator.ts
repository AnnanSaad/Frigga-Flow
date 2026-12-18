
import Incident from "../models/Incident.js";
import Task from "../models/Task.js";
import Activity from "../models/Activity.js";

import { enrichRuntimeContext } from "./contextIntelligence.js";
import { investigateIncident } from "./investigationEngine.js";
import { inspectGitHubCommit } from "./githubIntelligence.js";
import { analyzeCodeChanges } from "./codeChangeAnalyzer.js";

interface RuntimeEvent {
  incidentId: string;
  title: string;
  description: string;
  severity?: "low" | "medium" | "high" | "critical";
  service: string;
  environment?: string;
  repository?: string;
  commitHash?: string;
  evidence?: string[];
  source?: string;
}

export async function processRuntimeEvent(event: RuntimeEvent) {
  // 1. Prevent duplicate events.
  const existing = await Incident.findOne({
    incidentId: event.incidentId
  });

  if (existing) {
    return {
      duplicate: true,
      incident: existing,
      task: null,
      message: "This runtime event has already been processed."
    };
  }

  // 2. Enrich runtime context.
  const context = await enrichRuntimeContext(event);

  // 3. Inspect the actual deployment commit on GitHub.
  const githubContext = await inspectGitHubCommit(
    context.repository,
    event.commitHash || ""
  );

  // 4. Correlate changed code with the runtime incident.
  const incidentText = [
    event.title,
    event.description,
    event.service,
    ...(event.evidence || [])
  ].join(" ");

  const codeFindings = analyzeCodeChanges(
    githubContext.files,
    incidentText
  );

  // Include findings in the persisted GitHub context.
  const enrichedGitHubContext = {
    ...githubContext,
    codeFindings
  };

  // 5. Create incident.
  const incident = await Incident.create({
    incidentId: event.incidentId,
    title: event.title,
    description: event.description,
    severity: event.severity || "medium",
    service: event.service,
    environment: event.environment || "production",
    repository: context.repository || "Unmapped",
    commitHash: event.commitHash || "",
    evidence: event.evidence || [],
    mappingConfidence: context.mappingConfidence,
    status: "investigating"
  });

  // 6. Prepare runtime and GitHub evidence.
  const githubEvidence = githubContext.files.flatMap((file) => [
    `Changed file: ${file.filename} (${file.status})`,
    `Changes: +${file.additions} / -${file.deletions}`,
    ...(file.patch ? [`Commit diff:\n${file.patch}`] : [])
  ]);

  const codeEvidence = codeFindings.map(
    finding =>
      `Code correlation: ${finding.filename} | ` +
      `Signals: ${finding.matchedSignals.join(", ") || "None"} | ` +
      `Confidence: ${finding.confidence}`
  );

  const combinedEvidence = [
    ...(event.evidence || []),
    ...githubEvidence,
    ...codeEvidence
  ];

  // 7. Generate investigation using available evidence.
  const investigation = investigateIncident({
    incidentId: event.incidentId,
    title: event.title,
    description: event.description,
    severity: event.severity || "medium",
    service: event.service,
    repository: context.repository,
    commitHash: event.commitHash,
    evidence: combinedEvidence,
    changedFiles: githubContext.files
  });

  const allWarnings = [
    ...new Set([
      ...context.warnings,
      ...githubContext.warnings,
      ...investigation.missingContext
    ])
  ];

  // 8. Build readable investigation handoff.
  const investigationPlan = [
    "FRIGGA FLOW AUTOMATED INVESTIGATION",
    "",
    `Incident: ${event.incidentId}`,
    `Service: ${event.service}`,
    `Repository: ${context.repository || "Not mapped"}`,
    `Deployment commit: ${event.commitHash || "Not provided"}`,
    "",
    "GITHUB COMMIT INSPECTION",
    githubContext.available
      ? `Commit: ${githubContext.commitHash}`
      : "Commit inspection unavailable.",
    `Commit message: ${githubContext.commitMessage || "Not available"}`,
    `Commit URL: ${githubContext.commitUrl || "Not available"}`,
    "",
    "CHANGED FILES",
    ...(githubContext.files.length
      ? githubContext.files.map(
          file =>
            `${file.filename} | ${file.status} | ` +
            `+${file.additions} / -${file.deletions}`
        )
      : ["No changed-file information available."]),
    "",
    "SOURCE CODE RETRIEVAL",
    ...githubContext.files
      .filter(file => file.sourceFetchStatus === "fetched")
      .map(file =>
        `${file.filename} | Source retrieved successfully | ` +
        `${Buffer.byteLength(file.sourceContent || "", "utf8")} bytes`
      ),
    ...(githubContext.files.some(
      file => file.sourceFetchStatus === "fetched"
    )
      ? []
      : ["No source-code contents were retrieved."]),
    "",
    "CODE CHANGE CORRELATION",
    ...(codeFindings.length
      ? codeFindings.flatMap((finding, index) => [
          `${index + 1}. ${finding.filename}`,
          `Matched signals: ${finding.matchedSignals.join(", ") || "None"}`,
          `Related symbols: ${finding.symbols.join(", ") || "Not identified"}`,
          `Confidence: ${finding.confidence}`,
          `Reasoning: ${finding.reasoning}`,
          "Added lines:",
          ...(finding.addedLines.length
            ? finding.addedLines.map(line => `+ ${line}`)
            : ["No added lines captured."]),
          "Removed lines:",
          ...(finding.removedLines.length
            ? finding.removedLines.map(line => `- ${line}`)
            : ["No removed lines captured."]),
          ""
        ])
      : ["No code-change correlations identified."]),
    "INVESTIGATION SUMMARY",
    investigation.summary,
    "",
    "POTENTIAL ROOT CAUSES",
    ...investigation.hypotheses.map(
      (item, index) =>
        `${index + 1}. ${item.cause}\n` +
        `Reasoning: ${item.reasoning}\n` +
        `Confidence: ${item.confidence}`
    ),
    "",
    "RECOMMENDED CHECKS",
    ...investigation.recommendedChecks.map(
      (check, index) => `${index + 1}. ${check}`
    ),
    "",
    "RUNTIME EVIDENCE",
    ...(event.evidence?.length
      ? event.evidence.map(item => `- ${item}`)
      : ["No runtime evidence provided."]),
    "",
    "GITHUB INSPECTION WARNINGS",
    ...(githubContext.warnings.length
      ? githubContext.warnings
      : ["No GitHub inspection warnings."]),
    "",
    "CONTEXT WARNINGS",
    ...(allWarnings.length ? allWarnings : ["No context warnings."]),
    "",
    "VERIFICATION",
    "Code correlations are investigative candidates, not confirmed root causes.",
    "Human verification is required before code changes.",
    "No code changes, merges or deployments are performed automatically."
  ].join("\n");

  // 9. Create task with structured investigation and GitHub data.
  const task = await Task.create({
    incident: incident._id,
    title: `Investigate: ${event.title}`,
    description: investigationPlan,
    investigation: {
      summary: investigation.summary,
      hypotheses: investigation.hypotheses,
      recommendedChecks: investigation.recommendedChecks,
      missingContext: allWarnings,
      evidence: event.evidence || [],
      requiresHumanVerification:
        investigation.requiresHumanVerification
    },
    githubContext: enrichedGitHubContext,
    status: "pending_approval",
    adapter: "CodeZero-ready (simulated)"
  });

  // 10. Record activity.
  await Activity.create({
    action: "automated_investigation_generated",
    entityType: "incident",
    entityId: String(incident._id),
    message:
      `Automated investigation generated for ${event.incidentId}.`,
    metadata: {
      source: event.source || "runtime-webhook",
      warnings: allWarnings,
      mappingConfidence: context.mappingConfidence,
      githubInspectionAvailable: githubContext.available,
      changedFiles: githubContext.files.length,
      sourceFilesFetched: githubContext.files.filter(
        file => file.sourceFetchStatus === "fetched"
      ).length,
      codeFindings: codeFindings.length,
      matchedCodeSignals: [
        ...new Set(codeFindings.flatMap(
          finding => finding.matchedSignals
        ))
      ],
      hypotheses: investigation.hypotheses.length,
      recommendedChecks: investigation.recommendedChecks.length,
      requiresHumanVerification:
        investigation.requiresHumanVerification
    }
  });

  return {
    duplicate: false,
    incident,
    task,
    context,
    githubContext: enrichedGitHubContext,
    investigation,
    codeFindings,
    message:
      "Runtime event processed with GitHub source inspection and code-change correlation."
  };
}
