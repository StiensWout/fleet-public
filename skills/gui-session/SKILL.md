---
name: gui-session
description: Run and operate a desktop app on a server without a screen, in a throwaway graphical session. Use for Electron or native Linux apps, file dialogs, tray menus and screen recordings. For web pages, use a browser tool instead.
---

# GUI sessions

`rig-gui` stands for your own command. It gives one task a private virtual screen with its own home folder, and deletes both at the end. Read its `--help` first.

## The loop

1. `rig-gui start` prints the session's ID.
2. `rig-gui launch <id> <window title> -- <app>` starts the app, waits for its window and takes a screenshot.
3. Prefer controls by name (`inspect`, `invoke`, `text`) over coordinates. Look at a new screenshot before each next action.
4. `rig-gui record <id> start <path>` and `stop` make a clip.
5. Always `rig-gui stop <id>`, also after a failure. Stop only your own.

Save what you want to keep outside the session, by absolute path.

## When a person has to do something

For a sign-in, open a live view and give the user its address in this thread only. The address is a credential. While they have control, do not read the screen, input or clipboard, and take no picture while a password or code is visible.

## Good to know

- Chromium's sandbox needs user namespaces, which some distributions restrict. Allow them for that one browser with a system profile instead of turning the sandbox off, unless the session is isolated and opens only your own app.
- Rendering without a graphics card is slow. Do not measure performance here.
- If an app disappears, check whether the session reached its memory limit.
