import { expect, test } from 'vitest';
import { summaryText } from '../src/lib/summary';

test('REQ-5.1 the copied summary has 1 plain-text line per payment, like "Asha pays Ben ₹120.50"', () => {
  const people = [{ id: 'a', name: 'Asha' }, { id: 'b', name: 'Ben' }, { id: 'c', name: 'Chitra' }];
  const text = summaryText(
    [
      { from: 'a', to: 'b', amount: 12050 },
      { from: 'c', to: 'b', amount: 7 },
    ],
    people,
  );
  expect(text).toBe('Asha pays Ben ₹120.50\nChitra pays Ben ₹0.07');
  expect(text.split('\n')).toHaveLength(2);
});

test('REQ-3.3 the copied summary says "All settled up" when there is nothing to pay', () => {
  expect(summaryText([], [{ id: 'a', name: 'Asha' }])).toBe('All settled up');
});

test('REQ-5.1 the summary falls back to the id for someone who is not in the group', () => {
  expect(summaryText([{ from: 'gone', to: 'a', amount: 100 }], [{ id: 'a', name: 'Asha' }])).toBe('gone pays Asha ₹1.00');
});
