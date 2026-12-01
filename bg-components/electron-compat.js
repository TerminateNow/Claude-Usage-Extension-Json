import '../lib/browser-polyfill.min.js';
import { isElectron, StoredMap } from './utils.js';

const electronAlarms = new StoredMap('electronAlarms');

// The launcher's Node side listens to the claude.ai tab's console: a line starting with one of its
// prefixes (CUT_ALARM:, CUT_NOTIFICATION:, CUT_USAGE_JSON:) followed by JSON is a command.
async function sendToLauncher(prefix, data) {
	const tabs = await chrome.tabs.query({ url: '*://claude.ai/*' });
	if (tabs.length === 0) return false;
	await chrome.scripting.executeScript({
		target: { tabId: tabs[0].id },
		func: (prefix, data) => {
			console.log(prefix + JSON.stringify(data));
		},
		args: [prefix, data]
	});
	return true;
}

export async function clearAlarm(name) {
	if (!isElectron) {
		return browser.alarms.clear(name);
	} else {
		// Clear from persistent storage
		await electronAlarms.delete(name);

		// Tell Node to clear it
		await sendToLauncher('CUT_ALARM:', {
			action: 'clear',
			name: name
		});
	}
}

export async function getAlarm(name) {
	if (!isElectron) {
		return browser.alarms.get(name);
	} else {
		// Return from persistent storage
		return await electronAlarms.get(name);
	}
}

export async function scheduleAlarm(name, options) {
	if (!isElectron) {
		browser.alarms.create(name, options);
	} else {
		// Electron - pass full options
		await sendToLauncher('CUT_ALARM:', {
			action: 'create',
			name: name,
			...options  // Spread all options (when, periodInMinutes, delayInMinutes)
		});
	}
}

export async function createNotification(options) {
	if (!isElectron) {
		// Real Chrome - create notification directly
		return chrome.notifications.create(options);
	} else {
		// Electron - inject console.log directly
		await sendToLauncher('CUT_NOTIFICATION:', options);
	}
}

// Electron only: asks the launcher to write the usage JSON file. data is
// { dir, fileName, rate_limits } (see usage-json.js). False if there was no claude.ai tab to send
// it through.
export async function writeUsageJsonFile(data) {
	if (!isElectron) return false;
	return sendToLauncher('CUT_USAGE_JSON:', data);
}
