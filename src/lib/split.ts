// Every split returns whole cents per person that add up to the exact total.
import type { Parsed } from './money';

export type Shares = Record<string, number>;

/** Equal split. Extra cents go 1 each to the people listed first. */
export function splitEqual(total: number, ids: string[]): Shares {
  const base = Math.floor(total / ids.length);
  let extra = total - base * ids.length;
  const out: Shares = {};
  for (const id of ids) {
    out[id] = base + (extra > 0 ? 1 : 0);
    if (extra > 0) extra--;
  }
  return out;
}

/**
 * Proportional split by weights (largest remainder method): everyone gets the
 * floor of their exact share, then leftover cents go to the largest remainders.
 * Ties go to the person listed first.
 */
export function splitShares(total: number, weights: Shares): Parsed<Shares> {
  const ids = Object.keys(weights).filter((id) => (weights[id] ?? 0) > 0);
  const sum = ids.reduce((s, id) => s + weights[id]!, 0);
  if (sum <= 0) return { ok: false, message: 'Give at least 1 person a share' };
  const out: Shares = {};
  const remainders: { id: string; rem: number; order: number }[] = [];
  let given = 0;
  ids.forEach((id, order) => {
    const exact = (total * weights[id]!) / sum;
    const floor = Math.floor(exact);
    out[id] = floor;
    given += floor;
    remainders.push({ id, rem: exact - floor, order });
  });
  remainders.sort((a, b) => b.rem - a.rem || a.order - b.order);
  for (let i = 0; i < total - given; i++) out[remainders[i]!.id]! += 1;
  return { ok: true, value: out };
}

/** Exact amounts in cents. They must add up to the total. */
export function splitExact(total: number, amounts: Shares): Parsed<Shares> {
  const sum = Object.values(amounts).reduce((s, a) => s + a, 0);
  const diff = total - sum;
  if (diff > 0) return { ok: false, message: `Amounts are ${diff} cents short of the total` };
  if (diff < 0) return { ok: false, message: `Amounts are ${-diff} cents over the total` };
  return { ok: true, value: { ...amounts } };
}

/** Percentages that must add up to 100; cents are then shared by largest remainder. */
export function splitPercent(total: number, percents: Shares): Parsed<Shares> {
  const sum = Object.values(percents).reduce((s, p) => s + p, 0);
  if (Math.abs(sum - 100) > 1e-9) {
    return { ok: false, message: `Percentages add up to ${sum}, not 100` };
  }
  return splitShares(total, percents);
}
