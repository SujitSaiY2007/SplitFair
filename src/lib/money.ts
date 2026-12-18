// Money is always whole cents (paise), so no split can lose or invent a fraction.

export type Parsed<T> = { ok: true; value: T } | { ok: false; message: string };

const NUMBER = /^\d+(\.\d+)?$/;

/** Reads an amount typed by a person ("120", "120.5", "120.50") as cents. */
export function parseAmount(text: string): Parsed<number> {
  const trimmed = text.trim().replace(/,/g, '');
  if (!NUMBER.test(trimmed)) return { ok: false, message: 'Enter an amount above 0' };
  const [whole, fraction = ''] = trimmed.split('.');
  if (fraction.length > 2) return { ok: false, message: 'Use at most 2 decimals' };
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (cents <= 0) return { ok: false, message: 'Enter an amount above 0' };
  return { ok: true, value: cents };
}

/** 12050 → "₹120.50" */
export function formatMoney(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100);
  const fraction = String(abs % 100).padStart(2, '0');
  return `${sign}₹${whole}.${fraction}`;
}
