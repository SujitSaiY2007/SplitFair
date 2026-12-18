import { afterEach, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { App } from '../src/App';

afterEach(cleanup);

test('the app shows its name', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'SplitFair' })).toBeTruthy();
});
