import type { ParsedCommit } from "../src/types.js";
import { GROUP_LABELS, GROUP_ORDER } from "../src/types.js";

export function groupCommits(commits: ParsedCommit[]) {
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
