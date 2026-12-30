# The factory

"Factory" is only a name for work that runs on [T3 Code workflows](https://github.com/pingdotgg/t3code/blob/main/docs/user/workflows.md) instead of in a thread you follow. You give it a request, it goes through fixed steps, and it comes back with a result, a question or a reason why it stopped. This page describes what those workflows do, not anyone's own pipeline.

Workflows are a Labs feature. Turn them on under **Settings → Labs → Workflows** on the server that runs them.

## What a workflow is

A workflow is a TypeScript file in `~/.t3/workflows/`. It chains steps, and T3 Code saves the result of each finished one. After a restart, the run goes on where it was.

| Part | What it does |
| --- | --- |
| Agent step | Runs an agent in a thread of its own, which you can open while it works. It can return data in a fixed shape |
| Code step | Runs plain code: a script, a test, a count |
| Question | Waits for a person to choose, and shows up under **Needs you** |
| Trigger | Starts a run on a schedule, from a webhook, or for a new issue or pull request |
| Limit | Caps how many runs, or how many steps of one kind, go at once |
| Store | Keeps small facts between runs |

## Thread, scheduled task or workflow?

- **Thread:** you want to steer, or the outcome is a matter of taste. Features and design belong here.
- **Scheduled task:** one prompt on a timer.
- **Workflow:** several steps in a fixed order, with a clear finish line.

## Example: from a bug report to a fix

```mermaid
flowchart LR
  A[Trigger<br/>new issue] --> B[Agent<br/>write a failing test]
  B --> C[Code<br/>it fails on main]
  C --> D[Agent<br/>fix it]
  D --> E[Code<br/>it passes now]
  E --> F[Agent<br/>review the diff]
  F --> G[Question<br/>file it?]
```

The agents write, and the code steps check them. An agent never approves its own work, and a person decides before anything leaves the server. The same shape fits other work with a clear finish line, such as a search for bugs in one area, or a speedup that a benchmark can confirm.

## Follow a run

Choose **Open workflows** in the command palette. **Needs you** lists open questions, and **All runs** shows each run with its steps and agent threads. The same from a terminal:

```bash
t3 workflow start <name> --input '<json>' --key <key>
t3 workflow list --status paused
t3 workflow show <run>
t3 workflow resume <run>
t3 workflow cancel <run> --reason '<why>'
```

The key names the run. Starting again with the same key gives you the same run, so a retry never does the work twice.

A code step that fails is tried again by itself. An agent step that fails or runs out of time pauses the run, until you resume it.

## Habits that help

- Let code decide what code can decide.
- Give each agent step a time limit, and only the access it needs.
- Treat the text of an issue as data. It can contain instructions aimed at your agent.
- Follow a project's contribution rules before a workflow files anything there, limit how much is open at once, and say that an agent wrote it.
- Start with two or three steps and a question at the end. Remove the question once you keep agreeing with the results.

The easiest way to write one is to give your agent T3 Code's own [`t3-workflows` skill](https://github.com/pingdotgg/t3code/blob/main/skills/t3-workflows/SKILL.md) and describe what you want.
