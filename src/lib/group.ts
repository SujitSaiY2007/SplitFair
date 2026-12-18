import type { Parsed } from './money';

export const MAX_PEOPLE = 20;

export interface Person {
  id: string;
  name: string;
}

export type SplitMode = 'equal' | 'shares' | 'exact' | 'percent';

export interface Expense {
  id: string;
  description: string;
  paidBy: string;
  amount: number;
  /** Cents owed by each person id. Always adds up to amount. */
  owed: Record<string, number>;
}

export interface Group {
  people: Person[];
  expenses: Expense[];
}

export const emptyGroup = (): Group => ({ people: [], expenses: [] });

/** Adds a person, or explains why not. Never changes the group passed in. */
export function addPerson(group: Group, rawName: string, id: string): Parsed<Group> {
  const name = rawName.trim();
  if (name === '') return { ok: false, message: 'Name is required' };
  if (group.people.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
    return { ok: false, message: 'Name already in group' };
  }
  if (group.people.length >= MAX_PEOPLE) {
    return { ok: false, message: `A group can have at most ${MAX_PEOPLE} people` };
  }
  return { ok: true, value: { ...group, people: [...group.people, { id, name }] } };
}

export function addExpense(group: Group, expense: Expense): Group {
  return { ...group, expenses: [...group.expenses, expense] };
}

export function removeExpense(group: Group, id: string): Group {
  return { ...group, expenses: group.expenses.filter((e) => e.id !== id) };
}
