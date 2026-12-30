---
name: change-t3code
description: Use for all work in a T3 Code checkout, including questions, investigations and reviews. Covers the route, the fork and the checks.
---

# Change T3 Code

T3 Code is an open source project with maintainers of its own. You contribute from a fork. Read the checkout's `AGENTS.md` and `CONTRIBUTING.md` first; they win over this skill.

## Pick the route

- **Question, investigation or review:** read, report and stop. Change nothing.
- **Reported bug, sweep or performance work:** `factory`.
- **Feature or direct change:** build it in this thread, as below. Ask first whether the maintainers want it, because a large pull request nobody asked for costs them time.

## Remotes

- `origin` is the user's fork. `upstream` is the original, for fetching only: `git remote set-url --push upstream DISABLED`.
- Keep your own notes, skills and workflow files out of the diff. They would reach every other contributor.
- Search open and closed issues and pull requests before you file one. Use the project's templates.
- Once a maintainer takes over a pull request, do not push to it anymore.

## Build

1. Stay on the branch and in the worktree that T3 Code gave you, so that it can clean up later.
2. Follow the behavior to the code that owns it. T3 Code has web, desktop and mobile clients that share code: check each one your change can reach.
3. For work that is asynchronous or keeps something open, read [references/lifecycle-review.md](references/lifecycle-review.md).
4. Run the tests beside your change, then the check command from `AGENTS.md`. Put heavy ones through `rig-run`.
5. Compare a failure with `upstream/main` before you call it unrelated.

Commit, push and file only when the user asks. Then rebase on the latest `upstream/main`, run the checks again, and follow `pr-lead/references/delivery.md`.

## Someone else's branch

It can run its own code through hooks, install scripts and tests.

- Turn hooks off for each Git command: `git -c core.hooksPath=/dev/null ...`
- Read the diff before you run anything.
- Install and test it only on a throwaway VM without logins (`rig-vm --untrusted`). A normal T3 Code worktree thread would run its install script on the server.
