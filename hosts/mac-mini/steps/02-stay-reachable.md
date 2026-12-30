# 02 Stay reachable

All of this is **You:**.

## 02.1 Private network from startup

The Tailscale app starts when its user logs in. For a Mac that must answer before that, run Tailscale as a system service instead.

**Check:** `tailscale status --self --peers=false` shows this Mac while you are logged out, seen over SSH → done.

**Do:** remove the app if you have it, then:
```bash
brew install tailscale
sudo brew services start tailscale
sudo tailscale up
```

In the admin console, name it `mac-mini` and turn off key expiry.

**Verify:** log out, and run `tailscale ping mac-mini` from the Linux server.

## 02.2 Awake with the display off

**Check:** `pmset -g | grep -E '^ *(sleep|womp|autorestart) '` shows `0`, `1` and `1` → done.

**Do:**
```bash
sudo pmset -a sleep 0 womp 1 autorestart 1
```

**Verify:** the Check shows those values.
