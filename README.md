# fleet-public

This is how I run [T3 Code](https://github.com/pingdotgg/t3code) across my machines. Coding agents do most of the work, and I make the decisions.

**Adapt it, don't copy it.** My real setup is private, so this is a trimmed version. The user names, host names and some details differ from what I run. I haven't run these runbooks from start to finish in this form, so read a step before you let an agent loose on it. Take what's useful and change the rest.

## The idea in one minute

- **One Linux server is always on and runs everything.** T3 Code, the agents, my repositories and the worktrees all live there. I can close my laptop and the work goes on.
- **My other devices are just clients.** They open T3 Code on the server over Tailscale, at home or away. They have no provider logins and no checkouts.
- **My Mac mini helps out with Apple work.** Agents on the server reach it over SSH for Xcode builds and simulators. They have their own account there, so they stay out of my way.
- **The heavy and risky work goes to [boat.dev](https://boat.dev).** Whole test suites, benchmarks, running the app, and code from people I don't know all get a cloud VM there. Only the results, logs and screenshots come back, so none of it can take my server down.
- **Every machine has a runbook.** Each step has a check, an action and a verification, so an agent can work through it and safely start again.
- **Skills hold the way I like to work.** Every agent gets the same instructions and skills from one repository, whichever provider it comes from.
- **I talk to one thread, the native T3 Captain.** It is a T3 Code feature and covers all my projects. It gives each task its own thread and comes back to me with results and decisions.

```mermaid
flowchart LR
  subgraph clients [Clients]
    air[MacBook Air]
    phone[Phone]
    mini[Mac mini<br/>my own account]
  end
  subgraph server [Linux server]
    t3[T3 Code]
    captain[Native T3 Captain<br/>one for all projects]
    tasks[Task threads<br/>one worktree each]
    factory[T3 Code workflows]
    t3 --> captain --> tasks
    t3 --> factory
  end
  subgraph mac [Mac mini]
    builder[Agent account<br/>Xcode and simulators]
  end
  subgraph boat [boat.dev, cloud VMs]
    untrusted[VM without my logins<br/>code from strangers]
    trusted[VM for my own code<br/>full suites, benchmarks, app runs]
  end
  clients -- Tailscale --> t3
  tasks -- SSH --> builder
  tasks -- pull requests to check --> untrusted
  tasks -- my own changes --> trusted
  factory --> trusted
```

## One task, from start to finish

```mermaid
flowchart TD
  ask([I ask for something]) --> captain[Native T3 Captain<br/>writes a brief]
  captain --> build[Task thread builds and tests<br/>in its own worktree]
  build --> review[A model from another provider reviews it]
  review -- real problems --> fix[Fix them once]
  review -- nothing serious --> pr[Open pull request]
  fix --> pr
  pr --> me{My call}
  me -- change it --> build
  me -- merge --> done([Done])
```

I'm in it at the start and at the end. In between, I only hear from an agent when it needs a decision.

## The machines

| Machine | Job |
| --- | --- |
| [Linux server](hosts/linux-server/RUNBOOK.md) | Always on. Runs T3 Code and every agent, and manages the others |
| [Mac mini](hosts/mac-mini/RUNBOOK.md) | My daily machine. Agents build and test Apple apps on it, in their own account |
| [MacBook Air](hosts/macbook-air/RUNBOOK.md) | A client. Agents never touch it |

## Where to start

1. [How the machines fit together](docs/architecture.md): roles, routes, trust boundaries and why.
2. [Orchestration](docs/orchestration.md): the native T3 Captain, delegated threads, and how work comes back.
3. [The factory](docs/factory.md): unattended work with T3 Code workflows, and [examples you can start from](examples/workflows/README.md).
4. [How to add a machine](HOW_TO_ADD_A_MACHINE.md): the short runbook for anything new.
5. [Skills](skills/README.md) and an [example agents file](examples/AGENTS.example.md).

## Layout

| Path | Contents |
| --- | --- |
| `docs/` | The concepts |
| `hosts/<machine>/` | A runbook per machine: target state, steps and status |
| `skills/` | The skills all my agents get |
| `examples/` | [Workflows](examples/workflows/README.md), an agents file and a machine log to adapt |
| `bin/` | Three small helpers that work as they are |
| `tests/` | Tests for those helpers |

The skills and runbooks also mention helpers that I left out, because they depend on your own hardware and services. [docs/helpers.md](docs/helpers.md) says what each one has to do, so you can write your own or ask an agent to.

## If you only take five things from this

1. Run agents on a machine that stays on, under a user that cannot touch your personal account.
2. Give every task its own thread and its own Git worktree.
3. Write machine changes as check, do, verify, and keep them in Git.
4. Queue heavy commands. A dozen agents running builds and tests at once will take the server down.
5. Let agents ask you before they delete, merge, or touch credentials and live data.

## License

[MIT](LICENSE). The skill `leaving-pr-comments` has [its own MIT license](skills/leaving-pr-comments/LICENSE).
