
import type { GitHubFileChange } from "./githubIntelligence.js";

export interface CodeChangeFinding {
  filename: string;
  symbols: string[];
  matchedSignals: string[];
  addedLines: string[];
  removedLines: string[];
  reasoning: string;
  confidence: "low" | "medium";
}

type ChangedLine = {
  kind: "added" | "removed";
  text: string;
  newLineNumber?: number;
};

const SIGNAL_GROUPS: Record<string, string[]> = {
  timeout: [
    "timeout", "timed out", "abort", "deadline exceeded",
    "request cancelled", "cancellation"
  ],
  latency: [
    "latency", "slow", "performance", "duration",
    "response time", "bottleneck", "optimization"
  ],
  database: [
    "database", "mongodb", "mongoose", "mongo",
    "sql", "query", "connection pool", "db connection"
  ],
  network: [
    "fetch", "axios", "http request", "api request",
    "socket", "network", "endpoint", "http client"
  ],
  rendering: [
    "render", "component", "useeffect", "usestate",
    "state update", "react"
  ],
  error: [
    "error", "exception", "catch", "throw",
    "failed", "failure", "retry"
  ],
  memory: [
    "memory leak", "heap", "out of memory",
    "allocation", "garbage collection"
  ],
  authentication: [
    "authentication", "authorization", "token",
    "jwt", "permission", "credentials"
  ],
  concurrency: [
    "race condition", "deadlock", "concurrency",
    "parallel", "lock", "mutex"
  ]
};

