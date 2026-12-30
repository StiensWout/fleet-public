# 06 The Mac as a device host

Needs juniper's steps [01](../../juniper/steps/01-agent-account.md) to [03](../../juniper/steps/03-apple-tools.md). Run as `agents`.

## 06.1 A key just for the Mac

**Check:** `test -f ~/.ssh/juniper_ed25519` exits 0 → done.

**Do:**
```bash
ssh-keygen -t ed25519 -N "" -C "agents@basalt for juniper" -f ~/.ssh/juniper_ed25519
```

**You:** install the public half on the Mac with juniper's step 01.4.

## 06.2 Alias with a pinned host key

**Check:** `ssh -o BatchMode=yes juniper true` exits 0 → skip to Verify.

**Do:** put the host key that the owner read from the Mac's own screen (juniper 01.5) in `~/.ssh/juniper.known_hosts`, as `juniper ssh-ed25519 <key>`. Then add to `~/.ssh/config`:
```
Host juniper
  User builder
  IdentityFile ~/.ssh/juniper_ed25519
  IdentitiesOnly yes
  HostKeyAlias juniper
  UserKnownHostsFile ~/.ssh/juniper.known_hosts
  StrictHostKeyChecking yes
```

**Verify:** `ssh juniper 'exit 3'; echo $?` prints `3`, and `ssh juniper id -un` prints `builder`.

## 06.3 Register it in T3 Code

**Check:** in a thread, `device_list` shows `juniper` as ready → done.

**Do:** add an SSH device host with the target `juniper` in T3 Code's settings. T3 Code installs its device tools in `builder`'s home by itself.

**Verify:** `device_open` on a simulator and `device_screenshot` return a real picture, and nothing appears on the owner's screen. Close it with `device_close` and `shutdown: true`.
