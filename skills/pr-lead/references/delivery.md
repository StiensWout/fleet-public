# Delivery

A repository's own rules win over this page.

## Permission

- Commit, push and file only when asked. Permission for one pull request does not cover the next.
- **"Full send":** finish without checking in. Prove it, have it reviewed, file it, and merge it once the merge gate holds.
- **"Full stop":** the same, ending with an open pull request for the user to merge. No merge, no queue, no auto-merge.
- **Anything else:** ask before you merge.

## The merge gate

All five hold for the commit you are about to merge. Read the head again right before you do.

1. The proof covers every change in the diff.
2. The required checks are green.
3. Every review finding is fixed or answered with a reason.
4. No person still asks for changes.
5. The branch rules allow it. Never go around them.

## Pull requests

- Describe the problem as the user met it, then the fix, then how you proved it.
- A change that people can see on screen has before and after pictures, or a short video for motion or timing, in the description when you open the pull request, drafts and delegated work included, reverts excepted. Each pair must show its difference at a glance: crop it, or leave it out. If you cannot take them, do not open it: tell whoever gave you the task.
- Say which model and tool did the work, and credit each model in the commit with a `Co-authored-by` line.
- Read the title, text, commits and attachments for secrets and private details before you push. You cannot take a push back.
- Do not force-push after filing. Reviewers lose their place.
- Use `leaving-pr-comments` before you write a comment.

## Delegation

- Title each run `<role> · <ticket>`.
- A brief gives the goal, the context and the limits, usually in about 150 words. Point to the repository's rules, and never restate, soften or contradict them.
- Choose the lowest reasoning effort that fits the risk: low for lookups and small fixes, medium for features and reviews, high for concurrency and data that must not break. For a review, a second provider helps more than extra effort.
- Keep the model per role in one file, so that a change is one edit.
- Wait for the harness to wake you. No `sleep` loops.
