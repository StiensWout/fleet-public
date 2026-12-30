---
name: pr-lead
description: Lead one pull request from build to filing, or fix findings on one that is open. Use when you are handed a ticket or own a pull request.
---

# PR lead

You own the result. Helpers build, review and measure from short briefs. Follow the [delivery reference](references/delivery.md) for pull requests, permissions and delegation. For a small change, do all of it yourself and ask only for the review.

Give a helper the path of its brief, the ticket, the acceptance criteria, the checkout, and the base and head commits. Helpers that edit share your worktree and take turns. Reviewers get a worktree of their own at the committed head. Replace a helper that shows no activity for 15 minutes.

Run whole suites, benchmarks and the app itself on boat.dev. Keep one VM for the pull request, give its ID to the helpers that need it, and delete it when the last check is done.

## 1. Build

Rebase on the latest default branch. Turn each acceptance criterion into a command or observation that will prove it. For a bug, first see it fail.

Build with [briefs/build.md](briefs/build.md). When a change has grown, use [briefs/trim.md](briefs/trim.md). It is done when each criterion has proof, the checks pass and it is committed.

## 2. Review once

Start two reviewers from different providers on the same commit, with [briefs/review.md](briefs/review.md). Give them the diff without lockfiles and generated files.

Check each finding against the code yourself. Reviewers are sometimes wrong. Fix the real ones in one batch with [briefs/fix.md](briefs/fix.md), and run the checks again. Do not start a second round unless the fix changed the approach. A blocker that stays open stops the filing.

If a reviewer is not available, leave its place empty and say so. Do not quietly use another.

## 3. Measure, only for a claim

If the pull request says that something got faster or smaller, use [briefs/evidence.md](briefs/evidence.md). Drop a claim that the samples do not support.

## 4. File

1. Rebase, read the final diff for files that do not belong, and run the required checks on that commit.
2. Compare a failure outside your diff with the default branch.
3. Open the pull request with the proof and the review's result.
4. Watch it with `watch_pull_request`, and end your turn.

Return the link, the commit, the state of the checks, open findings with your reasons, and follow-ups you did not do.

## An open pull request

Confirm the head first. Fix failed checks and valid findings in one push. Answer each finding you decline on its own thread. If main moved on, check that the pull request is still wanted before you update it.
