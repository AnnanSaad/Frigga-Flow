
export interface GitHubFileChange {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  changes: number;
  patch?: string;
  sourceContent?: string;
  sourceFetchStatus?: "fetched" | "skipped" | "failed";
}

export interface GitHubCommitContext {
  available: boolean;
  repository: string;
  commitHash: string;
  commitMessage?: string;
  commitUrl?: string;
  author?: string;
  committedAt?: string;
  files: GitHubFileChange[];
  warnings: string[];
}

interface GitHubCommitResponse {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author?: {
      name?: string;
      date?: string;
    };
  };
  files?: Array<{
    filename: string;
    status: string;
    additions: number;
    deletions: number;
    changes: number;
    patch?: string;
  }>;
}

const SOURCE_EXTENSIONS = [
  ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs",
  ".py", ".go", ".java", ".cpp", ".c", ".h",
  ".hpp", ".cs", ".rb", ".php", ".rs", ".swift",
  ".kt", ".kts", ".scala", ".vue", ".svelte"
];

const MAX_SOURCE_FILES = 8;
const MAX_FILE_BYTES = 200 * 1024;
const MAX_TOTAL_BYTES = 500 * 1024;

function parseRepository(repository: string) {
  const cleaned = repository
    .trim()
    .replace(/^https?:\/\/github\.com\//i, "")
    .replace(/\.git$/i, "")
    .replace(/\/+$/, "");

  const parts = cleaned.split("/");

  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    throw new Error(
      "Invalid GitHub repository format. Expected owner/repository."
    );
  }

  return {
    owner: parts[0],
    repo: parts[1]
  };
}

function isSourceFile(filename: string) {
  const lower = filename.toLowerCase();

  return SOURCE_EXTENSIONS.some(extension =>
    lower.endsWith(extension)
  );
}

function encodeGitHubPath(filename: string) {
  return filename
    .split("/")
    .map(segment => encodeURIComponent(segment))
    .join("/");
}

async function fetchSourceFile(
  owner: string,
  repo: string,
  commitHash: string,
  filename: string,
  headers: Record<string, string>,
  remainingBytes: number
): Promise<{
  content?: string;
  status: "fetched" | "skipped" | "failed";
  warning?: string;
}> {
  if (!isSourceFile(filename)) {
    return { status: "skipped" };
  }

  if (filename.split("/").includes("..")) {
    return {
      status: "failed",
      warning: `Rejected unsafe GitHub file path: ${filename}`
    };
  }

  if (remainingBytes <= 0) {
    return {
      status: "skipped",
      warning: `Source content budget exhausted before fetching ${filename}.`
    };
  }

  const url =
    `https://raw.githubusercontent.com/${encodeURIComponent(owner)}` +
    `/${encodeURIComponent(repo)}/${encodeURIComponent(commitHash)}/` +
    encodeGitHubPath(filename);

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "User-Agent": headers["User-Agent"]
      },
      signal: AbortSignal.timeout(8000)
    });

    if (!response.ok) {
      return {
        status: "failed",
        warning:
          `Could not fetch source file ${filename}: HTTP ${response.status}.`
      };
    }

    const declaredLength = Number(
      response.headers.get("content-length") || 0
    );

    if (
      declaredLength > MAX_FILE_BYTES ||
      declaredLength > remainingBytes
    ) {
      return {
        status: "skipped",
        warning: `Skipped ${filename}: source file exceeds the configured size limit.`
      };
    }

    const content = await response.text();
    const actualBytes = Buffer.byteLength(content, "utf8");

    if (
      actualBytes > MAX_FILE_BYTES ||
      actualBytes > remainingBytes
    ) {
      return {
        status: "skipped",
        warning: `Skipped ${filename}: downloaded content exceeds the configured size limit.`
      };
    }

    return {
      content,
      status: "fetched"
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error";

    return {
      status: "failed",
      warning: `Source retrieval failed for ${filename}: ${message}`
    };
  }
}

export async function inspectGitHubCommit(
  repository: string,
  commitHash: string
): Promise<GitHubCommitContext> {
  const warnings: string[] = [];

  const result: GitHubCommitContext = {
    available: false,
    repository,
    commitHash,
    files: [],
    warnings
  };

  if (!repository || repository === "Unmapped") {
    warnings.push("GitHub inspection skipped: repository is not mapped.");
    return result;
  }

  if (!commitHash) {
    warnings.push("GitHub inspection skipped: deployment commit is missing.");
    return result;
  }

  try {
    const { owner, repo } = parseRepository(repository);

    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "Frigga-Flow"
    };

    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const url =
      `https://api.github.com/repos/${encodeURIComponent(owner)}` +
      `/${encodeURIComponent(repo)}/commits/${encodeURIComponent(commitHash)}`;

    const response = await fetch(url, {
      method: "GET",
      headers,
      signal: AbortSignal.timeout(12000)
    });

    if (!response.ok) {
      if (response.status === 404) {
        warnings.push(
          "GitHub commit not found. Verify the repository and deployment SHA."
        );
      } else if (response.status === 403 || response.status === 429) {
        warnings.push(
          "GitHub API rate limit or access restriction reached."
        );
      } else {
        warnings.push(
          `GitHub API request failed with status ${response.status}.`
        );
      }

      return result;
    }

    const data = (await response.json()) as GitHubCommitResponse;

    result.available = true;
    result.commitHash = data.sha;
    result.commitMessage = data.commit.message;
    result.commitUrl = data.html_url;
    result.author = data.commit.author?.name;
    result.committedAt = data.commit.author?.date;

    result.files = (data.files || []).slice(0, 20).map(file => ({
      filename: file.filename,
      status: file.status,
      additions: file.additions,
      deletions: file.deletions,
      changes: file.changes,
      patch: file.patch?.slice(0, 6000)
    }));

    if (!data.files?.length) {
      warnings.push(
        "GitHub returned no file changes for this commit."
      );
      return result;
    }

    if (data.files.length > 20) {
      warnings.push(
        "Only the first 20 changed files are included in the investigation."
      );
    }

    // Fetch actual source files from the exact inspected commit.
    const sourceCandidates = result.files.filter(
      file =>
        file.status !== "removed" &&
        isSourceFile(file.filename)
    );

    if (sourceCandidates.length > MAX_SOURCE_FILES) {
      warnings.push(
        `Only ${MAX_SOURCE_FILES} source files will be fetched; ` +
        `${sourceCandidates.length - MAX_SOURCE_FILES} were deferred.`
      );
    }

    let totalBytesFetched = 0;

    for (const file of sourceCandidates.slice(0, MAX_SOURCE_FILES)) {
      const remainingBytes = MAX_TOTAL_BYTES - totalBytesFetched;

      const fetched = await fetchSourceFile(
        owner,
        repo,
        data.sha,
        file.filename,
        headers,
        remainingBytes
      );

      file.sourceFetchStatus = fetched.status;

      if (fetched.content !== undefined) {
        file.sourceContent = fetched.content;
        totalBytesFetched += Buffer.byteLength(
          fetched.content,
          "utf8"
        );
      }

      if (fetched.warning) {
        warnings.push(fetched.warning);
      }
    }

    const fetchedCount = result.files.filter(
      file => file.sourceFetchStatus === "fetched"
    ).length;

    if (sourceCandidates.length === 0) {
      warnings.push(
        "No eligible source-code files were found in this commit."
      );
    } else if (fetchedCount === 0) {
      warnings.push(
        "No source-code contents could be retrieved from this commit."
      );
    }

    return result;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error";

    warnings.push(`GitHub inspection failed: ${message}`);

    return result;
  }
}
