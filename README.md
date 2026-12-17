# AUREVIA NATIONAL BANK
Banking Beyond Boundaries.

## What changed
The previous local-only implementation has been replaced. Browser draft creation/review and sample records were removed. `/review` now redirects to the protected staff approval center.

The app is React + Vite + TypeScript + Tailwind, connected to OnSpace Cloud authentication and PostgreSQL. It is not a licensed institution by virtue of its branding, and it is **not yet a fully operational production banking system**: approved KYC/payment providers, institutional account provisioning, external dispatch/settlement integration, non-auth transactional email, and independent release testing remain outstanding.

## Implemented functionality
- Hybrid email OTP verification plus password registration, actual password login, password visibility, recovery/reset, TOTP MFA, persistent sessions, sign-out, all-device refresh-session revocation, and client-side inactivity sign-out. Verified registration now persists a customer profile and in-app confirmations immediately; partial finalization can be retried without reusing an expired OTP.
- Safe workspace return destinations, MFA-aware query refresh, stale-session initialization protection, authenticator selection/removal, abandoned-enrollment cleanup, resend cooldown, and explicit recovery-link errors.
- Persistent legal-name/contact onboarding application and review history, no localStorage customer records. Verified legal-name edits are restricted, resubmission serialized.
- Owner-scoped dashboard, account metadata/status, authoritative ledger/available/pending balances, posted activity, per-currency monthly income/expenditure, notifications.
- Atomic internal same-currency transfers for eligible funded accounts; ownership/status/MFA/funds/daily limits, sorted account locks, idempotency, balanced immutable journals and audit.
- Persistent deposit/withdrawal/external-transfer/bill request model. Unconfigured outgoing processing is rejected server-side; deposit requests never credit balances from references. **Requests are not dispatched automatically.**
- Beneficiary storage with service-only verification, permitted profile editing, posted-ledger CSV/PDF statements and transaction receipts.
- Persistent two-way support tickets, replies, polling, permitted staff assignment/priority/resolve actions, in-app notifications.
- Separate MFA/role-protected staff portal: live operational metrics, searchable customer directory with individual profile pages, authoritative account balances, recent posted entries, application history, immutable confidential staff notes, compliance review, account restrictions, operations readout, support, audit, configuration requirements.
- 18 Aurevia RLS-protected tables, protected role assignments, immutable financial/audit/note triggers, service-only KYC/beneficiary/settlement verifier entry points.
- Bounded-page retrieval without the former silent 500/1,000-record caps. Monthly PDF statements contain the entire selected period, opening/closing balances, debit/credit totals and page numbering; search/category filters affect the displayed list and CSV, not the statement.

## Try customer access
1. Open `/register`, enter your legal name and email, choose a strong password and matching confirmation, accept the terms.
2. Enter the four-digit code from the verification email (current configured expiry: one hour). Passwords are handled by Cloud authentication, never stored in application tables.
3. Submit `/apply`. Follow status in `/bank/accounts`; use `/bank/support` for persistent messages.
4. Sign out and sign in at `/login`. Recover at `/forgot-password`; email callback opens `/reset-password`.
5. Set up `/mfa` with an authenticator. Outgoing transfers and staff access require a verified `aal2` session.

A customer login is not a financial account. Account activation requires independently verified KYC, institution authorization and authorized compliance approval. Empty account/transaction states reflect real absence of records; no fictitious funds or customers are seeded.

## Administration
See [staff guide](docs/ADMIN-GUIDE.md). Authorized operators must provision a real verified user in `staff_roles` through trusted backend administration; the frontend cannot self-promote. Visit `/admin`, enroll/verify MFA, then use permitted workflows. There is no built-in default admin password.

## Provider requirements and integration points
See [exact setup requirements](docs/PROVIDER-SETUP.md). Supply the licensed institution's authorization/disclosures, actual KYC/AML provider, bank transfer provider, card processor, bill provider, their authorized API contracts/credentials, and a verified transactional sender. Do not send secrets in chat or store them in frontend variables.

