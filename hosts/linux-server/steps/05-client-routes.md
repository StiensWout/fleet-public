# 05 Client routes

T3 Code listens on the loopback address. This step gives your own devices a way in.

## 05.1 HTTPS on the private network

**You:** turn on MagicDNS and HTTPS certificates in the Tailscale admin console.

**Check:** `tailscale serve status` lists a proxy to port 3773 → skip to Verify.

**Do:** as `operator`:
```bash
sudo tailscale serve --bg 3773
```

Use `serve`, never `funnel`: `funnel` puts it on the public internet.

**Verify:** the address that `tailscale serve status` prints opens T3 Code on another of your devices, and does not open with Tailscale turned off there.

## 05.2 A second route

T3 Connect reaches the server through a relay when the private network does not work.

**You:** as `agents`, run `t3 connect` and follow the sign-in.

**Verify:** `t3 connect status` says that other devices can reach this machine.

## 05.3 Pair a device

**Do:** as `agents`, make one link per device and route. Give it a short life and a label you will recognize when you revoke it.
```bash
t3 auth pairing create --base-url https://<the address from 05.1> --ttl 15m --label "MacBook Air, Tailscale"
```

**You:** open the link on that device. In T3 Code's connection settings, put the private network above T3 Connect.

A pairing link gives full access to an environment where agents run commands. Treat it like a password.

**Verify:** the device lists one environment with both routes, and still connects with Tailscale off.
