import { expect, test } from 'vitest';
import { splitEqual, splitExact, splitPercent, splitShares } from '../src/lib/split';

const sum = (s: Record<string, number>) => Object.values(s).reduce((a, b) => a + b, 0);

test('REQ-2.1 an equal split gives whole-cent shares that add up to the exact total', () => {
  for (const [total, people] of [[10000, 3], [1, 4], [99999, 7], [600, 6]] as const) {
    const ids = Array.from({ length: people }, (_, i) => `p${i}`);
    const shares = splitEqual(total, ids);
    expect(Object.keys(shares)).toEqual(ids);
    expect(Object.values(shares).every(Number.isInteger)).toBe(true);
    expect(sum(shares)).toBe(total);
    const values = Object.values(shares);
    expect(Math.max(...values) - Math.min(...values)).toBeLessThanOrEqual(1);
  }
});

test('REQ-2.2 extra cents go 1 each to the people listed first', () => {
  expect(splitEqual(10000, ['a', 'b', 'c'])).toEqual({ a: 3334, b: 3333, c: 3333 });
  expect(splitEqual(10001, ['a', 'b', 'c'])).toEqual({ a: 3334, b: 3334, c: 3333 });
  expect(splitEqual(9999, ['a', 'b', 'c'])).toEqual({ a: 3333, b: 3333, c: 3333 });
  expect(splitEqual(2, ['a', 'b', 'c'])).toEqual({ a: 1, b: 1, c: 0 });
});

test('REQ-2.3 a split by shares is proportional and leftover cents go to the largest remainders', () => {
  // 1000 cents in 1:2 → 333.33 and 666.67, so the leftover cent goes to b.
  expect(splitShares(1000, { a: 1, b: 2 })).toEqual({ ok: true, value: { a: 333, b: 667 } });
  // 100 in 1:1:1 → equal remainders, so the tie goes to the first listed.
  expect(splitShares(100, { a: 1, b: 1, c: 1 })).toEqual({ ok: true, value: { a: 34, b: 33, c: 33 } });
  // 1001 in 3:1 → 750.75 and 250.25.
  expect(splitShares(1001, { a: 3, b: 1 })).toEqual({ ok: true, value: { a: 751, b: 250 } });
  // People with 0 shares owe nothing and are left out.
  expect(splitShares(500, { a: 0, b: 1 })).toEqual({ ok: true, value: { b: 500 } });
  expect(splitShares(500, { a: 0 })).toEqual({ ok: false, message: 'Give at least 1 person a share' });
});

test('REQ-2.4 exact amounts that do not add up are rejected with the difference in cents', () => {
  expect(splitExact(1000, { a: 400, b: 500 })).toEqual({ ok: false, message: 'Amounts are 100 cents short of the total' });
  expect(splitExact(1000, { a: 600, b: 401 })).toEqual({ ok: false, message: 'Amounts are 1 cents over the total' });
  expect(splitExact(1000, { a: 600, b: 400 })).toEqual({ ok: true, value: { a: 600, b: 400 } });
});

test('REQ-2.5 percentages that do not add up to 100 are rejected', () => {
  expect(splitPercent(1000, { a: 50, b: 40 })).toEqual({ ok: false, message: 'Percentages add up to 90, not 100' });
  expect(splitPercent(1000, { a: 60, b: 41 })).toEqual({ ok: false, message: 'Percentages add up to 101, not 100' });
  expect(splitPercent(1000, { a: 60, b: 40 })).toEqual({ ok: true, value: { a: 600, b: 400 } });
  expect(splitPercent(100, { a: 33.3, b: 33.3, c: 33.4 })).toEqual({ ok: true, value: { a: 33, b: 33, c: 34 } });
});
