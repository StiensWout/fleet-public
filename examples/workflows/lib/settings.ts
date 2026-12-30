// The only file you have to change. Everything here is about your repository.

/** The main checkout. Its folder is also the T3 Code project the agents work in. */
export const PROJECT = "/home/agents/code/my-app";

/** Where changes start from. */
export const REMOTE = "origin";
export const BRANCH = "main";

/** Prepares a fresh checkout. */
export const SETUP = ["pnpm", "install", "--frozen-lockfile"];

/** Runs one test file. The path is added at the end. */
export const TEST = ["pnpm", "exec", "vitest", "run"];

/** What has to pass before a pull request. Put "rig-run", "--" in front to queue it. */
export const CHECK = ["pnpm", "check"];

/** Runs a benchmark script. Its path is added at the end. */
export const BENCH = ["node"];

/**
 * Who reviews, best from two providers. `instanceId` and `model` are what T3 Code calls them:
 * ask an agent for `orchestrator_capabilities`. Leave `model` out for the project's default.
 */
export const REVIEWERS: { name: string; model?: { instanceId: string; model: string } }[] = [
  { name: "first" },
  { name: "second" },
];
