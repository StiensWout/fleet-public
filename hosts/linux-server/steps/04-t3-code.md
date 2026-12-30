# 04 T3 Code

Run as `agents` over SSH, so that `systemctl --user` works.

## 04.1 Install T3 Code

**Check:** `t3 --version` exits 0 → done.

**Do:** read the installer before you run it.
```bash
tmp="$(mktemp -d)"
curl -fsSL -o "$tmp/install.sh" https://t3.codes/install.sh
less "$tmp/install.sh"
sh "$tmp/install.sh"
```

**Verify:** `t3 --version` prints a version.

## 04.2 Service settings

T3 Code rewrites its own unit when it updates. Your settings go in a drop-in beside it, which it leaves alone.

**Check:** `systemctl --user cat t3code.service | grep -q T3CODE_HOST` exits 0 → skip to Verify.

**Do:**
```bash
mkdir -p ~/.config/systemd/user/t3code.service.d
cat > ~/.config/systemd/user/t3code.service.d/local.conf <<'EOF'
[Unit]
# Keep trying after repeated failures instead of giving up.
StartLimitIntervalSec=0

[Service]
RestartSteps=4
RestartMaxDelaySec=60
Environment=T3CODE_HOST=127.0.0.1
Environment=T3CODE_PORT=3773
# Services do not read your shell profile, so name every folder agents need.
Environment=PATH=%h/.local/bin:/usr/local/bin:/usr/bin:/bin
EOF
systemctl --user daemon-reload
```

**Verify:** after 04.3, `systemctl --user show t3code.service -p Environment` lists the host and port.

## 04.3 Run it as a service

**Check:** `systemctl --user is-active t3code.service` prints `active` → skip to Verify.

**Do:**
```bash
t3 service install
```

**Verify:** `t3 service status` reports no problem, `curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3773/` prints `200`, and `ss -Hltn 'sport = :3773'` shows the loopback address only.

## 04.4 Cap one agent session

Without a limit, one runaway command can take the whole machine. T3 Code starts each agent session in its own systemd scope, so one drop-in covers all of them. Set it well above what a normal session uses.

**Check:** `test -f /etc/systemd/user/t3code-.scope.d/50-limit.conf` exits 0 → skip to Verify.

**Do:** as `operator`, and with a number that fits your machine. The limit also applies to sessions that are already open, so first check that none is above it.
```bash
sudo mkdir -p /etc/systemd/user/t3code-.scope.d
printf '[Scope]\nMemoryMax=16G\n' | sudo tee /etc/systemd/user/t3code-.scope.d/50-limit.conf
```
Then run `systemctl --user daemon-reload` as `agents`.

**Verify:** in a new session, `systemctl --user show 't3code-*.scope' -p Id,MemoryMax` shows the limit.

## 04.5 Protect the server process

**Do (You):** run `t3 service protect` as `agents`, in a terminal. It asks for `sudo`, which `agents` does not have: allow it for this one command, and take it away again afterwards.

**Verify:** it reports that the server is protected.

## 04.6 Project settings

In T3 Code, add each repository as a project and set:

- **New threads:** worktree, so that two agents never share a checkout.
- **Setup script:** install dependencies when a worktree is made, for example `pnpm install --frozen-lockfile`.
- **Storage cleanup:** remove worktrees whose pull request merged or whose thread was settled, and keep those with uncommitted changes.

**Verify:** a new thread starts in its own worktree with dependencies installed.
