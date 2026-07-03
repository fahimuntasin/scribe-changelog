import { parseCommit, formatCommitLine } from "./parser.js";
import { getCommits, getRemoteUrl, buildVersionRanges, type VersionRange } from "./git.js";
import {
  GROUP_LABELS,
  GROUP_ORDER,
  type CommitGroup,
  type ParsedCommit,
  type ReleaseSection,
} from "./types.js";

export type GenerateOptions = {
  repo: string;
  range?: string;
  includeUnreleased?: boolean;
  maxReleases?: number;
  repoUrl?: string;
};

function groupCommits(commits: ParsedCommit[]): CommitGroup[] {
  const buckets = new Map<string, ParsedCommit[]>();

  for (const commit of commits) {
    const type = GROUP_LABELS[commit.type] ? commit.type : "other";
    const list = buckets.get(type) ?? [];
    list.push(commit);
    buckets.set(type, list);
  }

  return GROUP_ORDER.filter((t) => buckets.has(t)).map((type) => ({
    title: GROUP_LABELS[type],
    commits: buckets.get(type)!,
  }));
}

function buildSection(
  versionRange: VersionRange,
  repo: string,
  repoUrl?: string,
): ReleaseSection | null {
  const raw = getCommits(repo, versionRange.range);
  if (raw.length === 0) return null;

  const parsed = raw.map((c) => parseCommit(c.hash, c.subject, c.author, c.date));
  const groups = groupCommits(parsed);
  if (groups.length === 0) return null;

  return {
    version: versionRange.version,
    date: versionRange.date,
    groups,
  };
}

export function generateChangelog(options: GenerateOptions): ReleaseSection[] {
  const repoUrl = options.repoUrl ?? getRemoteUrl(options.repo);
  let versionRanges: VersionRange[];

  if (options.range) {
    versionRanges = [{ version: options.range, range: options.range }];
  } else {
    versionRanges = buildVersionRanges(options.repo);
    if (options.includeUnreleased === false) {
      versionRanges = versionRanges.filter((v) => v.version !== "Unreleased");
    }
    if (options.maxReleases) {
      versionRanges = versionRanges.slice(0, options.maxReleases);
    }
  }

  const sections: ReleaseSection[] = [];

  for (const vr of versionRanges) {
    const section = buildSection(vr, options.repo, repoUrl);
    if (section) sections.push(section);
  }

  return sections;
}

export function renderMarkdown(
  sections: ReleaseSection[],
  repoUrl?: string,
): string {
  const lines: string[] = ["# Changelog", ""];

  if (sections.length === 0) {
    lines.push("_No commits found._", "");
    return lines.join("\n");
  }

  for (const section of sections) {
    const date = section.date ? ` — ${section.date}` : "";
    lines.push(`## ${section.version}${date}`, "");

    for (const group of section.groups) {
      lines.push(`### ${group.title}`, "");
      for (const commit of group.commits) {
        lines.push(formatCommitLine(commit, repoUrl));
      }
      lines.push("");
    }
  }

  return lines.join("\n").trimEnd() + "\n";
}

export function generateMarkdown(options: GenerateOptions): string {
  const repoUrl = options.repoUrl ?? getRemoteUrl(options.repo);
  const sections = generateChangelog(options);
  return renderMarkdown(sections, repoUrl);
}
