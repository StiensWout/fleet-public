// Plain Git and commands. Nothing here asks an agent.
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { BRANCH, PROJECT, REMOTE, SETUP } from "./settings.ts";

const CHECKOUTS = join(homedir(), ".cache/workflow-checkouts");
const COMMIT = /^[0-9a-f]{40}$/;

const asError = (error: unknown) => (error instanceof Error ? error : new Error(String(error)));

/** Runs a command and gives back its exit code, what it printed, and that together with its errors. Past `minutes` it is killed, with what it started. */
export const run = (command: string[], cwd: string, minutes = 20) =>
  Effect.tryPromise({
    try: (signal: AbortSignal) =>
      new Promise<{ code: number; stdout: string; output: string }>((resolve, reject) => {
        const child = spawn(command[0], command.slice(1), {
          cwd,
          detached: true,
          stdio: ["ignore", "pipe", "pipe"],
        });
        let stdout = "";
        let output = "";
        let late = false;
        const kill = () => {
          try {
            if (child.pid !== undefined) process.kill(-child.pid, "SIGKILL");
          } catch {
            // Already gone.
          }
        };
        const timer = setTimeout(() => {
          late = true;
          kill();
        }, minutes * 60_000);
        signal.addEventListener("abort", kill, { once: true });
        const add = (chunk: Buffer) => (output = (output + chunk).slice(-200_000));
        child.stdout.on("data", (chunk: Buffer) => {
          stdout = (stdout + chunk).slice(-200_000);
          add(chunk);
        });
        child.stderr.on("data", add);
        child.on("error", (error) => {
          clearTimeout(timer);
          reject(error);
        });
        child.on("close", (code) => {
          clearTimeout(timer);
          if (late) reject(new Error(`${command[0]} was not done after ${minutes} minutes`));
          else resolve({ code: code ?? 1, stdout, output });
        });
      }),
    catch: asError,
  });

/** Runs a command that has to work, and gives back what it printed. */
export const must = (command: string[], cwd: string, minutes?: number) =>
  Effect.flatMap(run(command, cwd, minutes), ({ code, stdout, output }) =>
    code === 0
      ? Effect.succeed(stdout.trim())
      : Effect.fail(new Error(`${command.join(" ")} exited ${code}: ${output.slice(-1500)}`)),
  );

export const git = (args: string[], cwd = PROJECT) => must(["git", ...args], cwd);
export const gitSays = (args: string[], cwd = PROJECT) =>
  Effect.map(run(["git", ...args], cwd), ({ code }) => code === 0);

/** The newest commit of the main branch. Call it once per run, so every step uses the same one. */
export const latest = Effect.gen(function* () {
  yield* git(["fetch", "--quiet", REMOTE, BRANCH]);
  return yield* git(["rev-parse", `refs/remotes/${REMOTE}/${BRANCH}`]);
});

/** A fresh checkout of a commit with its packages installed. It is removed afterwards. */
export const inCheckout = <A, E, R>(commit: string, use: (path: string) => Effect.Effect<A, E, R>) =>
  Effect.acquireUseRelease(
    Effect.gen(function* () {
      // An agent wrote this text, so make sure it is a commit and not an option.
      if (!COMMIT.test(commit)) return yield* Effect.fail(new Error(`Not a full commit ID: ${commit}`));
      const folder = yield* Effect.tryPromise({
        try: async () => {
          await mkdir(CHECKOUTS, { recursive: true });
          return mkdtemp(join(CHECKOUTS, "run-"));
        },
        catch: asError,
      });
      return join(folder, "repo");
    }),
    (path) =>
      Effect.gen(function* () {
        yield* git(["-c", "core.hooksPath=/dev/null", "worktree", "add", "--quiet", "--detach", path, commit]);
        yield* must(SETUP, path);
        return yield* use(path);
      }),
    (path) =>
      Effect.gen(function* () {
        yield* run(["git", "worktree", "remove", "--force", path], PROJECT);
        yield* Effect.promise(() => rm(join(path, ".."), { recursive: true, force: true }));
      }).pipe(Effect.ignore),
  );
