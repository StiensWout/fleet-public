# 04 Build jobs

You work on this Mac too, so agents take turns and stay in the background.

## 04.1 One build at a time

Write a small wrapper, called `rig-mac-job` in this repository, that:

- waits for a lock and says who holds it
- runs the command under `taskpolicy -c background`, which keeps it on the efficiency cores
- runs directly when it is already inside another job, so that nested calls do not deadlock
- deletes the oldest `DerivedData` folders above a size limit before it starts
- returns the command's exit status

**Verify:**
```bash
ssh mac-mini 'rig-mac-job sh -c "exit 7"'; echo $?   # 7
```
Start two at once, and see the second one wait. Then work on the Mac yourself during a full build. If you notice it, the limit is too loose.

## 04.2 One simulator at a time

Several agents that each boot a simulator slow everything down and take each other's screen. Put a first come, first served queue in front (`rig-mac-device wait '<run title>'`), and free the slot when the simulator shuts down.

**Verify:** a second `wait` names the holder and returns after the first one is released.

## 04.3 Mirror, do not work

Checkouts and commits stay on the Linux server. `rig-mac` copies the current checkout to the Mac, runs one command there and returns its output. A daily job removes copies that have not been used for a few days.

**Verify:** `rig-mac run -- git status --short` prints the same on both machines.
