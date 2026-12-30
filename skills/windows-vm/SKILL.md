---
name: windows-vm
description: Test on Windows in a throwaway VM on the server. Use for Windows builds, installers, PowerShell behavior, bugs that only show on Windows, and screenshots of an app there.
---

# Windows VMs

`rig-winvm` stands for your own command. It starts a Windows VM from a base image that never changes, and throws the VM away at `stop`. Read its `--help` first.

1. `rig-winvm start` prints the VM's ID. Add `--desktop` when you need to see an app.
2. Copy files in with `cp`. Run PowerShell with `run`, and check its exit status.
3. Open an app with `launch`, use its controls by name, and confirm each step with a screenshot.
4. `rig-winvm stop <id>`, also after a failure. Stop only your own.

The base image has development tools, so it is not a clean Windows. A runtime that a normal PC lacks can already be there. When you test an installer, check its dependencies separately and say so.

Windows needs a license or an evaluation image, and an evaluation ends. Tell the user when less than two weeks are left.
