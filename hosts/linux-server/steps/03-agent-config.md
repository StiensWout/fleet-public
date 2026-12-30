# 03 Agent configuration

Every agent CLI reads its own file and folder. Keep one source in Git and copy it to all of them.

## 03.1 Write your agents file

**Check:** `test -s corefiles/AGENTS.md` exits 0 → done.

**You:** make the folder `corefiles`, copy [`examples/AGENTS.example.md`](../../../examples/AGENTS.example.md) to `corefiles/AGENTS.md` and make it yours. Keep it short: every thread pays for every line. Rules for one kind of work belong in a skill.

## 03.2 Copy instructions and skills

| Source | Installed to |
| --- | --- |
| `skills/<name>/` | `~/.claude/skills/<name>` and `~/.codex/skills/<name>` |
| `corefiles/AGENTS.md` | `~/.claude/CLAUDE.md` and `~/.codex/AGENTS.md` |

Add your other providers in the two lists at the top of [`rig-sync-skills`](../../../bin/rig-sync-skills).

**Check:** `bin/rig-sync-skills --check` exits 0 → done.

**Do:** as `agents`, from this repository:
```bash
bin/rig-sync-skills --check   # shows what would change
bin/rig-sync-skills
```

It stops when a skill or file that it did not install is in the way. Look at that one first. `--adopt` moves it to a backup and replaces it.

**Verify:** the Check exits 0, and a new thread lists the skills.

Run it again after each change to `skills/` or the agents file. New threads see the change.

## 03.3 MCP servers

Add only servers that agents use often; each one adds tools to every thread. Keep their keys in a file that only `agents` can read, never in the MCP configuration in Git.
