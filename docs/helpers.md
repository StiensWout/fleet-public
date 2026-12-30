# Helpers

Skills are short because the details sit in commands. An agent that can call `rig-gui start` does not need a page about virtual displays.

## Included

| Command | What it does |
| --- | --- |
| [`rig-run`](../bin/rig-run) | Queues heavy commands: `rig-run -- pnpm test`. A few slots, a free memory check and an optional memory limit |
| [`rig-sync-skills`](../bin/rig-sync-skills) | Copies `skills/` and `corefiles/AGENTS.md` to each agent's folder, and removes only what it installed |
| [`rig-public-check`](../bin/rig-public-check) | Looks for secrets, addresses and private names before you publish a repository like this one |

Each one prints its options with `--help`.

How `rig-run` lets commands take turns:

```mermaid
flowchart LR
  cmd([rig-run -- pnpm test]) --> nested{Already inside<br/>a queued command?}
  nested -- yes --> run[Run it]
  nested -- no --> mem{Enough free<br/>memory?}
  mem -- yes --> slot{Slot free?}
  slot -- yes --> run
  mem -- no --> wait[Wait a second]
  slot -- no --> wait
  wait --> mem
  run --> exit([Same exit status,<br/>slot is free again])
```

## Not included

The skills name these. They depend on your hardware and services, so here is what each one has to do. The names are examples.

| Command | Contract |
| --- | --- |
| `rig-gui` | Starts a private virtual screen, launches apps on it, takes screenshots and recordings, sends clicks and text, and deletes everything at `stop`. Ends by itself when idle |
| `rig-winvm` | Starts a Windows VM from a read-only base image, copies files, runs PowerShell with its real exit code, and throws the VM away |
| `rig-android` | Runs Gradle with the right SDK and installs an APK on the shared emulator |
| `rig-mac` | Mirrors the current checkout to the Mac, runs a command there with its real exit code, forwards ports and takes screenshots |
| `rig-mac-job` | On the Mac: runs one build at a time at low priority, so that your own work stays smooth |
| `rig-mac-device` | On the Mac: a queue for the simulator, first come, first served |
| `rig-vm` | A wrapper around [boat.dev](https://boat.dev). Gives a VM with a commit checked out, runs a command there and brings files back. `--untrusted` gives one without any login |
| `rig-chart` | Draws a chart or diagram from a data file in one house style |

## What makes a good helper

- It returns the exit status of the command it wraps.
- It gives each task its own space, and `stop` removes all of it.
- It cleans up after an agent that forgot, with an idle limit and a total limit.
- Two agents can call it at the same moment.
- `--help` is complete, so the skill can say "read the help" and stay short.
- When it refuses, it says what to do next.
