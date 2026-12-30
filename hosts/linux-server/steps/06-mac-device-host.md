# 06 The Mac mini as a device host

Needs the Mac mini's steps [01](../../mac-mini/steps/01-agent-account.md) to [03](../../mac-mini/steps/03-apple-tools.md). Run as `agents`.

## 06.1 A key just for the Mac

**Check:** `test -f ~/.ssh/mac-mini_ed25519` exits 0 → done.

**Do:**
```bash
ssh-keygen -t ed25519 -N "" -C "agents@linux-server for mac-mini" -f ~/.ssh/mac-mini_ed25519
```

**You:** install the public half on the Mac mini with its step 01.4.

## 06.2 Alias with a pinned host key

**Check:** `ssh -o BatchMode=yes mac-mini true` exits 0 → skip to Verify.

**Do:** put the host key that you read from the Mac mini's own screen (its step 01.5) in `~/.ssh/mac-mini.known_hosts`, as `mac-mini ssh-ed25519 <key>`. Then add to `~/.ssh/config`:
```
Host mac-mini
  User builder
  IdentityFile ~/.ssh/mac-mini_ed25519
  IdentitiesOnly yes
  HostKeyAlias mac-mini
  UserKnownHostsFile ~/.ssh/mac-mini.known_hosts
  StrictHostKeyChecking yes
```

**Verify:** `ssh mac-mini 'exit 3'; echo $?` prints `3`, and `ssh mac-mini id -un` prints `builder`.

## 06.3 Register it in T3 Code

**Check:** in a thread, `device_list` shows `mac-mini` as ready → done.

**Do:** add an SSH device host with the target `mac-mini` in T3 Code's settings. T3 Code installs its device tools in `builder`'s home by itself.

**Verify:** `device_open` on a simulator and `device_screenshot` return a real picture, and nothing appears on your own screen there. Close it with `device_close` and `shutdown: true`.
