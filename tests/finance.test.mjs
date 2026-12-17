import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

// Use the project's existing TypeScript compiler, not an additional test framework.
// The generated directory contains only temporary transpiled test modules.
const root = fileURLToPath(new URL('../', import.meta.url));
const temporary = await mkdtemp(join(root, '.aurevia-tests-'));
after(async () => { await rm(temporary, { recursive: true, force: true }); });

async function loadModule(name) {
  const source = await readFile(join(root, 'src', 'lib', `${name}.ts`), 'utf8');
  const output = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext },
    fileName: `${name}.ts`,
    reportDiagnostics: true,
  });
  const errors = (output.diagnostics ?? []).filter(item => item.category === ts.DiagnosticCategory.Error);
  assert.equal(errors.length, 0, errors.map(item => ts.flattenDiagnosticMessageText(item.messageText, '\n')).join('\n'));
  const file = join(temporary, `${name}.mjs`);
  await writeFile(file, output.outputText, 'utf8');
  return import(pathToFileURL(file).href);
}

const { toMinor, money } = await loadModule('format');
const { registrationSchema, transferSchema, mfaSchema, otpSchema } = await loadModule('validations');
const { authDestination } = await loadModule('authDestination');
const { statementSummary } = await loadModule('statementSummary');

describe('Currency-safe minor units', () => {
  it('uses exact integer minor units', () => {
    assert.equal(toMinor('0.01'), 1);
    assert.equal(toMinor('10.10'), 1010);
    assert.equal(toMinor('10000.00'), 1000000);
  });
  for (const value of ['0', '-1', '0.001', '1e3', '10000.01', 'NaN', '1,000.00', 'Infinity']) {
    it(`rejects invalid amount ${value}`, () => assert.throws(() => toMinor(value)));
  }
  it('formats actual balances', () => assert.equal(money(12345, 'USD'), '$123.45'));
});

describe('Safe internal authentication destinations', () => {
  for (const path of ['/bank/transfers', '/admin/customers?query=smith', '/apply']) {
    it(`preserves ${path}`, () => assert.equal(authDestination(path), path));
  }
  for (const path of ['https://example.com', '//example.com', '/banking', '/admin\\\\example.com', '/login', null, '/bank\n']) {
    it(`rejects non-workspace destination ${String(path)}`, () => assert.equal(authDestination(path), '/bank'));
  }
});

describe('Complete monthly statement calculations', () => {
  const entries = [
    { id: 'feb-credit', account_id: 'a', created_at: '2026-02-10T00:00:00Z', debit_minor: 0, credit_minor: 2000, balance_minor: 6000 },
    { id: 'feb-debit', account_id: 'a', created_at: '2026-02-05T00:00:00Z', debit_minor: 1000, credit_minor: 0, balance_minor: 4000 },
    { id: 'jan-credit', account_id: 'a', created_at: '2026-01-05T00:00:00Z', debit_minor: 0, credit_minor: 5000, balance_minor: 5000 },
    { id: 'other', account_id: 'b', created_at: '2026-02-04T00:00:00Z', debit_minor: 0, credit_minor: 500, balance_minor: 500 },
  ];
  it('includes the correct opening, closing, and activity totals', () => {
    const result = statementSummary(entries, 'a', '2026-02');
    assert.equal(result.openingMinor, 5000); assert.equal(result.closingMinor, 6000);
    assert.equal(result.creditsMinor, 2000); assert.equal(result.debitsMinor, 1000);
    assert.equal(result.records.length, 2);
  });
  it('carries the closing balance into an inactive month', () => {
    const result = statementSummary(entries, 'a', '2026-03');
    assert.equal(result.openingMinor, 6000); assert.equal(result.closingMinor, 6000); assert.equal(result.records.length, 0);
  });
  it('returns an empty account without inventing funds', () => assert.equal(statementSummary([], 'a', '2026-02').closingMinor, 0));
  it('rejects an invalid period', () => assert.throws(() => statementSummary(entries, 'a', '2026-99')));
});

describe('Authentication and confirmation validation', () => {
  const registration = {
    fullName: 'Test Customer', email: 'customer@example.com',
    password: 'SecurePassword12', confirmPassword: 'SecurePassword12', terms: true,
  };
  it('accepts valid registration details', () => assert.equal(registrationSchema.safeParse(registration).success, true));
  it('requires matching passwords and acceptance', () => {
    assert.equal(registrationSchema.safeParse({ ...registration, confirmPassword: 'OtherPassword12' }).success, false);
    assert.equal(registrationSchema.safeParse({ ...registration, terms: false }).success, false);
  });
  it('requires transfer confirmation', () => {
    assert.equal(transferSchema.safeParse({
      source: '123e4567-e89b-12d3-a456-426614174000', destination: 'AV1234',
      amount: '1.00', description: 'Test', confirmed: false,
    }).success, false);
  });
  it('distinguishes email and authenticator codes', () => {
    assert.equal(otpSchema.safeParse({ token: '1234' }).success, true);
    assert.equal(mfaSchema.safeParse({ code: '123456' }).success, true);
    assert.equal(mfaSchema.safeParse({ code: '1234' }).success, false);
  });
});
