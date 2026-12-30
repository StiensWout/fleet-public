---
name: android-emulator
description: Build, install and test Android apps on the server's shared emulator. Use for Gradle, React Native and Expo Android builds, APK installs, and tests or screenshots on Android.
---

# Android emulator

The SDK and one emulator are on the server, and every agent shares that emulator. When another session has it, wait.

## Test

1. Call `device_list`, then `device_open` on the `local` host. Use the command that it returns for every tap, text and screenshot, so that the user can watch in the Device panel.
2. Build with `rig-android gradle assembleRelease`. A release build contains its JavaScript and needs no Metro. The emulator is x86_64, so the APK needs native code for x86_64.
3. Install with `rig-android install <apk>`.
4. Serve backends from your checkout, and make each port reachable: `adb reverse tcp:<port> tcp:<port>`. The app finds it at `http://127.0.0.1:<port>`.
5. It is done when the app shows the expected state and `device_screenshot` confirms it.

## Clean up

Also after a failed run:

1. Stop your servers by process ID, and remove your ports with `adb reverse --remove tcp:<port>`.
2. Uninstall what you installed only for this check.
3. Close your session with `device_close` and `shutdown: true`.
