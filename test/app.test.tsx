import { afterEach, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../src/App';
import { STORAGE_KEY, UNREADABLE_MESSAGE } from '../src/lib/storage';

afterEach(cleanup);

function memoryStorage(initial: Record<string, string> = {}): Storage {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
    clear: () => data.clear(),
    key: (i) => [...data.keys()][i] ?? null,
    get length() {
      return data.size;
    },
  };
}

async function addPeople(...names: string[]) {
  for (const n of names) {
    await userEvent.type(screen.getByPlaceholderText('Add a name'), n);
    await userEvent.click(screen.getByRole('button', { name: 'Add person' }));
  }
}

test('the app shows its name', () => {
  render(<App storage={memoryStorage()} />);
  expect(screen.getByRole('heading', { name: 'SplitFair' })).toBeTruthy();
});

test('REQ-3.3 the app shows "All settled up" when every balance is 0', async () => {
  render(<App storage={memoryStorage()} />);
  await addPeople('Asha', 'Ben');
  expect(screen.getByText('All settled up')).toBeTruthy();
  await userEvent.type(screen.getByPlaceholderText('1200.00'), '300');
  await userEvent.click(screen.getByRole('button', { name: 'Add expense' }));
  expect(screen.queryByText('All settled up')).toBeNull();
  expect(screen.getByText(/Ben pays Asha/)).toBeTruthy();
});

test('REQ-4.1 the app restores the group saved in this browser', async () => {
  const storage = memoryStorage();
  render(<App storage={storage} />);
  await addPeople('Asha', 'Ben');
  await userEvent.type(screen.getByPlaceholderText('1200.00'), '100.01');
  await userEvent.click(screen.getByRole('button', { name: 'Add expense' }));
  cleanup();
  render(<App storage={storage} />);
  expect(screen.getByText('Asha', { selector: '.chips li' })).toBeTruthy();
  expect(screen.getByText('₹100.01')).toBeTruthy();
  expect(screen.getByText('-₹50.00')).toBeTruthy();
});

test('REQ-4.2 the app shows a notice when saved data is unreadable', () => {
  render(<App storage={memoryStorage({ [STORAGE_KEY]: '{broken' })} />);
  expect(screen.getByRole('status').textContent).toContain(UNREADABLE_MESSAGE);
});

test('REQ-1.1 the app shows "Name is required" for a blank name', async () => {
  render(<App storage={memoryStorage()} />);
  await userEvent.click(screen.getByRole('button', { name: 'Add person' }));
  expect(screen.getByRole('alert').textContent).toBe('Name is required');
});
