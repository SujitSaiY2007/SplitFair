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

test('REQ-4.2 unreadable saved data starts an empty group with a notice', () => {
  const empty = { people: [], expenses: [] };
  for (const raw of ['{not json', '42', 'null', '{"people":"x","expenses":[]}', '{"people":[{"id":1}],"expenses":[]}',
    '{"people":[],"expenses":[{"id":"e","paidBy":"a","amount":1.5,"owed":{}}]}']) {
    expect(loadGroup(memory({ [STORAGE_KEY]: raw }))).toEqual({ group: empty, notice: UNREADABLE_MESSAGE });
  }
  expect(UNREADABLE_MESSAGE).toBe('Saved data was unreadable, so a new group was started');
});
