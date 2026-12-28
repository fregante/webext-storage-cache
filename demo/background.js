// Importing the library in the background enables the automatic purging of expired items
// eslint-disable-next-line import-x/no-unassigned-import
import 'webext-storage-cache';

chrome.action.onClicked.addListener(async () => {
	await chrome.runtime.openOptionsPage();
});
