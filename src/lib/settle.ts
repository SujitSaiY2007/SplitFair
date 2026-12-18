import type { Group } from './group';

export interface Payment {
  from: string;
  to: string;
  amount: number;
}

/** Paid minus owed, per person id. The balances always add up to 0. */
export function balances(group: Group): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of group.people) out[p.id] = 0;
  for (const e of group.expenses) {
    out[e.paidBy] = (out[e.paidBy] ?? 0) + e.amount;
    for (const [id, cents] of Object.entries(e.owed)) out[id] = (out[id] ?? 0) - cents;
  }
  return out;
}

/**
 * Greedy settlement: the person who owes most pays the person owed most, until
 * everyone is at 0. Each payment clears at least 1 person, so n people need at
 * most n - 1 payments.
 */
export function settle(bal: Record<string, number>): Payment[] {
  const debtors = Object.entries(bal).filter(([, b]) => b < 0).map(([id, b]) => ({ id, left: -b }));
  const creditors = Object.entries(bal).filter(([, b]) => b > 0).map(([id, b]) => ({ id, left: b }));
  const payments: Payment[] = [];
  while (debtors.length > 0 && creditors.length > 0) {
    debtors.sort((a, b) => b.left - a.left);
    creditors.sort((a, b) => b.left - a.left);
    const d = debtors[0]!;
    const c = creditors[0]!;
    const amount = Math.min(d.left, c.left);
    payments.push({ from: d.id, to: c.id, amount });
    d.left -= amount;
    c.left -= amount;
    if (d.left === 0) debtors.shift();
    if (c.left === 0) creditors.shift();
  }
  return payments;
}

export function isSettled(bal: Record<string, number>): boolean {
  return Object.values(bal).every((b) => b === 0);
}

export const SETTLED_MESSAGE = 'All settled up';
