import type { ParsedCommit } from "./types.js";

const CONVENTIONAL_RE =
  /^(?<type>\w+)(?:\((?<scope>[^)]+)\))?(?<breaking>!)?:\s*(?<description>.+)$/;

export function parseCommit(
  hash: string,
  subject: string,
  author: string,
  date: string,
): ParsedCommit {
  const shortHash = hash.slice(0, 7);
  const match = subject.match(CONVENTIONAL_RE);

  if (!match?.groups) {
    return {
      hash,
      shortHash,
      subject,
      author,
      date,
      type: "other",
      description: subject,
      breaking: false,
    };
  }

  const { type, scope, breaking, description } = match.groups;

  return {
    hash,
    shortHash,
    subject,
    author,
    date,
    type: type.toLowerCase(),
    scope,
    description,
    breaking: breaking === "!",
  };
}

export function formatCommitLine(commit: ParsedCommit, repoUrl?: string): string {
  const scope = commit.scope ? `**${commit.scope}:** ` : "";
  const breaking = commit.breaking ? " ⚠️ **BREAKING**" : "";
  const link = repoUrl
    ? ` ([${commit.shortHash}](${repoUrl}/commit/${commit.hash}))`
    : ` (\`${commit.shortHash}\`)`;

  return `- ${scope}${commit.description}${breaking}${link}`;
}
