# fleet-public

A showcase of one way to run [T3 Code](https://github.com/pingdotgg/t3code) across several machines, with coding agents doing most of the work and one person deciding.

**Adapt, don't copy.** This is a trimmed, rewritten version of a private setup and mirrors the author's real one only loosely. The machine names, users and layouts are made up. Read it for the ideas, take the parts that fit, and change the rest. Nothing here installs itself, and the runbooks have not been run end to end in this rewritten form, so read each step before you let an agent run it.

## The idea in one minute

- **One always-on Linux server runs everything.** T3 Code, the agents, the repositories and the worktrees live there. Close your laptop and the work goes on.
- **Your other devices are clients.** They open the server's T3 Code over a private network. They hold no provider logins and no checkouts.
- **A Mac joins as a device host.** Agents on the server reach it over SSH for Xcode builds and simulators, in an account of their own.
- **Machines are described as runbooks.** Each step has a check, an action and a verification, so an agent can work through it and safely start again.
- **Skills carry the working habits.** Every agent, from any provider, gets the same instructions and the same skills from one repository.
- **A coordinator thread keeps the overview.** You talk to one "Captain" per project. It hands each task to a thread of its own and brings back results and decisions.

```mermaid
flowchart LR
  subgraph clients [Clients]
    heron[heron<br/>laptop]
    phone[phone]
    juniperUser[juniper<br/>owner's account]
  end
  subgraph server [basalt, Linux server]
    t3[T3 Code]
    captain[Captain thread]
    tasks[Task threads<br/>one worktree each]
    factory[T3 Code workflows]
    t3 --> captain --> tasks
    t3 --> factory
  end
  subgraph mac [juniper, Mac]
    builder[builder account<br/>Xcode and simulators]
  end
  vm[Throwaway VMs<br/>heavy or untrusted work]
  clients -- private network --> t3
  tasks -- SSH --> builder
  tasks --> vm
```

## The example machines

| Name | What it is | Job |
| --- | --- | --- |
| [basalt](hosts/basalt/RUNBOOK.md) | Linux server | Runs T3 Code and every agent, and manages the others |
| [juniper](hosts/juniper/RUNBOOK.md) | Desktop Mac, also someone's daily machine | Builds and tests Apple apps in a separate agent account |
| [heron](hosts/heron/RUNBOOK.md) | Laptop | Client only; agents never touch it |

## Where to start

1. [How the machines fit together](docs/architecture.md): roles, routes, trust boundaries and why.
2. [Orchestration](docs/orchestration.md): the Captain, delegated threads, and how work comes back.
3. [The factory](docs/factory.md): unattended work with T3 Code workflows.
4. [How to add a machine](HOW_TO_ADD_A_MACHINE.md): the short runbook for anything new.
5. [Skills](skills/README.md) and an [example agents file](examples/AGENTS.example.md).

## Layout

| Path | Contents |
| --- | --- |
| `docs/` | The concepts |
| `hosts/<machine>/` | A runbook per machine: target state, steps and status |
| `skills/` | The skills every agent gets |
| `examples/` | An agents file, a project table and a machine log to adapt |
| `bin/` | Three small helpers that work as they are |
| `tests/` | Tests for those helpers |

Skills and runbooks also name helpers that are **not** in this repository, because they depend on your hardware and services. [docs/helpers.md](docs/helpers.md) describes what each one must do, so you can write your own or ask an agent to.

## If you only take five things

1. Run agents on a machine that stays on, under a user that cannot touch your personal account.
2. Give every task its own thread and its own Git worktree.
3. Write machine changes as check, do, verify, and keep them in Git.
4. Queue heavy commands. A dozen agents running a full test suite at once will take the server down.
5. Keep deletions, credentials, live data and merges behind a person's explicit yes.

## License

[MIT](LICENSE). The skill `leaving-pr-comments` has [its own MIT license](skills/leaving-pr-comments/LICENSE).
