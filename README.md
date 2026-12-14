# Claude Usage Tracker Extension

Track your Claude.ai token usage across conversations with this browser extension.

Also check out my other extension, [[Claude QoL](https://github.com/lugia19/Claude-QoL)] (includes summarizing, TTS, STT and way more).

## Overview

This extension helps you monitor how much of your Claude usage quota remains. It calculates token consumption from various sources including uploaded files, project knowledge, chat history, and AI responses.

## Installation

### Chrome
[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/knemcdpkggnbhpoaaagmjiigenifejfo.svg)](https://chrome.google.com/webstore/detail/claude-usage-tracker/knemcdpkggnbhpoaaagmjiigenifejfo)

### Firefox
[![Mozilla Add-on](https://img.shields.io/amo/v/claude-usage-tracker.svg)](https://addons.mozilla.org/firefox/addon/claude-usage-tracker)

### Desktop Client

[MacOS/Windows installer](https://github.com/lugia19/Claude-WebExtension-Launcher/releases/latest)

## Features

The extension tracks token usage from:

- **Files** - Documents uploaded to chats
- **Projects** - Knowledge files and custom instructions
- **Personal preferences** - Your configured settings
- **Message history** - Full conversation context, including the results of tools Claude ran (they stay in context for later messages)
- **System prompts** - Enabled tools (analysis, artifacts) on a per-chat basis
- **MOST MCPs/Integrations** - There are some limitations in cases where a "Knowledge" object is returned that I can't access, such as with web search

Limitations:
- **Web search results** - The full results are not exposed in the conversation history, so I can't track them properly
- **Research** - Most of it happens on the backend, so I can't track it
 
Token calculation is handled either through Anthropic's API (if you provide your key) or via [gpt-tokenizer](https://github.com/niieani/gpt-tokenizer).

## Usage JSON file (desktop app)

The desktop version can write your current 5-hour and 7-day usage limits to a JSON file. The
file uses the same format as the `rate_limits` part of the JSON that Claude Code passes to its
status line command. To turn it on, open the tracker's settings and use **Usage JSON file**. It's
off by default. You can set the folder (default: your home folder) and the file name (default:
`claude-usage.json`). A missing file is created. The file is refreshed on every message, every 3
minutes, and whenever the window gets focus.

An extension can't write files in the desktop app, so the launcher does the write. This needs
[TerminateNow/Claude-WebExtension-Launcher](https://github.com/TerminateNow/Claude-WebExtension-Launcher),
which handles the tracker's `CUT_USAGE_JSON` message. With the upstream launcher, the setting does
nothing, and the settings show "No write confirmed yet".

## Staying in sync with the original (this fork)

The **Sync upstream** workflow (`.github/workflows/sync-upstream.yml`) checks every hour from 05:41 to 16:41 UTC. GitHub often runs scheduled workflows hours late or skips them, so it checks more than once a day. When there's nothing new, a check takes seconds. It merges new commits from [lugia19/Claude-Usage-Extension](https://github.com/lugia19/Claude-Usage-Extension) into `main`, builds, and pushes only if both succeed. When the merged commits bring a new upstream version, it also publishes the release the launcher installs. It builds the `common` submodule commit upstream pinned, even if `claude-ext-common` has moved on since. `release.yml` does the same.

If the merge conflicts or the build fails, nothing is pushed, the run fails, and GitHub emails you. Later checks skip the same failed merge, so you get one email, not one an hour. They try again when upstream adds a commit, when you push to `main`, or after a week. To fix it, merge by hand, then release with **Actions → Release → Run workflow**. You can start a sync yourself from **Actions → Sync upstream → Run workflow**, which always tries.

## Privacy

The extension fetches your organization ID from claude.ai to synchronize usage data across devices using Firebase. For full details, see the [privacy policy](PRIVACY.md).

## UI

Most elements in the chat UI (Namely the length, cost, estimate, caching status) have a tooltip explaining them further.

![Claude Usage Tracker UI](https://github.com/lugia19/Claude-Usage-Extension/blob/main/ui_screenshot.png?raw=true)

## Building from source

Shared code lives in the [claude-ext-common](https://github.com/lugia19/claude-ext-common) submodule, so clone with `git clone --recurse-submodules` (or run `git submodule update --init` in an existing clone). Then run build.bat on Windows or ./build.sh on Linux/macOS, which produce Chrome, Firefox and Electron zips in `web-ext-artifacts/`. Both scripts require node and web-ext to be installed.
