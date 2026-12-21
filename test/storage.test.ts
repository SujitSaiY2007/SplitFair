import { expect, test } from 'vitest';
import type { Group } from '../src/lib/group';
import { loadGroup, saveGroup, STORAGE_KEY, UNREADABLE_MESSAGE } from '../src/lib/storage';

function memory(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return { getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => void (data[k] = v), data };
}

const group: Group = {
  people: [{ id: 'a', name: 'Asha' }, { id: 'b', name: 'Ben' }],
  expenses: [{ id: 'e1', description: 'Dinner', paidBy: 'a', amount: 1001, owed: { a: 501, b: 500 } }],
};

test('REQ-4.1 the saved people and expenses come back when the page is opened again', () => {
  const store = memory();
  saveGroup(store, group);
  expect(loadGroup(store)).toEqual({ group });
  expect(loadGroup(memory())).toEqual({ group: { people: [], expenses: [] } });
});

const person = { id: 'a', name: 'Asha' };
const expense = { id: 'e', description: 'd', paidBy: 'a', amount: 100, owed: { a: 100 } };
const withPeople = (people: unknown) => JSON.stringify({ people, expenses: [] });
const withExpenses = (expenses: unknown) => JSON.stringify({ people: [], expenses });

test('REQ-4.2 unreadable saved data starts an empty group with a notice', () => {
  const empty = { people: [], expenses: [] };
  const bad = [
    '{not json', '42', 'null', '"text"', '[]',
    JSON.stringify({ people: 'x', expenses: [] }),
    JSON.stringify({ people: [], expenses: 'x' }),
    JSON.stringify({ expenses: [] }),
    JSON.stringify({ people: [] }),
    withPeople([null]), withPeople([42]), withPeople([{ name: 'A' }]), withPeople([{ id: 1, name: 'A' }]),
    withPeople([{ id: 'a' }]), withPeople([{ id: 'a', name: 5 }]), withPeople([person, null]),
    withExpenses([null]), withExpenses([7]),
    withExpenses([{ ...expense, id: undefined }]), withExpenses([{ ...expense, paidBy: undefined }]),
    withExpenses([{ ...expense, paidBy: 3 }]), withExpenses([{ ...expense, amount: 1.5 }]),
    withExpenses([{ ...expense, amount: '100' }]), withExpenses([{ ...expense, owed: null }]),
    withExpenses([{ ...expense, owed: 'x' }]), withExpenses([{ ...expense, owed: [] }]),
    withExpenses([expense, { ...expense, id: 5 }]),
  ];
  for (const raw of bad) {
    expect(loadGroup(memory({ [STORAGE_KEY]: raw })), raw).toEqual({ group: empty, notice: UNREADABLE_MESSAGE });
  }
  expect(UNREADABLE_MESSAGE).toBe('Saved data was unreadable, so a new group was started');
});

test('REQ-4.1 the group is saved under 1 fixed key in this browser', () => {
  const store = memory();
  saveGroup(store, group);
  expect(STORAGE_KEY).toBe('splitfair:group:v1');
  expect(JSON.parse(store.data['splitfair:group:v1']!)).toEqual(group);
  expect(loadGroup(memory({ 'splitfair:group:v1': JSON.stringify(group) }))).toEqual({ group });
});
