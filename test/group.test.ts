import { describe, expect, test } from 'vitest';
import { addExpense, addPerson, emptyGroup, MAX_PEOPLE, removeExpense, type Group } from '../src/lib/group';
import { formatMoney, parseAmount } from '../src/lib/money';

function groupOf(count: number): Group {
  let g = emptyGroup();
  for (let i = 0; i < count; i++) {
    const r = addPerson(g, `Person ${i}`, `p${i}`);
    if (!r.ok) throw new Error(r.message);
    g = r.value;
  }
  return g;
}

describe('people', () => {
  test('REQ-1.1 a blank name is rejected with "Name is required"', () => {
    expect(addPerson(emptyGroup(), '', 'a')).toEqual({ ok: false, message: 'Name is required' });
    expect(addPerson(emptyGroup(), '   ', 'a')).toEqual({ ok: false, message: 'Name is required' });
    const ok = addPerson(emptyGroup(), '  Asha ', 'a');
    expect(ok).toEqual({ ok: true, value: { people: [{ id: 'a', name: 'Asha' }], expenses: [] } });
  });

  test('REQ-1.2 a name already in the group, ignoring case, is rejected', () => {
    const g = groupOf(0);
    const first = addPerson(g, 'Asha', 'a');
    if (!first.ok) throw new Error('setup');
    expect(addPerson(first.value, 'asha', 'b')).toEqual({ ok: false, message: 'Name already in group' });
    expect(addPerson(first.value, ' ASHA ', 'b')).toEqual({ ok: false, message: 'Name already in group' });
    expect(addPerson(first.value, 'Ashan', 'b').ok).toBe(true);
  });

  test('REQ-1.3 a group of 20 people refuses another person', () => {
    expect(MAX_PEOPLE).toBe(20);
    const nineteen = groupOf(19);
    const twentieth = addPerson(nineteen, 'Twentieth', 'p19');
    expect(twentieth.ok).toBe(true);
    if (!twentieth.ok) return;
    expect(twentieth.value.people).toHaveLength(20);
    expect(addPerson(twentieth.value, 'One more', 'x')).toEqual({
      ok: false,
      message: 'A group can have at most 20 people',
    });
  });
});

describe('amounts', () => {
  test('REQ-1.4 an amount with more than 2 decimals is rejected with "Use at most 2 decimals"', () => {
    expect(parseAmount('10.125')).toEqual({ ok: false, message: 'Use at most 2 decimals' });
    expect(parseAmount('0.001')).toEqual({ ok: false, message: 'Use at most 2 decimals' });
    expect(parseAmount('10.12')).toEqual({ ok: true, value: 1012 });
    expect(parseAmount('10.5')).toEqual({ ok: true, value: 1050 });
    expect(parseAmount(' 1,200 ')).toEqual({ ok: true, value: 120000 });
  });

  test('REQ-1.5 an amount that is 0, negative or not a number is rejected', () => {
    const rejected = { ok: false, message: 'Enter an amount above 0' };
    expect(parseAmount('0')).toEqual(rejected);
    expect(parseAmount('0.00')).toEqual(rejected);
    expect(parseAmount('-5')).toEqual(rejected);
    expect(parseAmount('abc')).toEqual(rejected);
    expect(parseAmount('')).toEqual(rejected);
    expect(parseAmount('1e3')).toEqual(rejected);
    expect(parseAmount('0.01')).toEqual({ ok: true, value: 1 });
  });

  test('REQ-5.1 money in the summary is shown in rupees with 2 decimals', () => {
    expect(formatMoney(12050)).toBe('₹120.50');
    expect(formatMoney(7)).toBe('₹0.07');
    expect(formatMoney(-150)).toBe('-₹1.50');
    expect(formatMoney(0)).toBe('₹0.00');
  });
});

test('an expense can be added and removed again without touching the others', () => {
  const e = (id: string) => ({ id, description: id, paidBy: 'a', amount: 100, owed: { a: 100 } });
  const g = addExpense(addExpense(emptyGroup(), e('x')), e('y'));
  expect(g.expenses.map((x) => x.id)).toEqual(['x', 'y']);
  expect(removeExpense(g, 'x').expenses.map((x) => x.id)).toEqual(['y']);
  expect(removeExpense(g, 'nope').expenses).toHaveLength(2);
  expect(g.expenses).toHaveLength(2);
});
