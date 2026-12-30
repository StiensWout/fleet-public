# Example workflows

Trimmed versions of workflows I run on [T3 Code workflows](https://github.com/pingdotgg/t3code/blob/main/docs/user/workflows.md). Mine lean on private commands and cloud machines. These use only Git and your project's own commands, so you can start from them.

| File | Workflow | What it does |
| --- | --- | --- |
| [`bugs.ts`](bugs.ts) | `bug-fix` | One bug report becomes a failing test, a fix, a review and a pull request |
| | `bug-sweep` | Looks for bugs in one area and sends the best leads through `bug-fix` |
| [`performance.ts`](performance.ts) | `performance` | Makes one slow action faster, with a benchmark that proves it |
| [`cleanup.ts`](cleanup.ts) | `worktree-cleanup` | Every morning, lists worktrees nobody needs and asks before it removes them |

## How `bug-fix` works

```mermaid
flowchart LR
  subgraph prove [1. Prove it]
    direction TB
    a[Agent: write one failing test] --> b[Code: it fails on main,<br/>for the right reason]
  end
  subgraph repair [2. Fix it]
    direction TB
    c[Agent: fix it] --> d[Code: the same test passes,<br/>and so do the checks]
    d --> e[Two reviewers: read the diff]
    e --> f[Agent: fix what is real,<br/>code checks again]
  end
  subgraph decide [3. Decide]
    direction TB
    g{You:<br/>open it?} -- yes --> h[Agent: open the pull request]
    h --> i[Wait for its checks]
  end
  prove --> repair --> decide
```

Any step can end the run early with a reason, such as "not proven: the test passes without a fix". After a first fix that doesn't work, the agent gets one more try.

`performance` has the same shape. Instead of a failing test it has a benchmark, which it first runs against itself to see how much the numbers move on their own.

## Try it

1. Turn on **Settings → Labs → Workflows** in T3 Code, and add your repository as a project.
2. Change [`lib/settings.ts`](lib/settings.ts): the folder of your repository and the commands to install, test and check. Choose two reviewers from different providers.
3. Copy `lib/` and the files you want to `~/.t3/workflows/`. T3 Code loads them by itself. `cleanup.ts` then runs every morning at 08:30, so leave it out if you don't want that.
4. Start with one small bug you already understand:
   ```bash
   t3 workflow start bug-fix --key my-first-bug --input '{"report":"Saving an empty title clears the description"}'
   ```
5. Follow it under **Open workflows** in the command palette. Read the test and the diff yourself before you say yes.

## Good to know

- No step opens a pull request before you choose **Open it**, and none merges one. The agents are told not to post or push, but only the access you give them can really prevent it.
- Agents write code and the workflow runs it on your server, as the user T3 Code runs as. Paste only reports you have read.
- Put `"rig-run", "--"` in front of a heavy command in the settings to queue it, or call a script that runs it on [boat.dev](../../docs/architecture.md#where-boatdev-fits).
- A run uses several agents. A sweep starts three scouts, and up to five or six agents for each lead.
- When you change a workflow while runs are open, raise its `version` and keep the old one until they end.

These versions were tested on T3 Code's own workflow engine, with a small repository and scripted answers instead of real agents. Expect to adjust the briefs to your project.
