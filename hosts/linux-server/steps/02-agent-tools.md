# 02 Agent tools

Run as `agents` over SSH unless a step says otherwise.

## 02.1 Toolbox

**Check:** `for t in git gh rg jq tmux node pnpm python3; do command -v $t >/dev/null || echo "missing $t"; done` prints nothing → done.

**Do:** as `operator`, install the missing ones. Take Node from a source that gives you a supported release, not from an old distribution package. T3 Code starts agents without a login shell, so everything has to be on the plain `PATH`:

```bash
ssh agents@linux-server 'command -v node pnpm gh'
```

**Verify:** that prints three paths.

## 02.2 Agent CLIs

**Do:** install the CLI of each provider you use, following its own documentation.

**You:** sign in as `agents`, once per provider, with that CLI's own login command. Do the same for GitHub with `gh auth login`. Use a token with the smallest scope that works.

**Verify:** each CLI answers a one-line prompt, and `gh auth status` shows the account you expect.

Do not copy these logins to another machine. Sign in there separately, or better, do not sign in there at all.

## 02.3 A queue for heavy commands

Ten agents that each start a test suite need ten times the memory. [`rig-run`](../../../bin/rig-run) makes them take turns.

**Check:** `cmp -s bin/rig-run /usr/local/bin/rig-run` exits 0 → skip to Verify.

**Do:** as `operator`, from this repository:
```bash
sudo install -m 0755 bin/rig-run /usr/local/bin/rig-run
```

Choose the numbers for your machine in the environment of `agents`. A reasonable start is one slot per 16 GB of memory:

| Variable | Default | Meaning |
| --- | --- | --- |
| `RIG_RUN_SLOTS` | 2 | Commands at once |
| `RIG_RUN_MIN_FREE_GB` | 4 | Free memory needed before one starts |
| `RIG_RUN_MEMORY_MAX` | none | Limit per command, such as `12G` |

**Verify:** `rig-run -- sh -c 'exit 7'; echo $?` prints `7`. Then tell agents about it in the agents file; a queue only works when everyone uses it.
