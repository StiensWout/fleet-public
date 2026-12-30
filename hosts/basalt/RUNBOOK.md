# basalt

An example Linux server that runs T3 Code and every agent, and manages the other machines. The commands assume Ubuntu Server LTS with systemd.

## Target state

- Users `operator` (a person, with `sudo`) and `agents` (T3 Code and every agent, without `sudo`)
- SSH by key only, reachable over the private network only
- Node, pnpm, Git, GitHub CLI and the agent CLIs on the path of `agents`, also for non-interactive shells
- The same instructions and skills for every agent, copied from this repository
- T3 Code as a background service of `agents`, on the loopback address, restarted when it crashes
- A memory limit per agent session, and a queue for heavy commands
- HTTPS access for your own devices, with nothing open to the internet
- juniper registered as a device host
- Health checks, backups with a tested restore, and automatic worktree cleanup

## Steps

An agent works through these with the [`manage-fleet`](../../skills/manage-fleet/SKILL.md) skill: check, do, verify, log. Steps marked **You:** need a person.

| Step | What | Who |
| --- | --- | --- |
| [01](steps/01-access.md) | Users, SSH, private network, firewall | You, then agent |
| [02](steps/02-agent-tools.md) | Toolbox, agent CLIs, command queue | Agent, you sign in |
| [03](steps/03-agent-config.md) | Instructions, skills, settings | Agent |
| [04](steps/04-t3-code.md) | T3 Code as a service, with limits | Agent |
| [05](steps/05-client-routes.md) | Routes and pairing | Agent, you pair |
| [06](steps/06-mac-device-host.md) | The Mac as a device host | Agent |
| [07](steps/07-upkeep.md) | Health, updates, backups, cleanup | Agent |

## Before you restart anything

Restarting T3 Code stops every running agent session, including the one that asks for it. Finish and report first, then let systemd do it a little later, as `agents`:

```bash
systemd-run --user --on-active=2min systemctl --user restart t3code.service
```
