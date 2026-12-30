# Worktrees

T3 Code removes most finished worktrees by its own storage settings. This is for what is left.

1. List them from the main checkout: `git worktree list --porcelain`.
2. For each one, check:
   - `git status --short --untracked-files=all` is empty
   - `git log --oneline HEAD --not --remotes` is empty, so every commit is pushed
   - no process works in it, and no thread still needs it
   - its pull request is merged or closed
3. Call it safe only when all four hold. For the others, say exactly what would be lost.
4. After the user has chosen, repeat the checks for each one, and run `git worktree remove -- <path>`.

Use `--force` only when the user accepted that specific loss. Never stop a process to free a worktree. Deleting a branch is a separate question.
