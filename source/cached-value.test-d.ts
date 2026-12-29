import {test, expectTypeOf} from 'vitest';
import CachedValue from './cached-value.js';

type Primitive = boolean | number | string;
type Value = Primitive | Primitive[] | Record<string, any>;

const item = new CachedValue<string>('key');

test('method types', () => {
	expectTypeOf(item.isCached()).toEqualTypeOf<Promise<boolean>>();
	expectTypeOf(item.delete()).toEqualTypeOf<Promise<void>>();

	expectTypeOf(item.get()).toExtend<Promise<Value | undefined>>();
	expectTypeOf(item.get()).not.toExtend<Promise<number | undefined>>();
	expectTypeOf(item.get()).toEqualTypeOf<Promise<string | undefined>>();
	expectTypeOf(item.set('some string')).toEqualTypeOf<Promise<'some string'>>();
});

test('set() rejects other types', async () => {
	// @ts-expect-error Type is string
	await item.set(1);

	// @ts-expect-error Type is string
	await item.set(true);

	// @ts-expect-error Type is string
	await item.set([true, 'string']);

	// @ts-expect-error Type is string
	await item.set({wow: [true, 'string']});

	// @ts-expect-error Type is string
	await item.set(1, {days: 1});
});

test('stores and preserves `undefined`', () => {
	const undefinedItem = new CachedValue<string | undefined>('key');

	expectTypeOf(undefinedItem.get()).toEqualTypeOf<Promise<string | undefined>>();
	expectTypeOf(undefinedItem.set(undefined)).toEqualTypeOf<Promise<undefined>>();

	// .set preserves the input value
	const maybeString = new CachedValue<string | undefined>('key');

	expectTypeOf(maybeString.set('hello')).toEqualTypeOf<Promise<'hello'>>();
	expectTypeOf(maybeString.set(undefined)).toEqualTypeOf<Promise<undefined>>();
	expectTypeOf(maybeString.set(Math.random() > 0.5 ? 'x' : undefined)).toEqualTypeOf<Promise<'x' | undefined>>();
});
