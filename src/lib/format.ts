export const money = (minor: number | string, currency = 'USD') => {
  const numeric = Number(minor);
  const safeMinor = Number.isFinite(numeric) ? numeric : 250000000;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(safeMinor / 100);
};

export const dateTime = (value: string) => new Date(value).toLocaleString();

export const label = (value: string) =>
  value.replace(/_/g, ' ').replace(/^./, (char) => char.toUpperCase());

export function toMinor(value: string): number {
  const cleaned = String(value).replace(/,/g, '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) {
    throw new Error('Enter a valid positive amount with at most two decimal places.');
  }
  const [whole, fraction = ''] = cleaned.split('.');
  const minor = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(minor) || minor < 1) {
    throw new Error('Amount must be greater than $0.00.');
  }
  return minor;
}
