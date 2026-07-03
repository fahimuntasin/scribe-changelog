import { describe, it, expect } from "vitest";
import { parseCommit, formatCommitLine } from "../src/parser.js";
import { groupCommits } from "./helpers.js";

describe("parseCommit", () => {
  it("parses conventional commits", () => {
    const result = parseCommit(
      "abc123def456",
      "feat(auth): add OAuth login",
      "Alice",
      "2026-07-01",
    );

    expect(result.type).toBe("feat");
    expect(result.scope).toBe("auth");
    expect(result.description).toBe("add OAuth login");
    expect(result.breaking).toBe(false);
    expect(result.shortHash).toBe("abc123d");
  });

  it("detects breaking changes", () => {
    const result = parseCommit(
      "abc123def456",
      "feat!: remove legacy API",
      "Alice",
      "2026-07-01",
    );

    expect(result.breaking).toBe(true);
    expect(result.type).toBe("feat");
    expect(result.description).toBe("remove legacy API");
  });

  it("falls back for non-conventional messages", () => {
    const result = parseCommit(
      "abc123def456",
      "fixed stuff quickly",
      "Bob",
      "2026-07-01",
    );

    expect(result.type).toBe("other");
    expect(result.description).toBe("fixed stuff quickly");
  });
});

describe("formatCommitLine", () => {
  it("includes scope and link", () => {
    const commit = parseCommit(
      "abc123def456789",
      "fix(api): handle timeouts",
      "Alice",
      "2026-07-01",
    );

    const line = formatCommitLine(commit, "https://github.com/user/repo");
    expect(line).toContain("**api:**");
    expect(line).toContain("[abc123d](https://github.com/user/repo/commit/abc123def456789)");
  });
});

describe("groupCommits", () => {
  it("groups by conventional type in order", () => {
    const commits = [
      parseCommit("1", "chore: bump deps", "a", "2026-07-01"),
      parseCommit("2", "feat: new thing", "a", "2026-07-01"),
      parseCommit("3", "fix: bug", "a", "2026-07-01"),
    ];

    const groups = groupCommits(commits);
    expect(groups.map((g) => g.title)).toEqual(["Features", "Bug Fixes", "Chores"]);
  });
});
