# 03 Apple tools

## 03.1 Xcode

**You:** install Xcode, open it once, and run:
```bash
sudo xcodebuild -license accept
sudo xcodebuild -runFirstLaunch
sudo DevToolsSecurity -enable
sudo dseditgroup -o edit -a builder -t user _developer
```

**Verify:** from the Linux server, `ssh mac-mini 'xcodebuild -checkFirstLaunchStatus && DevToolsSecurity -status'` exits 0.

## 03.2 Node and build tools

Homebrew belongs to your account, so `builder` can use its tools and cannot install more. Install Node inside `builder`'s home. Commands over SSH read only `~/.zshenv`, so set the path there:

```bash
export PATH="$HOME/.local/bin:/opt/homebrew/bin:$PATH"
```

**Verify:** `ssh mac-mini 'command -v node npm pod'` prints three paths.

## 03.3 Simulators

Simulators belong to one account. Create one of each kind you test on, as `builder`, and delete the rest; they take a lot of disk space.

**Verify:** `ssh mac-mini 'xcrun simctl list devices available'` lists exactly those.

## 03.4 Signing

Simulator builds need no signing identity. If you sign for devices or the store, use a separate keychain for `builder`, or let your CI service sign. Never put your personal signing keys in the agent account.
