import type { Transaction } from '@/types/banking';
export interface StatementSummary { openingMinor: number; closingMinor: number; creditsMinor: number; debitsMinor: number; records: Transaction[] }
export function statementSummary(transactions: Transaction[], accountId: string, month = ''): StatementSummary {
 if (month && !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error('Select a valid statement month.');
 const accountRows = transactions.filter(row => row.account_id === accountId);
 const records = accountRows.filter(row => !month || row.created_at.slice(0, 7) === month);
 const chronological = [...records].reverse();
 const first = chronological[0];
 const preceding = month ? accountRows.find(row => row.created_at.slice(0, 7) < month) : undefined;
 const openingMinor = first ? Number(first.balance_minor) - Number(first.credit_minor) + Number(first.debit_minor) : Number(preceding?.balance_minor || 0);
 const creditsMinor = records.reduce((sum, row) => sum + Number(row.credit_minor), 0);
 const debitsMinor = records.reduce((sum, row) => sum + Number(row.debit_minor), 0);
 const closingMinor = openingMinor + creditsMinor - debitsMinor;
 if (![openingMinor, closingMinor, creditsMinor, debitsMinor].every(Number.isSafeInteger)) throw new Error('Statement amounts exceed supported exact integer precision. Contact support.');
 return { records, openingMinor, closingMinor, creditsMinor, debitsMinor };
}
