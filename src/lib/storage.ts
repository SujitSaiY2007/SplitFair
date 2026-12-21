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
  const parsed = parseJson(raw);
  if (parsed !== null && isGroup(parsed.value)) return { group: parsed.value };
  return { group: emptyGroup(), notice: UNREADABLE_MESSAGE };
}

function parseJson(raw: string): { value: unknown } | null {
  try {
    return { value: JSON.parse(raw) };
  } catch {
    return null;
  }
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

const isPerson = (p: unknown) => isRecord(p) && typeof p.id === 'string' && typeof p.name === 'string';

const isExpense = (e: unknown) =>
  isRecord(e) &&
  typeof e.id === 'string' &&
  typeof e.paidBy === 'string' &&
  Number.isInteger(e.amount) &&
  isRecord(e.owed);

function isGroup(data: unknown): data is Group {
  return isRecord(data) && Array.isArray(data.people) && Array.isArray(data.expenses) && data.people.every(isPerson) && data.expenses.every(isExpense);
}
