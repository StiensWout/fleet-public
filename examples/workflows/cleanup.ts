// worktree-cleanup: every morning, list worktrees that nobody needs, ask, and remove the ones you accept.
// T3 Code's own storage settings already remove most of them. This is for what stays behind.
import { readdir, readlink } from "node:fs/promises";
import { homedir } from "node:os";
import { join, sep } from "node:path";
import { git, run } from "./lib/repo.ts";
import { PROJECT } from "./lib/settings.ts";

const { workflow, ask, daily, skip, step, stop, title, Tick } = T3;

const ROOT = join(homedir(), ".t3/worktrees") + sep;
const IDLE_DAYS = 7;

/** Folders that a running process works in (Linux). */
const busyFolders = Effect.promise(async () => {
  const processes = (await readdir("/proc")).filter((name) => /^\d+$/.test(name));
  const folders = await Promise.all(processes.map((pid) => readlink(`/proc/${pid}/cwd`).catch(() => "")));
  return folders.filter((folder) => folder !== "");
});

/** Why this worktree has to stay, or null when it can go. */
const reasonToKeep = (path: string, now: number) =>
  Effect.gen(function* () {
    if ((yield* git(["status", "--porcelain", "--untracked-files=all"], path)) !== "") return "unsaved work";
    if ((yield* git(["rev-list", "-n", "1", "HEAD", "--not", "--remotes"], path)) !== "") return "unpushed commits";
    const last = Number(yield* git(["log", "-1", "--format=%ct"], path)) * 1000;
    if (now - last > IDLE_DAYS * 86_400_000) {
      const busy = yield* busyFolders;
      return busy.some((folder) => folder === path || folder.startsWith(path + sep)) ? "in use" : null;
    }
    return "recent";
  });

const candidates = Effect.gen(function* () {
  const listed = yield* git(["worktree", "list", "--porcelain"]);
  const paths = listed
    .split("\n\n")
    .filter((entry) => !/^(locked|prunable)/m.test(entry))
    .map((entry) => entry.split("\n")[0].replace(/^worktree /, ""))
    .filter((path) => path.startsWith(ROOT));
  const free: string[] = [];
  for (const path of paths) {
    if ((yield* reasonToKeep(path, Date.now())) === null) free.push(path);
  }
  return free;
});

workflow(
  "worktree-cleanup",
  { version: 1, payload: Tick, triggers: [daily("08:30")] },
  Effect.fn(function* (tick) {
    yield* title(`Cleanup ${tick.scheduledAt.slice(0, 10)}`);
    const found = yield* step("Look", { returns: Schema.Array(Schema.String) }, candidates);
    if (found.length === 0) return yield* skip("nothing to remove");

    const answer = yield* ask("Remove them?", {
      title: `Remove ${found.length} finished worktrees?`,
      data: { worktrees: found },
      choices: ["Remove", "Keep"],
      timeout: "20 hours",
    });
    if (Option.isNone(answer) || answer.value.choice !== "Remove") return yield* stop("kept");

    return yield* step(
      "Remove",
      { returns: Schema.Struct({ removed: Schema.Array(Schema.String), kept: Schema.Array(Schema.String) }) },
      Effect.gen(function* () {
        // Hours can pass before the answer, so look again. Without --force, Git refuses to lose work.
        const still = new Set(yield* candidates);
        const removed: string[] = [];
        for (const path of found) {
          if (still.has(path) && (yield* run(["git", "worktree", "remove", path], PROJECT)).code === 0)
            removed.push(path);
        }
        return { removed, kept: found.filter((path) => !removed.includes(path)) };
      }),
    );
  }),
);
