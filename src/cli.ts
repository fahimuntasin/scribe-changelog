#!/usr/bin/env node

import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Command } from "commander";
import pc from "picocolors";
import { generateMarkdown } from "./changelog.js";
import { buildRangeSince, isGitRepo } from "./git.js";

const program = new Command();

program
  .name("scribe")
  .description("Generate beautiful changelogs from your git commit history")
  .version("1.0.0");

program
  .command("generate")
  .description("Generate CHANGELOG.md from git history")
  .option("-r, --repo <path>", "Path to git repository", ".")
  .option("-o, --output <file>", "Output file", "CHANGELOG.md")
  .option("--range <range>", "Git revision range (e.g. v1.0.0..HEAD)")
  .option("--max-releases <n>", "Limit number of tagged releases", parseInt)
  .option("--no-unreleased", "Skip unreleased commits since last tag")
  .option("--stdout", "Print to stdout instead of writing a file")
  .action((opts) => {
    const repo = resolve(opts.repo);
    assertGitRepo(repo);

    const markdown = generateMarkdown({
      repo,
      range: opts.range,
      includeUnreleased: opts.unreleased,
      maxReleases: opts.maxReleases,
    });

    if (opts.stdout) {
      process.stdout.write(markdown);
      return;
    }

    const output = resolve(repo, opts.output);
    writeFileSync(output, markdown, "utf8");
    console.log(pc.green(`✓ Wrote ${output}`));
  });

program
  .command("preview")
  .description("Preview changelog in the terminal")
  .option("-r, --repo <path>", "Path to git repository", ".")
  .option("--range <range>", "Git revision range")
  .option("--max-releases <n>", "Limit number of tagged releases", parseInt)
  .option("--no-unreleased", "Skip unreleased commits")
  .action((opts) => {
    const repo = resolve(opts.repo);
    assertGitRepo(repo);

    const markdown = generateMarkdown({
      repo,
      range: opts.range,
      includeUnreleased: opts.unreleased,
      maxReleases: opts.maxReleases,
    });

    process.stdout.write(markdown);
  });

program
  .command("since <tag>")
  .description("Show changes since a git tag")
  .option("-r, --repo <path>", "Path to git repository", ".")
  .action((tag, opts) => {
    const repo = resolve(opts.repo);
    assertGitRepo(repo);

    const range = buildRangeSince(repo, tag);
    const markdown = generateMarkdown({ repo, range });

    process.stdout.write(markdown);
  });

function assertGitRepo(repo: string): void {
  if (!isGitRepo(repo)) {
    console.error(pc.red(`Error: ${repo} is not a git repository`));
    process.exit(1);
  }
}

program.parse();
