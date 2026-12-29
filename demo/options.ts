import {CachedValue, CachedFunction, globalCache} from 'webext-storage-cache';

const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

const item = new CachedValue<string>('demo-value', {
	maxAge: {seconds: 10},
});

const cachedTime = new CachedFunction('demo-function', {
	async updater(argument: string) {
		return `${argument} generated at ${new Date().toLocaleTimeString()}`;
	},
	maxAge: {seconds: 10},
	staleWhileRevalidate: {seconds: 10},
});

function onClick(id: string, callback: () => unknown) {
	$(`#${id}`).addEventListener('click', () => {
		(async () => {
			try {
				$('#result').textContent = `${id}: ${JSON.stringify(await callback())}`;
			} catch (error) {
				$('#result').textContent = `${id}: ${(error as Error).message}`;
			}
		})();
	});
}

onClick('set', async () => item.set($<HTMLInputElement>('#value').value));
onClick('get', async () => item.get());
onClick('delete', async () => item.delete());
onClick('call', async () => cachedTime.get($<HTMLInputElement>('#argument').value));
onClick('clear', async () => globalCache.clear());

async function showStorage() {
	const storage = await chrome.storage.local.get();
	$('#storage').textContent = JSON.stringify(storage, undefined, '\t');
}

chrome.storage.onChanged.addListener(() => {
	void showStorage();
});
await chrome.storage.local.set({unrelated: true});
await showStorage();
