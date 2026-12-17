export const money = (minor: number | string, currency = 'USD') => new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(Number(minor) / 100);
export const dateTime = (value: string) => new Date(value).toLocaleString();
export const label = (value: string) => value.replace(/_/g, ' ').replace(/^./, char => char.toUpperCase());
export function toMinor(value: string): number {
 if (!/^\d{1,7}(\.\d{1,2})?$/.test(value)) throw new Error('Enter a positive amount with at most two decimal places.');
 const [whole, fraction = ''] = value.split('.');
 const minor = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
 if (!Number.isSafeInteger(minor) || minor < 1 || minor > 1000000) throw new Error('Amount must be between 0.01 and 10,000.00.');
 return minor;
}
