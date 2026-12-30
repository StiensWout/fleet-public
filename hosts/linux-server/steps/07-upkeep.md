# 07 Upkeep

Small timers that catch what agents and people forget. Start with the first two.

## 07.1 Health check

Write one script that prints a line per problem and nothing when all is well. Run it every hour and send its output to a chat channel you read. Worth checking:

- free disk space and memory, and failed systemd units
- T3 Code answers on its port
- each agent CLI is still signed in
- The Mac mini answers over SSH
- the last backup is less than a day old
- installed files still match this repository

Watch the server from a second machine as well, because a server that is down cannot report that.

**Verify:** stop something harmless and see the message arrive.

## 07.2 Backups

Back up T3 Code's data folder, the agents' session history, and anything that exists only on this machine. Encrypt it, keep a copy elsewhere, and leave out worktrees, `node_modules` and caches. Use a tool that takes a consistent copy of a live SQLite database; copying the file while T3 Code writes to it is not enough.

**Verify:** restore into an empty folder and open the database. A backup you never restored is a guess.

## 07.3 Updates

Update the operating system and agent CLIs at a fixed quiet moment, and do not restart by yourself. Turn off the CLIs' own automatic updates, so that a version never changes in the middle of a run. T3 Code offers its own updates in the client.

## 07.4 Runs that hang, servers that stay

- List runs that show as running without activity for 15 minutes.
- Stop processes that still run in a worktree whose last run ended half an hour ago. Dev servers are the usual ones. Print the list for a week before you let it stop anything.

## 07.5 Survive a power cut

T3 Code continues interrupted threads after a crash. Git does not flush everything to disk by default, so a thread can wake up in a damaged repository.

**Check:** `git config --system core.fsync` prints `added,reference` → done.

**Do:** as `operator`:
```bash
sudo git config --system core.fsync added,reference
```

## 07.6 Disk space

T3 Code removes worktrees by the rules of 04.6. For the rest, let an agent list candidates with the [`disk-cleanup`](../../../skills/disk-cleanup/SKILL.md) skill, and choose yourself.
