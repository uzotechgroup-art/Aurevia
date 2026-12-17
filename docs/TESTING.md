# Verification report — 17 December 2026

## Executed against the connected backend
- Core schema and customer-completion migration: successful (18 Aurevia RLS-enabled tables).
- Completion authorization checks: unauthorized staff detail and internal-note writes rejected; unauthenticated paged statements and registration completion rejected. Missing-MFA transfer claims rejected.
- Internal-note direct-write/public-read restrictions and immutability trigger: passed structural checks.
- Current release state: 0 posted financial journals and 0 enabled institutional/provider flags. This is not an end-to-end financial test.
- Financial-write privilege assertions: authenticated clients cannot insert journals/lines or staff roles.
- Service-only verification assertions: customers cannot execute KYC verification or external settlement; service role can execute settlement.
- Posted-ledger balance/currency consistency assertions: passed on an empty ledger (0 posted journals). This does not test real settlement.
- Negative authorization calls: unauthenticated internal transfer rejected; unverified KYC call rejected; unauthorized compliance approval rejected.
- Unauthenticated owned-account summary: 0 visible accounts.
- Backend PostgreSQL error logs queried: no error logs returned at the time of checking.
- Cross-project checks: old localStorage onboarding/review code and prototype notice imports removed.

## Added but NOT executed here
`tests/finance.test.mjs`: Node built-in tests for exact minor-unit parsing, invalid amount rejection, formatting, password matching, terms acceptance, transfer confirmation, OTP/MFA code validation, safe internal auth return destinations, complete monthly totals, and carried-forward inactive-month balances. The runner uses the existing TypeScript compiler to load the actual application modules and removes only its generated temporary directory.
`tests/backend-invariants.sql`: non-destructive RLS, grants, currency, balance and immutable-trigger assertions for staging.
Run `node scripts/check-source.mjs`, `node --test tests/finance.test.mjs` and `npm run build` in your exported workspace. The source checker uses TypeScript's program API for app syntax/types and transpilation diagnostics for Edge Function syntax; it does not validate Deno runtime/provider behavior. No build/test execution tool is available in this editing environment, so no compiled-build or test-passing claim is made. The incompatible third-party test framework dependency and its configuration were removed.

## Platform build limitation
The previous esbuild-WASM failure reports that arguments plus environment exceed the Go/WASM runner memory reservation before source parsing. No application syntax error was identified from that trace. This editor cannot configure or execute the platform compiler runner. The added local TypeScript checker is reproducible verification, not a claim that the platform issue is repaired; confirm the platform runner can compile before publishing.

## Browser/provider verification NOT completed
No customer credentials or provider credentials were supplied. Registration email delivery, OTP verification in browser, password setup/login/recovery, MFA QR enrollment/challenges, session redirects, mobile device layouts, PDF downloads, staff bootstrap, live support conversation testing, KYC outcomes, account provisioning, deposits, withdrawals and bill settlement were not end-to-end tested here.

## Mandatory financial staging cases
1. Authorized sandbox users with independent KYC and separately approved accounts.
2. Authentic provider-settled funding; never insert fabricated opening balances.
3. Currency/status/ownership rejection, insufficient funds, exact integer units and limits.
4. Same-key replay returns the same reference; conflicting payload rejects.
5. Concurrent debits cannot overdraw; sorted account locks serialize transfers.
6. Posted journal/line/audit mutations reject; journals balance and account running balances reconcile.
7. Provider event replay/mismatch rejects; settlement never precedes independent confirmation.
8. Implement/test reservation dispatch/release, fees, refunds/reversals and provider reconciliation before external launch.
9. Dual-approval adjustment workflow and full-volume reporting require implementation/testing before use.

Additional browser cases: partial registration retry, return-to-admin login, MFA enrollment abandonment/retry, authenticator selection/removal, recovery-link errors, user-switch cache isolation, confidential-note ownership denial, 1,000+ transaction export, filtered-list versus complete-period PDF, and inactive-month opening/closing balance.

Independent security/compliance/accessibility review, monitoring and tested disaster recovery remain release gates. No production-readiness certification is claimed.
