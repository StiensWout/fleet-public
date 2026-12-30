// performance: one slow action -> a fixed benchmark -> a faster version -> review -> your yes -> a pull request.
//
//   t3 workflow start performance --key open-thread-1 --input '{"target":"opening a long thread"}'
import { git, gitSays, inCheckout, latest, run } from "./lib/repo.ts";
import { BENCH, CHECK, PROJECT } from "./lib/settings.ts";
import { deliver, review } from "./lib/deliver.ts";

const { workflow, agent, step, stop, title, within } = T3;

const ROUNDS = 7;
/** Smaller gains are not worth someone's review, also when they are real. */
const SMALLEST_GAIN = 0.1;

const Benchmark = Schema.Struct({
  slow: Schema.Boolean,
  /** Why not, when there is nothing to gain. */
  reason: Schema.String,
  commit: Schema.String,
  script: Schema.String,
  cause: Schema.String,
});
const Faster = Schema.Struct({ commit: Schema.String, summary: Schema.String });
const Measured = Schema.Struct({
  before: Schema.Array(Schema.Number),
  after: Schema.Array(Schema.Number),
  /** 0.25 is 25% faster, and a negative number is slower. */
  gain: Schema.Number,
});
const Verdict = Schema.Struct({ ok: Schema.Boolean, reason: Schema.String });

