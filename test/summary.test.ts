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
