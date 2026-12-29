import {test, expectTypeOf} from 'vitest';
import CachedMap from './cached-map.js';

type Primitive = boolean | number | string;
type Value = Primitive | Primitive[] | Record<string, any>;

const item = new CachedMap<string>('key');

test('method types', () => {
	expectTypeOf(item.has('sindresorhus')).toEqualTypeOf<Promise<boolean>>();
	expectTypeOf(item.delete('sindresorhus')).toEqualTypeOf<Promise<void>>();

	expectTypeOf(item.get('sindresorhus')).toExtend<Promise<Value | undefined>>();
	expectTypeOf(item.get('sindresorhus')).not.toExtend<Promise<number | undefined>>();
	expectTypeOf(item.get('sindresorhus')).toEqualTypeOf<Promise<string | undefined>>();
	expectTypeOf(item.set('sindresorhus', 'some string')).toEqualTypeOf<Promise<string>>();
});

test('set() rejects other types', async () => {
	// @ts-expect-error Type is string
	await item.set('sindresorhus', 1);

	// @ts-expect-error Type is string
	await item.set('sindresorhus', true);

	// @ts-expect-error Type is string
	await item.set('sindresorhus', [true, 'string']);

	// @ts-expect-error Type is string
	await item.set('sindresorhus', {wow: [true, 'string']});

	// @ts-expect-error Type is string
	await item.set('sindresorhus', 1, {days: 1});
});
