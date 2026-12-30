# How the machines fit together

## Roles

**The Linux server** is the only machine that has to stay on. It runs T3 Code as a background service, so threads outlive any client. Repositories, worktrees and agent CLIs are all on it, and so are the provider logins. It also manages the other machines: agents work through their runbooks from here.

**The Mac mini** exists because Apple's tools only run on macOS. It is also your daily machine, so agents get a standard account without admin rights. T3 Code on the server lists the Mac as a *device host*, which puts its simulators in the Device panel. Source stays on the server and is mirrored to the Mac for each build.

**The MacBook Air** and phones are clients. They hold nothing the setup needs, so losing one costs a sign-in and no work.

## Routes

A client can hold several routes to the same T3 Code environment and uses the first one that works. A good order is:

1. A private network such as Tailscale, which works at home and away.
2. T3 Connect as a fallback, when the private network is down or not installed.

```mermaid
flowchart LR
  client[Client] --> q{Tailscale<br/>reachable?}
  q -- yes --> serve[tailscale serve<br/>HTTPS]
  q -- no --> connect[T3 Connect<br/>relay]
  subgraph server [Server]
    serve --> t3[T3 Code<br/>loopback only]
  end
  connect --> t3
```

T3 Code itself listens on the loopback address only. A proxy (`tailscale serve` in [the example](../hosts/linux-server/steps/05-client-routes.md)) puts HTTPS in front of it, and no port is open to the internet.

## Where boat.dev fits

[boat.dev](https://boat.dev) rents Linux VMs for agents. It is the place for work that is too heavy or too risky for the server:

| Work | Where it runs |
| --- | --- |
| Editing, Git, the tests beside a change | The server |
| Whole test suites, benchmarks, running the app for a screenshot | A boat.dev VM |
| Installing or running someone else's code | A boat.dev VM without your logins |
| Xcode and iOS simulators | The Mac |

The same choice as a chart:

```mermaid
flowchart TD
  start([An agent wants to run something]) --> whose{Who wrote<br/>the code?}
  whose -- a stranger --> untrusted[boat.dev VM<br/>without logins]
  whose -- us --> apple{Needs macOS?}
  apple -- yes --> mac[The Mac<br/>one build at a time]
  apple -- no --> size{How heavy?}
  size -- a few tests --> direct[The server<br/>right away]
  size -- a build --> queue[The server<br/>through rig-run]
  size -- full suite, benchmark<br/>or the app itself --> trusted[boat.dev VM]
```

The agent stays on the server and sends only a command to the VM. The code goes there, and results, logs and screenshots come back. For a single command:

```bash
boat run --push . -- sh -c 'pnpm install --frozen-lockfile && pnpm test'
```

This starts a new VM, copies the checkout, runs the command, deletes the VM and returns the command's exit status. It copies the files without the Git history, so a check that compares with main needs a clone on the VM instead. For someone else's code, add `--no-env`, so that none of your stored secrets are in the VM. Turning Git hooks off and reading the diff first still apply.

For a whole pull request, keep one VM until it is filed instead of a new one per command. Dependencies are then installed once. VMs cost money while they run, so stop them when the work is done.

## Users

| User | Machine | Can do |
| --- | --- | --- |
| `operator` | server | A person's account, with `sudo` |
| `agents` | server | Runs T3 Code and every agent. Owns the repositories. No `sudo` by default |
| `builder` | Mac | Agent jobs only. Standard account, no admin rights, SSH by key |

Agents can run any command their user can run. The user account is therefore the real permission boundary; instructions in a prompt are not one. Decide what `agents` may reach before you decide what to tell the agents.

Giving `agents` passwordless `sudo` makes the server easier to manage and removes that boundary. If you want agents to manage the machine, consider a short list of allowed commands instead.

## Trust boundaries worth keeping

- **Provider logins** exist on the server only, made with each provider's own login command. Never copy a login file to a second machine: both sides refresh the same token and sign each other out. Check each provider's terms before you share or automate an account.
- **Secrets** live in a password manager with a machine account. The repository holds their names, never their values. See [secrets](#secrets).
- **Someone else's code** never runs on the server. A pull request from a stranger can run its own install scripts, tests and Git hooks. Read the diff first, turn hooks off, and use a [boat.dev VM](#where-boatdev-fits) that holds none of your logins.
- **Your own session on the Mac** is off limits to agents, and so is every client machine.

## Secrets

A runbook step says `read example-upload-token from the password manager`. It pipes the value straight into a file that already has the right owner and mode:

```bash
sudo install -o root -g agents -m 0640 /dev/null /etc/example/upload.env
your-secret-command get example-upload-token | sudo tee /etc/example/upload.env >/dev/null
```

That way the value never reaches the terminal, the shell history, a log or a commit. When only a person can provide a value, T3 Code can ask for it in a private card instead of the chat.

## How a runbook works

Every step has the same shape, so an agent can stop halfway and start again without doing anything twice.

```mermaid
flowchart LR
  read[Read the runbook<br/>and the log] --> check{Check:<br/>already done?}
  check -- no --> do[Do]
  do --> verify{Verify:<br/>does it work?}
  check -- yes --> verify
  verify -- yes --> log[Log it]
  log --> next[Next step]
  next --> check
  verify -- no --> cause[Stop and<br/>fix the cause]
  cause --> check
```

The [`manage-fleet`](../skills/manage-fleet/SKILL.md) skill has the exact form.

## What limits how much runs at once

Memory runs out before anything else does. Three layers help, from cheap to thorough:

1. A queue for heavy commands. [`bin/rig-run`](../bin/rig-run) is a small one.
2. A memory cap per agent session, so a runaway command ends itself and not its neighbours ([step 04.4](../hosts/linux-server/steps/04-t3-code.md#044-cap-one-agent-session)).
3. [boat.dev](#where-boatdev-fits) for whole suites, benchmarks and anything that starts the app.

T3 Code also has `t3 service protect`, which makes the kernel kill the T3 Code server late when memory runs out.
