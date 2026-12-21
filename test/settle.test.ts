import { expect, test } from 'vitest';
import type { Group } from '../src/lib/group';
import { balances, isSettled, settle } from '../src/lib/settle';

const trip: Group = {
  people: [
    { id: 'a', name: 'Asha' },
    { id: 'b', name: 'Ben' },
    { id: 'c', name: 'Chitra' },
    { id: 'd', name: 'Dev' },
  ],
  expenses: [
    { id: 'e1', description: 'Hotel', paidBy: 'a', amount: 1200, owed: { a: 300, b: 300, c: 300, d: 300 } },
    { id: 'e2', description: 'Taxi', paidBy: 'b', amount: 400, owed: { b: 200, c: 200 } },
  ],
};

test('REQ-3.1 each balance is paid minus owed and the balances add up to 0', () => {
  const bal = balances(trip);
  expect(bal).toEqual({ a: 900, b: -100, c: -500, d: -300 });
  expect(Object.values(bal).reduce((s, b) => s + b, 0)).toBe(0);
});

test('REQ-3.2 suggested payments clear every balance with at most n - 1 payments', () => {
  const cases: Record<string, number>[] = [
    { a: 900, b: -100, c: -500, d: -300 },
    { a: 500, b: 500, c: -400, d: -300, e: -300 },
    { a: 1, b: -1 },
    { a: 300, b: -100, c: -100, d: -100, e: 0 },
  ];
  for (const bal of cases) {
    const payments = settle(bal);
    expect(payments.length).toBeLessThanOrEqual(Object.keys(bal).length - 1);
    const after = { ...bal };
    for (const p of payments) {
      expect(p.amount).toBeGreaterThan(0);
      after[p.from]! += p.amount;
      after[p.to]! -= p.amount;
    }
    expect(isSettled(after)).toBe(true);
  }
  expect(settle({ a: 900, b: -100, c: -500, d: -300 })).toEqual([
    { from: 'c', to: 'a', amount: 500 },
    { from: 'd', to: 'a', amount: 300 },
    { from: 'b', to: 'a', amount: 100 },
  ]);
});

test('REQ-3.2 the person who owes most pays the person owed most, and people at 0 pay nobody', () => {
  // Two creditors: the larger one (b, 500) is paid first, then a (300).
  expect(settle({ a: 300, b: 500, c: -800 })).toEqual([
    { from: 'c', to: 'b', amount: 500 },
    { from: 'c', to: 'a', amount: 300 },
  ]);
  // Two debtors: the one who owes most (c) pays first.
  expect(settle({ a: 800, b: -300, c: -500 })).toEqual([
    { from: 'c', to: 'a', amount: 500 },
    { from: 'b', to: 'a', amount: 300 },
  ]);
  // Someone at 0 is left out, and a debtor and creditor who match clear in 1 payment.
  expect(settle({ a: 0, b: 250, c: -250 })).toEqual([{ from: 'c', to: 'b', amount: 250 }]);
  expect(settle({ a: 0, b: 0 })).toEqual([]);
  // A debtor cleared by the first payment is not paid again.
  expect(settle({ a: 100, b: 100, c: -100, d: -100 })).toEqual([
    { from: 'c', to: 'a', amount: 100 },
    { from: 'd', to: 'b', amount: 100 },
  ]);
});

test('REQ-3.3 a group is settled only when every balance is 0', () => {
  expect(isSettled({ a: 0, b: 0 })).toBe(true);
  expect(isSettled({})).toBe(true);
  expect(isSettled({ a: 0, b: 5 })).toBe(false);
  expect(isSettled({ a: -5, b: 0 })).toBe(false);
});

test('REQ-3.2 payments are never invented when the balances do not add up', () => {
  expect(settle({ a: 100 })).toEqual([]);
  expect(settle({ a: -100 })).toEqual([]);
  expect(settle({ a: 0, b: 100 })).toEqual([]);
  expect(settle({ a: 0, b: -100 })).toEqual([]);
  expect(settle({ b: -100, c: 300 })).toEqual([{ from: 'b', to: 'c', amount: 100 }]);
  expect(settle({ b: -300, c: 100 })).toEqual([{ from: 'b', to: 'c', amount: 100 }]);
});
