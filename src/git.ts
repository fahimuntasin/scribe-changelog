import { execFileSync } from "node:child_process";
import type { GitCommit } from "./types.js";

function runGit(args: string[], repo: string): string {
  return execFileSync("git", args, {
    cwd: repo,
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
  }).trim();
}

export function isGitRepo(repo: string): boolean {
  try {
    runGit(["rev-parse", "--git-dir"], repo);
    return true;
  } catch {
    return false;
  }
}

export function getTags(repo: string): string[] {
  try {
    const output = runGit(["tag", "--sort=-v:refname"], repo);
    return output ? output.split("\n") : [];
  } catch {
    return [];
  }
}

export function getTagDate(repo: string, tag: string): string | undefined {
  try {
    return runGit(["log", "-1", "--format=%ad", "--date=short", tag], repo);
  } catch {
    return undefined;
  }
}

export function getCommits(repo: string, range: string): GitCommit[] {
  try {
    const output = runGit(
      ["log", range, "--pretty=format:%H%x1f%s%x1f%an%x1f%ad", "--date=short"],
      repo,
    );

    if (!output) return [];

    return output.split("\n").map((line) => {
      const [hash, subject, author, date] = line.split("\x1f");
      return { hash, subject, author, date };
    });
  } catch {
    return [];
  }
}

export function getRemoteUrl(repo: string): string | undefined {
  try {
    const url = runGit(["config", "--get", "remote.origin.url"], repo);
    return normalizeRepoUrl(url);
  } catch {
    return undefined;
  }
}

function normalizeRepoUrl(url: string): string | undefined {
  const ssh = url.match(/git@github\.com:(.+?)(?:\.git)?$/);
  if (ssh) return `https://github.com/${ssh[1]}`;

  const https = url.match(/https?:\/\/github\.com\/(.+?)(?:\.git)?$/);
  if (https) return `https://github.com/${https[1]}`;

  return url.replace(/\.git$/, "");
}

export type VersionRange = {
  version: string;
  range: string;
  date?: string;
};

export function buildVersionRanges(repo: string): VersionRange[] {
  const tags = getTags(repo);
  const ranges: VersionRange[] = [];

  if (tags.length === 0) {
    ranges.push({ version: "Unreleased", range: "HEAD" });
    return ranges;
  }

  ranges.push({
    version: "Unreleased",
    range: `${tags[0]}..HEAD`,
  });

  for (let i = 0; i < tags.length; i++) {
    const tag = tags[i];
    const prev = tags[i + 1];
    const range = prev ? `${prev}..${tag}` : tag;
    ranges.push({
      version: tag,
      range,
      date: getTagDate(repo, tag),
    });
  }

  return ranges;
}

export function buildRangeSince(repo: string, tag: string): string {
  const tags = getTags(repo);
  if (!tags.includes(tag)) {
    throw new Error(`Tag not found: ${tag}`);
  }
  return `${tag}..HEAD`;
}
