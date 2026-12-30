---
name: manage-fleet
description: Set up, change or check a machine from this repository's runbooks. Use before you run, write or edit a runbook step, and for every live change to a machine.
---

# Manage the fleet

Each machine is described by a runbook that an agent works through. The runbook and its files are the truth about that machine. A change that exists only on the machine is drift.

```
hosts/<machine>/
  RUNBOOK.md        target state and the list of steps
  steps/NN-name.md  the steps
  files/            files a step installs, at their target path, without secrets
  STATE.md          what runs now, and a log that only grows
```

## The form of a step

````markdown
## 07.2 Install the health check

**Check:** `cmp -s hosts/linux-server/files/usr/local/sbin/healthcheck /usr/local/sbin/healthcheck` exits 0 → already done, skip to Verify.

**Do:**
```bash
sudo install -m 0755 hosts/linux-server/files/usr/local/sbin/healthcheck /usr/local/sbin/healthcheck
```

**Verify:** `sudo healthcheck` prints `healthy`.
````

- **Check** makes the step safe to repeat. When it passes, never do the step again.
- **Verify** tests what the step is for, not that a command ran.
- **You:** marks what only a person can do. Give the exact clicks or commands, and wait.
- Say how to undo a step that is hard to undo.

## Work through it

1. Read `RUNBOOK.md` and the end of `STATE.md`.
2. Take the steps in order: check, do, verify.
3. Stop at the first verification that fails. Fix the cause, then repeat that step.
4. Add a row to `STATE.md`: date, step, result, and the versions or readings that matter.

## Change a machine

1. Name the machine and what will change. Get a yes for anything live, and a separate one for a restart, a deletion or a credential.
2. Edit the step and its files first, then apply them from the repository.
3. Compare the live file with the repository before you overwrite it. Someone else may have changed it.
4. Verify and log it in the same task.

## Rules

- Secrets have a name in the repository and a value in the password manager. Never print a value. Ask for a new one through T3 Code's private card.
- Provider logins exist on the server only. Never copy a login or T3 Code's data folder to a second machine.
- Restarting T3 Code stops every agent session, yours too. Report first, then schedule it from outside T3 Code.
- Keep a second way in while you change SSH, the network or the firewall.
- Client machines are off limits.
