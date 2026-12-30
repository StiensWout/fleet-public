// The last part of both workflows: review, a person's yes, the pull request and its checks.
import { PROJECT, REVIEWERS } from "./settings.ts";

const { agent, ask, pullRequests, stop } = T3;

export const Finding = Schema.Struct({
  severity: Schema.Literals(["blocker", "should", "nit"]),
  where: Schema.String,
  trigger: Schema.String,
  fix: Schema.String,
});

/** Every reviewer reads the same commit in a worktree of its own. */
export const review = (base: string, commit: string, goal: string) =>
  Effect.gen(function* () {
    const answers = yield* Effect.all(
      REVIEWERS.map(({ name, model }) =>
        agent.try(`Review · ${name}`, {
          project: PROJECT,
          ...(model && { model }),
          workspace: { type: "worktree", baseRef: commit, startFromOrigin: false },
          timeout: "45 minutes",
          returns: Schema.Struct({ findings: Schema.Array(Finding) }),
          brief: `Review this change. Read only: change nothing and post nothing.

Goal: ${goal}
Diff: git diff ${base}...${commit}

Report bugs, broken callers and missing cases, each with the input or state that triggers it. No trigger, no finding. An empty list is a good answer.`,
        }),
      ),
      { concurrency: REVIEWERS.length },
    );
    const done = answers.filter((answer) => answer.outcome === "done");
    // One missing reviewer is acceptable. Without any there was no review.
    if (done.length === 0) return yield* stop("no reviewer finished");
    return {
      reviewers: done.length,
      findings: done
        .flatMap((answer) => answer.value.findings)
        .filter((finding) => finding.severity !== "nit"),
    };
  });

/** Asks a person, and only then lets the agent that made the change open the pull request. */
export const deliver = (change: {
  commit: string;
  summary: string;
  proof: string;
  thread: { threadId: string };
}) =>
  Effect.gen(function* () {
    const answer = yield* ask("Open it?", {
      title: `Open a pull request? ${change.summary}`,
      data: { commit: change.commit, proof: change.proof },
      choices: ["Open it", "Stop"],
      timeout: "3 days",
    });
    if (Option.isNone(answer)) return yield* stop("nobody answered in three days");
    if (answer.value.choice !== "Open it") return yield* stop("you said stop");

    const filed = yield* agent("File", {
      thread: change.thread,
      timeout: "30 minutes",
      returns: Schema.Struct({ url: Schema.String }),
      brief: `Push exactly commit ${change.commit} to a new branch and open a pull request for it. Change no code.

Follow the project's contribution rules and template. Say what was wrong for the user, what changed, and how it was proven, and say that an agent wrote it. Do not merge it.

Proof: ${change.proof}`,
    });

    const checks = yield* pullRequests.wait(
      "Checks",
      { project: PROJECT, url: filed.value.url },
      { until: "checks", timeout: "2 hours" },
    );
    return {
      pullRequest: filed.value.url,
      checks: Option.isSome(checks) ? checks.value.checks : "still running after two hours",
    };
  });
