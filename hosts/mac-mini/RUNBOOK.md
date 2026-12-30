# Mac mini

This is also your daily machine. Agents build, test and screenshot Apple apps on it from [the Linux server](../linux-server/RUNBOOK.md), in an account of their own, without interrupting you.

## Target state

- FileVault on, and your account as the only admin
- A standard `builder` account without admin rights, reachable by SSH key from the Linux server only
- On the private network from startup, before anyone logs in
- Awake while the display sleeps
- Xcode installed, license accepted, and one simulator of each kind you test on
- One build at a time at low priority, and one simulator at a time
- No provider login and no GitHub token

## Steps

| Step | What | Who |
| --- | --- | --- |
| [01](steps/01-agent-account.md) | The `builder` account and Remote Login | You |
| [02](steps/02-stay-reachable.md) | Private network at startup, energy settings | You |
| [03](steps/03-apple-tools.md) | Xcode, simulators, Node | You, then agent |
| [04](steps/04-build-jobs.md) | Build queue and simulator queue | Agent |

## After a restart

With FileVault on, a Mac waits at its unlock screen after a restart, and agents cannot reach it until someone unlocks it. Plan for that: `sudo fdesetup authrestart` skips the screen once for a planned restart.