`provider-gateway` validates authentication and record ownership but returns HTTP 503 until a concrete authorized adapter is implemented. The service-only database entry points are installed; no customer/staff can assert KYC verification or arbitrary settlement. Configuration flags do not implement providers. No Stripe or webhook integration has been enabled.

## Source and deployment
- App code: `src/`; Edge Functions: `supabase/functions/`.
- Backend schema/routines were executed on the connected Cloud database. Export the exact installed migration using `scripts/export-schema.sql` or `pg_dump` as documented in [migration guide](supabase/migrations/README.md); preserve RLS/grants and platform-managed auth/profile structures.
- API documentation: [docs/API.md](docs/API.md).
- Separate development, staging and production projects are required; they are not automatically provisioned by this code.
- Use installed scripts: `npm run dev`, `npm run build`. Run `node scripts/check-source.mjs` for local TypeScript diagnostics without esbuild-WASM, and `node --test tests/finance.test.mjs` for application-module unit tests. The platform installs missing dependencies; `package.json` was not modified.
- Publish via OnSpace; ensure SPA route fallback to `index.html`, HTTPS, production auth Site URL and permitted password-recovery redirects (`https://your-domain/reset-password`). Client `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are platform-managed. No provider secrets belong in `VITE_*`.
- Validate auth email templates/OTP length and real email delivery. Custom production domains and redirect allowlists need configuration in Cloud Auth Settings.

## Security and limitations
The browser uses bearer-token PKCE sessions with persistent browser storage, **not server-rendered HttpOnly session cookies**. Customer ownership and financial authorization are server-enforced; client idle timers are not a server inactivity guarantee. Global sign-out revokes refresh sessions; access JWTs remain valid until expiry. Review password policy, auth rate limits, JWT lifetime, MFA recovery and monitoring in Cloud configuration before launch.

Installed financial routines use integer minor units and immutable double-entry journals. No arbitrary adjustment feature or frontend balance-edit endpoint exists. Dual-authorized adjustment workflows, account provisioning through the institution, provider dispatch/reservation/reversal/refund/reconciliation ingestion, scheduled bill payments, secure KYC attachments, cards, content management, full-volume analytics and non-auth email delivery are **not implemented**. Do not enable live financial operations or grant table-write privileges to bypass these gaps.

Standard reads, customer ledger history and support messages now fetch successive 250-record pages. Large-scale virtualization, cursor/snapshot reporting and institution reconciliation still require performance engineering. Individual staff detail views explicitly show the latest 100 transactions/notes and 50 application events. Statement PDFs are generated from authoritative data but are not institution-signed statements. Backend messaging uses polling because Realtime/WebSockets are not supported here.

## Testing evidence
Read [docs/TESTING.md](docs/TESTING.md), [docs/SECURITY.md](docs/SECURITY.md), and [docs/RELEASE-CHECKLIST.md](docs/RELEASE-CHECKLIST.md). Database structural/privilege/negative-authorization checks executed successfully, with zero posted financial journals. Unit tests and SQL assertions are included. Browser authentication/email/provider tests, build execution, unit-test runner execution, accessibility/security audits and financial settlement tests were **not run in this editing environment**. No test, compliance or production-readiness certification is claimed.

The previously reported OnSpace esbuild-WASM argument/environment limit is a platform compiler-runner issue, not an identified application syntax error. The local TypeScript checker does not repair or bypass that platform validation; the platform runner still needs verification/configuration.

Run `node scripts/check-source.mjs`, `node --test tests/finance.test.mjs`, `npm run build`, and the included SQL assertions in staging. The unit tests use Node’s built-in runner and the project’s existing TypeScript compiler, without an additional test-framework dependency. Independently test every financial invariant, provider lifecycle, auth/recovery/MFA flow, permissions, mobile layout, reconciliation and disaster recovery before institutional release.
