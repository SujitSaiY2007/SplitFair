import { emptyGroup, type Group } from './group';

export const STORAGE_KEY = 'splitfair:group:v1';
export const UNREADABLE_MESSAGE = 'Saved data was unreadable, so a new group was started';

export interface Loaded {
  group: Group;
  notice?: string;
}

type KeyValue = Pick<Storage, 'getItem' | 'setItem'>;

export function saveGroup(storage: KeyValue, group: Group): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(group));
}

/** Restores the saved group, or starts an empty one and says why. */
export function loadGroup(storage: KeyValue): Loaded {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null) return { group: emptyGroup() };
  try {
    const data: unknown = JSON.parse(raw);
    if (isGroup(data)) return { group: data };
  } catch {
    // fall through to a fresh group
  }
  return { group: emptyGroup(), notice: UNREADABLE_MESSAGE };
}

function isGroup(data: unknown): data is Group {
  if (typeof data !== 'object' || data === null) return false;
  const g = data as Record<string, unknown>;
  if (!Array.isArray(g.people) || !Array.isArray(g.expenses)) return false;
  const people = g.people.every(
    (p) => typeof p === 'object' && p !== null && typeof p.id === 'string' && typeof p.name === 'string',
  );
  const expenses = g.expenses.every(
    (e) =>
      typeof e === 'object' &&
      e !== null &&
      typeof e.id === 'string' &&
      typeof e.paidBy === 'string' &&
      Number.isInteger(e.amount) &&
      typeof e.owed === 'object' &&
      e.owed !== null,
  );
  return people && expenses;
}
