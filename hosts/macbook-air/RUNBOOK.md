# MacBook Air

The MacBook Air is a client: you work in the Linux server's T3 Code from it, and agents never reach it. Every step is **You:**.

## Target state

- Disk encryption on
- On the private network, key expiry on
- T3 Code connected to the Linux server by two routes
- No provider login, no copy of the repositories, and Remote Login off

## Steps

| Step | Do | Verify |
| --- | --- | --- |
| 01 | Turn on disk encryption, and keep the recovery key elsewhere | On a Mac, `fdesetup status` says that FileVault is on |
| 02 | Install Tailscale, sign in, name it `macbook-air`, use Tailscale DNS | `ping linux-server` finds an address |
| 03 | Install T3 Code and pair it ([step 05.3 of the Linux server](../linux-server/steps/05-client-routes.md#053-pair-a-device)) | It connects from home and from a phone hotspot |
| 04 | Check that no agent CLI is signed in here | Each CLI you have installed asks for a login |

If the MacBook Air is lost, remove it from the private network and revoke its session in T3 Code. No work is on it.
