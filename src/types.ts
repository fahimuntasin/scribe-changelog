export interface GitCommit {
  hash: string;
  subject: string;
  author: string;
  date: string;
}

export interface ParsedCommit extends GitCommit {
  shortHash: string;
  type: string;
  scope?: string;
  description: string;
  breaking: boolean;
}

export type CommitGroup = {
  title: string;
  commits: ParsedCommit[];
};

export type ReleaseSection = {
  version: string;
  date?: string;
  groups: CommitGroup[];
};

export const GROUP_LABELS: Record<string, string> = {
  feat: "Features",
  fix: "Bug Fixes",
  docs: "Documentation",
  style: "Styles",
  refactor: "Refactoring",
  perf: "Performance",
  test: "Tests",
  build: "Build",
  ci: "CI",
  chore: "Chores",
  revert: "Reverts",
  other: "Other",
};

export const GROUP_ORDER = [
  "feat",
  "fix",
  "perf",
  "refactor",
  "docs",
  "test",
  "build",
  "ci",
  "style",
  "chore",
  "revert",
  "other",
];
