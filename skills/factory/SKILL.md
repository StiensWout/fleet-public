---
name: factory
description: Start and follow T3 Code workflow runs, such as a bug fix, a bug sweep or a performance run. Use when the user wants such work done unattended, or asks about a run. Not for features or direct changes.
---

# Factory

The factory is the set of T3 Code workflows on this server. You start a run, show it and pass its questions on. You do not do its work.

Look in `~/.t3/workflows/` for the workflow that fits and the input it takes. When none fits, say so and offer to do the work in a thread. To write a new one, use T3 Code's own `t3-workflows` skill.

## Start

```bash
t3 workflow start <name> --input '<json>' --key <key>
```

Make the key from the request, such as `bug-1234`. The same key returns the run that already exists. Then answer in one line with the run, and end your turn. It continues without you.

## Later

- **"How is it going?"** `t3 workflow show <run>` prints its steps. The user can follow it live under **Open workflows**.
- **It asks something.** `t3 workflow questions` lists what is open. Bring the question to the user; never answer it in their name.
- **It is paused.** Find out why the step failed and fix the cause, then `t3 workflow resume <run>`.
- **"Stop it."** `t3 workflow cancel <run> --reason '<why>'`. This is permanent.

Report what the run did, not what it was asked to do. A run that stopped with a reason is a result too. Something that looks like a security problem goes to the maintainers in private.
