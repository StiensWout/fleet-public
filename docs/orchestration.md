# Orchestration

The goal is that you can hand over five things in five minutes, walk away, and come back to answers instead of a pile of half-read threads.

## Kinds of threads

| Kind | Who starts it | Purpose |
| --- | --- | --- |
| Native T3 Captain | You, once for all projects | Holds the overview. Plans, delegates and reports. Edits nothing |
| Task thread | The native T3 Captain, or you | One task in one worktree, in the project it belongs to |
| Delegate or subagent | A task thread | One bounded job for its parent: a review, a search, a fix |
| Workflow run | You or a schedule | Fixed steps with agents inside some of them. See [the factory](factory.md) |

```mermaid
flowchart TD
  you([You]) --> captain[Native T3 Captain]
  you -- small change --> direct[Task thread]
  you -- unattended work --> run[Workflow run]
  captain --> a[Task thread<br/>feature]
  captain --> b[Task thread<br/>research]
  a --> r1[Reviewer]
  a --> r2[Fixer]
  b --> s1[Search]
  run --> steps[Agent steps<br/>and code steps]
```

Use the lightest kind that works. For one small change, skip the native T3 Captain and open a thread.

## The native T3 Captain

Captains are built into T3 Code, but they are an early experiment and the setting is hidden on purpose, so you will not see it under Labs by default. Once **T3 Captains** is on, choose **Make captain** in a thread's menu. T3 Code gives that thread its instructions, so you need no skill, special title or line in your agents file. I use one for all my projects. Three things make it work:

1. **It never does the work itself.** A Captain that starts fixing things fills its context with details and loses the overview.
2. **It gives every task a complete brief.** The new thread knows nothing except what the brief says.
3. **It protects your attention.** T3 Code wakes it when a task thread finishes or asks something. It writes to you only for a result, a decision or something urgent.

You can also move a thread you started yourself to it, and take it back later.

## Life of a task

```mermaid
sequenceDiagram
  actor You
  participant C as Native T3 Captain
  participant T as Task thread
  participant R as Reviewer
  You->>C: Request
  C->>T: Brief, new worktree
  T->>T: Build and prove
  T->>R: Diff, read only
  R-->>T: Findings
  T->>T: One round of fixes
  T-->>C: Result, evidence, risks
  C-->>You: Short report, or one decision
```

## A brief that works

- **Goal:** what is different for the user when it is done.
- **Known:** what you checked or ruled out, with links instead of retyped text.
- **Scope:** which files or areas it owns, and what it must leave alone.
- **Permission:** exactly what it may push, merge, install or delete. Without a line about it, the answer is no.
- **Done when:** the check or observation that proves it.
- **Return:** link, commit, evidence and remaining risks.

## Who answers a question

A question goes up one level at a time and stops at the first one who can really answer it.

```mermaid
flowchart LR
  helper[Subagent<br/>is stuck] --> task{Task thread<br/>knows?}
  task -- yes --> back[Answer goes back,<br/>work goes on]
  task -- no --> captain{Native T3 Captain<br/>knows?}
  captain -- yes --> back
  captain -- no, or it needs<br/>permission --> you[You decide]
  you --> back
```

A yes for a deletion, a credential, live data or a restart always comes from you.

## Waiting

Never let an agent wait in a `sleep` loop. It uses up tokens and blocks the thread. T3 Code can wake a thread when a delegate finishes, when a watched pull request changes, or when background work ends. The agent starts the work, asks to be woken, and ends its turn.

Watch for the opposite failure too: a thread that looks busy while nothing happens. A small timer that lists runs without activity for 15 minutes catches most of them.

## Reviews by another provider

The model that wrote a change shares its blind spots with its own review. Send the diff to a model from another provider, read only, with the ticket. One review round and one batch of fixes catch most real problems. More rounds mostly find taste.

## Two phrases

Short commands with a fixed meaning save a lot of explaining:

- **"Full send"**: finish it, review it, file it and merge it once the merge gate holds.
- **"Full stop"**: the same work, but end with an open pull request that a person merges.

```mermaid
flowchart LR
  work[Build, prove,<br/>review, fix] --> file[Open the<br/>pull request]
  file --> word{What did<br/>you say?}
  word -- full stop --> open([Stays open,<br/>you merge])
  word -- neither --> ask([Asks you])
  word -- full send --> gate{Merge gate<br/>holds?}
  gate -- yes --> merged([Merged])
  gate -- no --> repair[Fix or wait]
  repair --> gate
```

Their exact meaning is in [the delivery reference](../skills/pr-lead/references/delivery.md).

## Cleaning up

Finished threads get *settled*, which hides them and lets T3 Code remove their worktrees by your storage rules. Settle a thread only when its run has ended, nobody waits on it, and its worktree holds no uncommitted or unpushed work.

```mermaid
flowchart LR
  a{Run ended?} -- yes --> b{Anyone waiting<br/>on it?}
  b -- no --> c{Unsaved or<br/>unpushed work?}
  c -- no --> settle[Settle it]
  settle --> clean[T3 Code removes<br/>the worktree later]
  a -- no --> keep[Leave it open]
  b -- yes --> keep
  c -- yes --> keep
```
