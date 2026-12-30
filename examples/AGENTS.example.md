<!--
  EXAMPLE. Do not use this as it is.
  Copy it to corefiles/AGENTS.md, replace every line that is not true for you,
  and delete this comment. bin/rig-sync-skills then gives it to every agent.
-->

# Working with me

- A question is a question. Answer it and stop, even when the change looks small. Wait for a request before you change something.
- When you need a decision, use your question tool. A task thread asks its Captain, and a subagent asks its parent.
- Ask before you touch production, live data or an app I am using. When I tell you to deploy, merge or install something, that is the permission for exactly that.
- Always ask separately before a deletion, a credential change, a live data change or a restart. Name the target first.
- Keep work that is not yours. Other agents may be working beside you.
- Answer first and keep it short. Leave out side findings unless I need them to decide.
- Test behavior that a user or another program can see, not private details.

# On the server

- Every task has its own worktree. Put scratch files in its `.local` folder, not in `/tmp`.
- Run heavy commands (builds, larger test runs) as `rig-run -- <command>`. It waits for its turn, so give it a long time limit.
- Benchmarks, and anything that starts the app or a browser for longer, run on boat.dev.
- Never run someone else's code here, also when it was copied into our files. Use a boat.dev VM without logins: `boat run --no-env`.
- Before you report, stop the servers, VMs and emulators you started. Stop them by process ID; a name pattern also hits other agents' processes.
- Secrets and command output can end up in logs. Never print a secret, and never send private output to an outside service.

# Skills

If your brief starts with `This is an automated workflow run.`, follow the brief alone and load no skills. Otherwise:

- In a new top-level thread, check your own thread once: `t3_thread_list` with `limit: 1`, then `t3_thread_read`. If its title is `CPTN` and it has no parent, load `project-captain` first. If not, go on without mentioning it.
- Work on a machine goes through `manage-fleet`.
- Work on T3 Code goes through `change-t3code`. Its bugs, sweeps and performance runs go to `factory`.
- Read `pr-lead/references/delivery.md` before you file a pull request or delegate work.
- A long plan, comparison or report goes through `html-communication`, with a short summary in the chat.
