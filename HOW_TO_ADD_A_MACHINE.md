# How to add a machine

The short runbook for a new laptop, Mac or server. Machines that need more get a runbook of their own under `hosts/`.

First decide which kind it is:

- **Client:** you use T3 Code from it. Agents never touch it. Do steps 1 to 4 and 7.
- **Worker:** agents run jobs on it over SSH. Do all steps except 4, unless you also use it yourself.

```mermaid
flowchart LR
  new([New machine]) --> base[Name it, encrypt it,<br/>join Tailscale<br/>steps 1 to 3]
  base --> kind{Will agents<br/>work on it?}
  kind -- no, a client --> pair[Pair T3 Code<br/>step 4]
  kind -- yes, a worker --> acct[Agent account and<br/>SSH key<br/>steps 5 and 6]
  pair --> check[No provider logins<br/>step 7]
  acct --> check
  check --> log[Write it down<br/>step 8]
```

## Target state

- A short, stable name, the same in the operating system, on the private network and in this repository.
- An encrypted disk.
- On the private network, and able to reach the server by name.
- No provider login. Agents run on the server, so those logins stay there.
- For a client: T3 Code connected to the server's environment.
- For a worker: a separate agent account without admin rights, reachable from the server by SSH key only.

## Steps

1. **Name it.** Choose the name, set it in the operating system, and add a row to the machine table in the README.
2. **Encrypt it.** Turn on FileVault, LUKS or BitLocker. Keep the recovery key somewhere other than on that machine.
3. **Join the private network.** Install Tailscale, sign in, set the machine name and check `tailscale ping linux-server`. Leave key expiry on for anything you carry around. Turn it off only for a machine that stays home and must return without you.
4. **Connect T3 Code.** Install the app. On the server, make a pairing link with `t3 pair`, and open it on the new machine. A pairing link is a credential: send it privately, and never put it in a log, a screenshot or a commit.
5. **Make the agent account.** Only for a worker. A standard account, no admin rights, SSH by key, limited to the private network. [The Mac mini's step 01](hosts/mac-mini/steps/01-agent-account.md) is an example.
6. **Let the server in.** Give the server's `agents` user its own key for this machine. Record the machine's host key from its own screen, so that the first connection does not have to trust anything. Then test it without a prompt:
   ```bash
   ssh -o BatchMode=yes builder@<name> 'exit 3'; echo $?   # 3
   ```
   An exit status of 3 proves both the login and that exit codes come through.
7. **Check what is not there.** No provider CLI is signed in, and nothing from the server's T3 Code data folder was copied over.
8. **Write it down.** Give it a `RUNBOOK.md` when it needs more than this page, and log what you did in its `STATE.md` ([example](examples/STATE.example.md)).

## Taking a machine away

Remove it from the private network, revoke its T3 Code session, delete its SSH key from the others, then remove its row. Do this first when a machine is lost, before you look for it.
