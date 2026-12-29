import {CachedValue, CachedFunction, globalCache} from 'webext-storage-cache';

const item = new CachedValue('demo-value', {
	maxAge: {seconds: 10},
});

const getTime = new CachedFunction('demo-function', {
	async updater(argument) {
		return `${argument} generated at ${new Date().toLocaleTimeString()}`;
	},
	maxAge: {seconds: 10},
	staleWhileRevalidate: {seconds: 10},
});

function onClick(id, callback) {
	document.querySelector(`#${id}`).addEventListener('click', async () => {
		const result = document.querySelector('#result');
		try {
			result.textContent = `${id}: ${JSON.stringify(await callback())}`;
		} catch (error) {
			result.textContent = `${id}: ${error.message}`;
		}
	});
}

onClick('set', async () => item.set(document.querySelector('#value').value));
onClick('get', async () => item.get());
onClick('delete', async () => item.delete());
onClick('call', async () => getTime.get(document.querySelector('#argument').value));
onClick('clear', async () => globalCache.clear());

async function showStorage() {
	const storage = await chrome.storage.local.get();
	document.querySelector('#storage').textContent = JSON.stringify(storage, undefined, '\t');
}

chrome.storage.onChanged.addListener(showStorage);
await chrome.storage.local.set({unrelated: true});
await showStorage();
