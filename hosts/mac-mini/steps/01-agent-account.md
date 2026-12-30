# 01 Agent account

All of this is **You:**, in your own admin account. Agents never get an admin password.

## 01.1 Create the account

**Check:** `id builder` exits 0 → skip to Verify.

**Do:**
```bash
sudo sysadminctl -addUser builder -fullName "Builder" -shell /bin/zsh -home /Users/builder -password -
sudo createhomedir -c -u builder
```

`-password -` asks for a password. Use a long random one and keep it in your password manager.

**Verify:** `dsmemberutil checkmembership -U builder -G admin` says that the user is not a member.

## 01.2 Log in once

Log in to `builder` once with fast user switching, skip the Apple ID, and switch back without logging out. This creates its keychain and a graphical session for later.

**Verify:** `sudo test -f /Users/builder/Library/Keychains/login.keychain-db` exits 0.

## 01.3 Remote Login for that account only

**Do:** System Settings > General > Sharing > Remote Login: turn it on, choose **Only these users**, remove the administrators and add **Builder**. Leave full disk access for remote users off. Then allow keys only:

```bash
sudo tee /etc/ssh/sshd_config.d/010-agents.conf >/dev/null <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
AllowUsers builder
EOF
sudo sshd -t
```

Use the private network's access rules to let only the Linux server reach port 22.

**Verify:** `sudo sshd -T | grep -E '^(passwordauthentication|kbdinteractiveauthentication|allowusers)'` prints `no`, `no` and `builder`.

## 01.4 Install the Linux server's key

**Do:** put the Linux server's public key (its step 06.1) in `/Users/builder/.ssh/authorized_keys`, on one line that starts with `restrict,port-forwarding,pty`. The folder has mode `0700`, the file `0600`, both owned by `builder`.

**Verify:** `ssh mac-mini true` works from the Linux server.

## 01.5 Read out the host key

**Do:** run this on the Mac itself, and give the output to the agent on the Linux server:
```bash
cat /etc/ssh/ssh_host_ed25519_key.pub
```

**Verify:** the Linux server's step 06.2 connects without asking to trust a key.
