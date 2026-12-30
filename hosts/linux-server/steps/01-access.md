# 01 Access

Keep a console or a second SSH session open during this step, so that a mistake does not lock you out.

## 01.1 Users

**Check:** `id agents && ! id -nG agents | grep -qw sudo` exits 0 → skip to Verify.

**Do:**
```bash
sudo adduser --disabled-password --gecos "" agents
sudo loginctl enable-linger agents   # its services run while nobody is logged in
```

**Verify:** `loginctl show-user agents --property=Linger --value` prints `yes`.

## 01.2 Join the private network

**You:** install Tailscale from its own documentation, run `sudo tailscale up`, sign in, name the machine `linux-server` and turn off key expiry for it.

**Verify:** `tailscale ping linux-server` answers from another of your devices.

## 01.3 SSH by key only

**You:** first put your public key in `~operator/.ssh/authorized_keys` and `~agents/.ssh/authorized_keys`, and check that both logins work with it.

**Check:** `sudo sshd -T | grep -E '^(passwordauthentication|kbdinteractiveauthentication|permitrootlogin) '` prints `no` three times → skip to Verify.

**Do:**
```bash
sudo tee /etc/ssh/sshd_config.d/00-linux-server.conf >/dev/null <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
AllowUsers operator agents
EOF
sudo sshd -t && sudo systemctl reload ssh
```

**Verify:** a new key login works, and `ssh -o PubkeyAuthentication=no operator@linux-server true` is refused.

## 01.4 Firewall

**Check:** `sudo ufw status verbose` shows `Default: deny (incoming)` and a rule for `tailscale0` → done.

**Do:**
```bash
sudo ufw default deny incoming
sudo ufw allow in on tailscale0
sudo ufw enable
```

Limit further who can reach what in the private network's own access rules.

**Verify:** `ssh operator@linux-server true` works over the private network, and the machine's other addresses do not answer on port 22.
