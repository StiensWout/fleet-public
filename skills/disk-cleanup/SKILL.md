---
name: disk-cleanup
description: Find what takes up disk space on the server, or list Git worktrees that can go. Shows risks and savings, and removes only what the user selects.
---

# Disk cleanup

"Clean up" is permission to look, not to delete. For worktrees, follow [references/worktrees.md](references/worktrees.md).

## Look

Check `df -h`, the largest folders, package caches, build output, SDKs, browser downloads, logs, `/tmp` and worktrees. Read only.

Sizes can mislead. Hard links, copy-on-write copies and deduplication mean that a deleted file may free nothing. Package stores such as pnpm's link the same file into many projects. Call a saving an estimate until the file system confirms it.

## Sort

| Class | Examples | Rule |
| --- | --- | --- |
| Protected | T3 Code's data, repositories, secrets, unpushed commits, session history, anything in use | Never propose |
| Review | Worktrees, old SDKs, old build output | Show age, path and what would be lost |
| Can be rebuilt | Package caches, old logs, stale `/tmp` folders | Propose, and name what it costs to rebuild |

## Remove

1. Show the exact paths with their class, estimated saving and consequence. Count a folder inside another one only once.
2. Let the user choose.
3. Check each choice again right before you remove it. Skip what changed.
4. Use the tool that owns the data, such as `pnpm store prune` or `git worktree remove`.
5. Measure again, and report what went, what stayed, and the real saving.

Never delete through a wide pattern, an unset variable or a process name.