const DECLARATION_PATTERNS = [
  /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/,
  /^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/,
  /^\s*(?:export\s+)?class\s+([A-Za-z_$][\w$]*)/,
  /^\s*(?:public|private|protected|static|async|\s)*\s*([A-Za-z_$][\w$]*)\s*\([^;]*\)\s*\{/,
  /^\s*([A-Za-z_$][\w$]*)\s*:\s*(?:async\s*)?\(/
];

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function containsKeyword(text: string, keyword: string): boolean {
  const normalizedText = ` ${normalize(text)} `;
  const normalizedKeyword = ` ${normalize(keyword)} `;

  return normalizedText.includes(normalizedKeyword);
}

function detectSignals(text: string): string[] {
  return Object.entries(SIGNAL_GROUPS)
    .filter(([, keywords]) =>
      keywords.some(keyword => containsKeyword(text, keyword))
    )
    .map(([signal]) => signal);
}

function extractChangedLines(patch: string): {
  added: string[];
  removed: string[];
  records: ChangedLine[];
} {
  const added: string[] = [];
  const removed: string[] = [];
  const records: ChangedLine[] = [];

  let newLineNumber: number | undefined;

  for (const line of patch.split("\n")) {
    if (line.startsWith("@@")) {
      const match = line.match(/\+(\d+)(?:,\d+)?/);
      newLineNumber = match ? Number(match[1]) : undefined;
      continue;
    }

    if (
      line.startsWith("+++") ||
      line.startsWith("---") ||
      line.startsWith("\\")
    ) {
      continue;
    }

    if (line.startsWith("+")) {
      const content = line.slice(1).trim();

      if (content) {
        added.push(content);
        records.push({
          kind: "added",
          text: content,
          newLineNumber
        });
      }

      if (newLineNumber !== undefined) newLineNumber++;
      continue;
    }

    if (line.startsWith("-")) {
      const content = line.slice(1).trim();

      if (content) {
        removed.push(content);
        records.push({
          kind: "removed",
          text: content
        });
      }

      continue;
    }

    if (newLineNumber !== undefined) newLineNumber++;
  }

  return {
    added: added.slice(0, 12),
    removed: removed.slice(0, 12),
    records
  };
}

function extractImports(changedText: string): string[] {
  const imports = new Set<string>();

  const patterns = [
    /(?:import|export)\s+.*?\s+from\s+["']([^"']+)["']/g,
    /require\(\s*["']([^"']+)["']\s*\)/g,
    /import\(\s*["']([^"']+)["']\s*\)/g
  ];

  for (const pattern of patterns) {
    for (const match of changedText.matchAll(pattern)) {
      if (match[1]) imports.add(match[1]);
    }
  }

  return [...imports].slice(0, 10);
}

function extractSymbols(source: string): string[] {
  const symbols = new Set<string>();

  for (const line of source.split("\n")) {
    for (const pattern of DECLARATION_PATTERNS) {
      const match = line.match(pattern);

      if (match?.[1]) {
        symbols.add(match[1]);
        break;
      }
    }
  }

  return [...symbols];
}

function findContainingSymbols(
  source: string,
  changedLines: ChangedLine[]
): string[] {
  const sourceLines = source.split("\n");
  const declarations: Array<{ line: number; name: string }> = [];

  sourceLines.forEach((line, index) => {
    for (const pattern of DECLARATION_PATTERNS) {
      const match = line.match(pattern);

      if (match?.[1]) {
        declarations.push({
          line: index + 1,
          name: match[1]
        });
        break;
      }
    }
  });

  const result = new Set<string>();

  for (const changed of changedLines) {
    if (changed.kind !== "added" || !changed.newLineNumber) continue;

    const containing = declarations
      .filter(item => item.line <= changed.newLineNumber!)
      .at(-1);

    if (containing) result.add(containing.name);
  }

  return [...result].slice(0, 12);
}

function classifyFile(filename: string): string {
  const path = filename.toLowerCase();

  if (/\.(test|spec)\.[^/]+$/.test(path)) return "test";
  if (/package(-lock)?\.json$|yarn\.lock$|pnpm-lock\.yaml$/.test(path)) {
    return "dependency";
  }
  if (/\.env|config|\.ya?ml$|\.toml$|\.ini$/.test(path)) {
    return "configuration";
  }
  if (/readme|\.md$|docs?\//.test(path)) return "documentation";
  if (/\.(js|jsx|ts|tsx|mjs|cjs|py|go|java|cpp|c|cs|rb|php|rs|vue|svelte)$/.test(path)) {
    return "source";
  }

  return "other";
}

export function analyzeCodeChanges(
  files: GitHubFileChange[],
  incidentText: string
): CodeChangeFinding[] {
  const incidentSignals = detectSignals(incidentText);
  const findings: CodeChangeFinding[] = [];

  for (const file of files) {
    if (
      file.sourceFetchStatus !== "fetched" ||
      !file.sourceContent ||
      !file.patch
    ) {
      continue;
    }

    const { added, removed, records } = extractChangedLines(file.patch);

    if (!added.length && !removed.length) continue;

    const changedText = records.map(item => item.text).join("\n");
    const sourceContent = file.sourceContent;
    const symbols = extractSymbols(sourceContent);
    const changedSymbols = findContainingSymbols(
      file.sourceContent,
      records
    );

    const imports = extractImports(changedText);
    const fileType = classifyFile(file.filename);

    const directSignals = detectSignals(changedText);

    const contextualSignals = detectSignals(
      changedSymbols
        .map(symbol => {
          const index = sourceContent.indexOf(symbol);
          return index >= 0
            ? sourceContent.slice(index, index + 1500)
            : "";
        })
        .join("\n")
    );

    const codeSignals = new Set([
      ...directSignals,
      ...contextualSignals
    ]);

    const matchedSignals = incidentSignals.filter(signal =>
      codeSignals.has(signal)
    );

    const hasDirectMatch = incidentSignals.some(signal =>
      directSignals.includes(signal)
    );

    const hasContextMatch = incidentSignals.some(signal =>
      contextualSignals.includes(signal)
    );

    const confidence: "low" | "medium" =
      matchedSignals.length > 0 ? "medium" : "low";

    const explanations: string[] = [
      `${file.filename} is classified as a ${fileType} file.`,
      `${added.length} added and ${removed.length} removed changed lines were inspected.`
    ];

    if (changedSymbols.length) {
      explanations.push(
        `Potentially affected function or method context: ${changedSymbols.join(", ")}.`
      );
    }

    if (imports.length) {
      explanations.push(
        `Imports or dependencies referenced in the diff: ${imports.join(", ")}.`
      );
    }

    if (matchedSignals.length) {
      explanations.push(
        `Runtime signals overlapping with changed code: ${matchedSignals.join(", ")}.`
      );
    } else {
      explanations.push(
        "No matching runtime signal was found in the changed code or identified function context."
      );
    }

    if (hasContextMatch && !hasDirectMatch) {
      explanations.push(
        "The signal was found in surrounding source context, not directly in the changed lines."
      );
    }

    explanations.push(
      "This is an investigative candidate, not proof of root cause. Manual verification is required."
    );

    findings.push({
      filename: file.filename,
      symbols: changedSymbols.length ? changedSymbols : symbols.slice(0, 12),
      matchedSignals,
      addedLines: added,
      removedLines: removed,
      reasoning: explanations.join(" "),
      confidence
    });
  }

  return findings;
}
