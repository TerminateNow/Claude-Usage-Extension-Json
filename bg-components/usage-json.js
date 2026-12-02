// Usage JSON export (Electron only): the usage limits, written to a file in the same shape as the
// JSON Claude Code passes its status line command (`printf '%s' "$input"`), so any script that
// reads `.rate_limits` from that input can read this file too.
//
// The extension can't touch the disk in the desktop app. It hands the data to the launcher, whose
// Node side does the write (CUT_USAGE_JSON in TerminateNow/Claude-WebExtension-Launcher's
// resources/injections/generic/wrapper.js), and the launcher reports back how it went
// (electronUsageJsonWritten -> 'usageJsonWritten').

export const USAGE_JSON_DEFAULT_FILE_NAME = 'claude-usage.json';

// Storage keys. Off by default; an empty folder means the home folder.
export const USAGE_JSON_KEYS = {
	enabled: 'usageJsonEnabled',
	dir: 'usageJsonDir',
	fileName: 'usageJsonFileName',
	status: 'usageJsonStatus',
};

// The file name as stored: trimmed, defaulted, and always ending in .json. Returns null for a name
// that tries to point into a folder, which the settings refuse (the folder has its own field).
export function normalizeUsageJsonFileName(name) {
	const trimmed = typeof name === 'string' ? name.trim() : '';
	if (!trimmed) return USAGE_JSON_DEFAULT_FILE_NAME;
	if (/[/\\]/.test(trimmed) || trimmed === '.' || trimmed === '..') return null;
	return trimmed.toLowerCase().endsWith('.json') ? trimmed : `${trimmed}.json`;
}

// UsageData -> Claude Code's `rate_limits`:
//   { five_hour: { used_percentage, resets_at }, seven_day: { used_percentage, resets_at } }
// used_percentage is 0-100, resets_at Unix epoch SECONDS. Like Claude Code, a window whose reset
// time has passed is dropped, and the whole object is null when no window is known (Claude Code
// then leaves `rate_limits` out). Claude Code has no fields for the per-model weekly limits or
// extra usage, so those are not exported.
export function toStatusLineRateLimits(usageData, now = Date.now()) {
	const windows = {
		five_hour: usageData?.limits?.session,
		seven_day: usageData?.limits?.weekly,
	};

	const rateLimits = {};
	for (const [key, limit] of Object.entries(windows)) {
		if (!limit || !Number.isFinite(limit.percentage)) continue;
		const resetsAt = Number.isFinite(limit.resetsAt) ? limit.resetsAt : null;
		if (resetsAt !== null && resetsAt <= now) continue;

		const window = { used_percentage: limit.percentage };
		if (resetsAt !== null) window.resets_at = Math.floor(resetsAt / 1000);
		rateLimits[key] = window;
	}
	return Object.keys(rateLimits).length > 0 ? rateLimits : null;
}
