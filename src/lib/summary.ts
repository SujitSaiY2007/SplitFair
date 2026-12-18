import type { Person } from './group';
import { formatMoney } from './money';
import type { Payment } from './settle';

/** Plain text for the group chat, 1 line per payment: "Asha pays Ben ₹120.50". */
export function summaryText(payments: Payment[], people: Person[]): string {
  const name = (id: string) => people.find((p) => p.id === id)?.name ?? id;
  if (payments.length === 0) return 'All settled up';
  return payments.map((p) => `${name(p.from)} pays ${name(p.to)} ${formatMoney(p.amount)}`).join('\n');
}
