# Launcher patch: usage JSON file

The desktop (Electron) build can write the current usage limits to a JSON file. An extension
can't write to disk in the desktop app, so the tracker asks the launcher to do it.
[Claude-WebExtension-Launcher](https://github.com/lugia19/Claude-WebExtension-Launcher) needs
this patch for that. Without it, the setting does nothing, and the settings show "No write
confirmed yet".

`usage-json-export.patch` was made against launcher commit `9cd0d83` (2026-11-04). It only
changes `resources/injections/generic/wrapper.js`:

```bash
cd Claude-WebExtension-Launcher
git apply /path/to/Claude-Usage-Extension/launcher-patch/usage-json-export.patch
```

Then rebuild the launcher and let it re-patch Claude.

## What it does

The tracker logs `CUT_USAGE_JSON:{"dir":…,"fileName":…,"rate_limits":…}` in the claude.ai tab.
This is the same console channel as `CUT_ALARM` and `CUT_NOTIFICATION`. The launcher then does
the following:

- It resolves the path. An empty folder means the home folder, and `~/…` and relative folders
  are resolved from the home folder. The file name must end in `.json` and can't contain a
  folder.
- It creates the folder and file if they're missing. If the file exists and holds a JSON object,
  only its `rate_limits` key is replaced and every other key is kept. A file that isn't a JSON
  object is left alone and reported as an error.
- It writes through a temporary file, so a reader never sees half a file.
- It reports the result back to the page (`electronUsageJsonWritten`), and the tracker shows that
  result in its settings.

Any script on claude.ai can write to the console, so the launcher treats the message as
untrusted. It rebuilds `rate_limits` from its numeric fields alone. The worst a forged message
can do is set or remove the `rate_limits` key of a `.json` file.

## Output

The output uses the same shape as Claude Code's status line input (`printf '%s' "$input"`),
limited to the part the tracker knows:

```json
{"rate_limits":{"five_hour":{"used_percentage":23.5,"resets_at":1738425600},"seven_day":{"used_percentage":41.2,"resets_at":1738857600}}}
```

`used_percentage` runs from 0 to 100, and `resets_at` is in Unix epoch seconds. Claude Code drops
a window once its `resets_at` time has passed, and the tracker does the same. When no window is
known, `rate_limits` is left out. The command `jq -r '.rate_limits.five_hour.used_percentage'`
therefore reads the file the same way it reads Claude Code's input.
