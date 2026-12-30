# Skills

A skill is a folder with a `SKILL.md`. An agent sees its name and description in every thread, and reads the rest only when the task matches. [`rig-sync-skills`](../bin/rig-sync-skills) copies them to every agent.

| Skill | For |
| --- | --- |
| [project-captain](project-captain/SKILL.md) | The coordinator thread of a project |
| [planning](planning/SKILL.md) | From an idea to tickets that are ready to build |
| [pr-lead](pr-lead/SKILL.md) | One pull request from build to filing, with briefs for its helpers |
| [full-stop](full-stop/SKILL.md) | "Take this to an open pull request, and do not merge it" |
| [leaving-pr-comments](leaving-pr-comments/SKILL.md) | Marks comments that an agent wrote |
| [catch-up](catch-up/SKILL.md) | Where does this old thread stand? |
| [change-t3code](change-t3code/SKILL.md) | Contributing to T3 Code from a fork |
| [factory](factory/SKILL.md) | Starts and follows T3 Code workflows for unattended work |
| [manage-fleet](manage-fleet/SKILL.md) | Works through the machine runbooks |
| [disk-cleanup](disk-cleanup/SKILL.md) | Finds what can go, and lets you choose |
| [gui-session](gui-session/SKILL.md) | Desktop apps on a server without a screen |
| [windows-vm](windows-vm/SKILL.md) | Tests on Windows |
| [android-emulator](android-emulator/SKILL.md) | Tests on Android |
| [evidence-charts](evidence-charts/SKILL.md) | Measurements that a reader can trust |
| [html-communication](html-communication/SKILL.md) | Plans and reports as readable pages |

Commands that start with `rig-` are explained in [docs/helpers.md](../docs/helpers.md). Most of them are yours to write.

How a skill gets from this repository into an agent's work:

```mermaid
flowchart LR
  edit[Edit a skill<br/>in Git] --> sync[rig-sync-skills]
  sync --> claude[Claude's folder]
  sync --> codex[Codex's folder]
  claude --> thread[New thread sees<br/>name and description]
  codex --> thread
  thread --> match{Task matches?}
  match -- yes --> read[Reads the whole skill]
  match -- no --> skip[Costs almost nothing]
```

## What makes a skill earn its place

- **The description says when to use it, and when not to.** It is the only part an agent always sees.
- **It holds what a good model cannot know:** your commands, your limits, your decisions. Leave out general advice.
- **It says when the work is done** and how to clean up.
- **Details go in `references/` or in a command's `--help`.**
- **Test it.** Run the same task with and without the skill. Delete the skill when you see no difference; models improve, and old advice starts to get in the way.

## Credits

[`leaving-pr-comments`](leaving-pr-comments/SKILL.md) comes from [tstack](https://github.com/t3dotgg/tstack) and keeps its [MIT license](leaving-pr-comments/LICENSE). Only its description differs. `catch-up` and `full-stop` are rewrites of ideas from the same collection.
