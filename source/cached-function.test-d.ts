/* eslint-disable no-new -- testing */
import {test, expectTypeOf} from 'vitest';
import CachedFunction from './cached-function.js';

test('get() has the updater’s signature', () => {
	const itemWithUpdater = new CachedFunction('key', {
		updater: async (one: number): Promise<string> => String(one).toUpperCase(),
	});

	expectTypeOf(itemWithUpdater.get).toEqualTypeOf<(n: number) => Promise<string>>();
	expectTypeOf(itemWithUpdater.get).not.toExtend<(n: string) => Promise<string>>();
});

test('supports overloaded updaters', () => {
	async function identity(x: string): Promise<string>;
	async function identity(x: number): Promise<number>;
	async function identity(x: number | string): Promise<number | string> {
		return x;
	}

	expectTypeOf(new CachedFunction('identity', {updater: identity}).get(1)).toEqualTypeOf<Promise<number>>();
	expectTypeOf(new CachedFunction('identity', {updater: identity}).get('1')).toEqualTypeOf<Promise<string>>();

	new CachedFunction('identity', {updater: async (n: undefined[]) => n[1]});

	expectTypeOf(new CachedFunction('identity', {updater: identity}).get(1)).not.toExtend<Promise<string>>();
	expectTypeOf(new CachedFunction('identity', {updater: identity}).get('1')).not.toEqualTypeOf<Promise<number>>();
});

test('accepts options', () => {
	new CachedFunction('number', {
		updater: async (n: string) => Number(n),
		maxAge: {days: 20},
	});

	new CachedFunction('number', {
		updater: async (n: string) => Number(n),
		maxAge: {days: 20},
		staleWhileRevalidate: {days: 5},
	});

	new CachedFunction('number', {
		updater: async (date: Date) => String(date.getHours()),
		cacheKey: ([date]) => date.toLocaleString(),
	});

	new CachedFunction('number', {
		updater: async (date: Date) => String(date.getHours()),
		shouldRevalidate: date => typeof date === 'string',
	});
});

test('method types', () => {
	// .getCached() resolves to the value or undefined, never the args
	const stringItem = new CachedFunction('str', {updater: async (n: number) => String(n)});
	expectTypeOf(stringItem.getCached(1)).toEqualTypeOf<Promise<string | undefined>>();
	expectTypeOf(stringItem.getCached(1)).not.toExtend<Promise<string>>();

	// .getFresh() always resolves to the scoped value, bypassing the cache
	expectTypeOf(stringItem.getFresh(1)).toEqualTypeOf<Promise<string>>();

	// .delete() resolves to void regardless of updater return type
	expectTypeOf(stringItem.delete(1)).toEqualTypeOf<Promise<void>>();

	// .isCached() always resolves to a boolean
	expectTypeOf(stringItem.isCached(1)).toEqualTypeOf<Promise<boolean>>();

	// .setCached() takes the new value and then the arguments
	expectTypeOf(stringItem.setCached('override', 1)).toEqualTypeOf<Promise<string>>();

	// The value must match ScopedValue
	expectTypeOf(stringItem.setCached).parameters.toEqualTypeOf<[value: string, n: number]>();
});

test('caches `undefined`', () => {
	const undefinedItem = new CachedFunction('undefined', {
		updater: async () => undefined,
	});

	expectTypeOf(undefinedItem.get()).toEqualTypeOf<Promise<undefined>>();
	expectTypeOf(undefinedItem.getFresh()).toEqualTypeOf<Promise<undefined>>();
	expectTypeOf(undefinedItem.getCached()).toEqualTypeOf<Promise<undefined>>();
	expectTypeOf(undefinedItem.isCached()).toEqualTypeOf<Promise<boolean>>();
});