const median = (values: readonly number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const percent = (share: number) => `${Math.round(share * 1000) / 10}%`;

const sample = (path: string, script: string) =>
  Effect.flatMap(run([...BENCH, script], path), ({ code, stdout, output }) => {
    const value = Number(stdout.trim().split("\n").at(-1));
    return code === 0 && value > 0
      ? Effect.succeed(value)
      : Effect.fail(new Error(`the benchmark printed no number: ${output.slice(-1000)}`));
  });

/** Two commits on one machine, by turns, so that a busy moment hits both. */
const compare = (before: string, after: string, script: string) =>
  inCheckout(before, (a) =>
    inCheckout(after, (b) =>
      Effect.gen(function* () {
        // The first run of each fills caches and does not count.
        yield* sample(a, script);
        yield* sample(b, script);
        const old: number[] = [];
        const now: number[] = [];
        for (let round = 0; round < ROUNDS; round++) {
          if (round % 2 === 0) {
            old.push(yield* sample(a, script));
            now.push(yield* sample(b, script));
          } else {
            now.push(yield* sample(b, script));
            old.push(yield* sample(a, script));
          }
        }
        return { before: old, after: now, gain: 1 - median(now) / median(old) };
      }),
    ),
  );

/** An agent that also changed the code here could make it slow first, and then "fix" that. */
const benchmarkAlone = (base: string, benchmark: typeof Benchmark.Type) =>
  Effect.map(git(["diff", "--name-only", `${base}...${benchmark.commit}`]), (changed) =>
    changed === benchmark.script
      ? { ok: true, reason: "" }
      : { ok: false, reason: `it changed more than the benchmark: ${changed}` },
  );

const stillCorrect = (benchmark: typeof Benchmark.Type, commit: string) =>
  inCheckout(commit, (path) =>
    Effect.gen(function* () {
      if (!(yield* gitSays(["merge-base", "--is-ancestor", benchmark.commit, commit])))
        return { ok: false, reason: "the change does not build on the benchmark's commit" };
      if (!(yield* gitSays(["diff", "--quiet", benchmark.commit, commit, "--", benchmark.script])))
        return { ok: false, reason: "the change touched the benchmark" };
      const check = yield* run(CHECK, path, 40);
      return check.code === 0
        ? { ok: true, reason: "" }
        : { ok: false, reason: `the checks fail:\n${check.output.slice(-3000)}` };
    }),
  );

workflow(
  "performance",
  { version: 1, payload: Schema.Struct({ target: Schema.String }) },
  Effect.fn(function* ({ target }) {
    yield* title(`Faster · ${target}`);
    const base = yield* step("Base", { returns: Schema.String }, latest);

    const { value: benchmark } = yield* agent("Benchmark", {
      project: PROJECT,
      workspace: { type: "worktree", baseRef: base, startFromOrigin: false },
      timeout: "2 hours",
      returns: Benchmark,
      brief: `Find out why this is slow: ${target}. Do not make it faster yet.

Write one script that runs the real code with the amount of data an ordinary user has. It checks that the result is correct, and prints the time in milliseconds as its last line. Change nothing else, and commit it.

Answer with the full commit ID, the script's path from the top of the repository, and the cause. If it is fast enough already, answer slow: false with your numbers.`,
    });
    if (!benchmark.slow) return yield* stop(`nothing to gain: ${benchmark.reason}`);

    const alone = yield* step("Only the benchmark", { returns: Verdict }, benchmarkAlone(base, benchmark));
    if (!alone.ok) return yield* stop(alone.reason);

    // One measurement at a time on this machine, or they disturb each other.
    const measure = (name: string, commit: string) =>
      within(
        "benchmark",
        { limit: 1 },
        step(name, { returns: Measured }, compare(benchmark.commit, commit, benchmark.script)),
      );

    // The same code against itself. Whatever differs here is noise.
    const noise = Math.abs((yield* measure("Noise", benchmark.commit)).gain);
    const needed = Math.max(SMALLEST_GAIN, noise * 2);

    const first = yield* agent("Optimize", {
      project: PROJECT,
      workspace: { type: "worktree", baseRef: benchmark.commit, startFromOrigin: false },
      timeout: "3 hours",
      returns: Faster,
      brief: `Make this faster: ${target}
Cause: ${benchmark.cause}

Measure with ${benchmark.script}, and do not change that file. Users must see exactly the same result, so add a test for it when there is none. It has to be at least ${percent(needed)} faster. Prefer less work over more caching. Run the project's checks, commit on top of the current commit, and answer with the full commit ID.`,
    });
    const thread = first.thread;
    let change = first.value;

    /** Checks first, because they are cheaper than a measurement. */
    const judge = (attempt: number, commit: string) =>
      Effect.gen(function* () {
        const correct = yield* step(`Correct · ${attempt}`, { returns: Verdict }, stillCorrect(benchmark, commit));
        if (!correct.ok) return { ok: false, reason: correct.reason, proof: "" };
        const measured = yield* measure(`Measure · ${attempt}`, commit);
        return {
          ok: measured.gain >= needed,
          reason: `it is ${percent(measured.gain)} faster, and ${percent(needed)} is needed`,
          proof: `Median ${median(measured.before)} ms before and ${median(measured.after)} ms after (${percent(measured.gain)} faster), ${ROUNDS} rounds by turns on one machine. The same code against itself differs ${percent(noise)}.`,
        };
      });

    let verdict = yield* judge(1, change.commit);
    if (!verdict.ok) {
      change = (yield* agent("Optimize · again", {
        thread,
        timeout: "2 hours",
        returns: Faster,
        brief: `Not yet: ${verdict.reason}\n\nCorrect it, commit, and answer with the new commit ID.`,
      })).value;
      verdict = yield* judge(2, change.commit);
      if (!verdict.ok) return yield* stop(`no real gain: ${verdict.reason}`);
    }

    const { findings } = yield* review(base, change.commit, `${target} is faster, with the same result`);
    if (findings.length > 0) {
      change = (yield* agent("Optimize · review", {
        thread,
        timeout: "1 hour",
        returns: Faster,
        brief: `Reviewers found this. Check each point yourself, fix what is real and ignore the rest. Do not touch ${benchmark.script}. Commit, and answer with the commit ID, also when nothing changed.\n\n${JSON.stringify(findings, null, 2)}`,
      })).value;
      verdict = yield* judge(3, change.commit);
      if (!verdict.ok) return yield* stop(`the review fixes undid it: ${verdict.reason}`);
    }

    return yield* deliver({ ...change, thread, proof: verdict.proof });
  }),
);
