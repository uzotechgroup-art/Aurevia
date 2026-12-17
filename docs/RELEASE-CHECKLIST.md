# Aurevia release checklist

## Implemented in source and connected Cloud
- Verified registration profile finalization, password login/recovery, MFA and protected customer/staff routing.
- Persistent applications, account queries, internal transfer RPCs, beneficiaries, operation requests, support and in-app notifications.
- Owner/role/MFA authorization, immutable accounting/audit/notes, confidential individual customer review, bounded-page reads and complete-period PDF/CSV exports.
- Source migration for customer completion and read-only complete schema export tooling.
- Non-destructive backend authorization/RLS assertions executed successfully across 18 tables. No funds or provider confirmations were seeded.

## Must be configured and verified before release
1. Resolve/verify the OnSpace compiler runner's previously reported esbuild-WASM argument/environment limit. It occurs before source parsing; no application-level setting is documented that repairs it.
2. On an exported workstation with installed dependencies, run:
   ```sh
   node scripts/check-source.mjs
   node --test tests/finance.test.mjs
   npm run build
   ```
   These were not executable in this editing session. Run the SQL invariant file against a separately prepared staging database.
3. Confirm generated `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` are injected. Do not substitute service keys. Configure production Site URL and recovery redirect allowlists in Cloud Auth Settings.
4. Test real verification and recovery email delivery, OTP expiration/retry, password policy, MFA setup/removal/recovery, session expiry, user-switch privacy and role-specific staff access. Provision staff through authorized backend administration.
5. Obtain licensed-institution authorization, product/currency/fee/limit/account-number policy, approved legal disclosures, service territories, operational support and privacy/retention rules.
6. Supply exact approved KYC/AML provider name, API/version, hosted verification and independently retrieved outcomes; bank transfer/account-provisioning provider; card processor/merchant account; bill-payment provider; and verified transactional email sender. Store exact required credentials through the platform's secure secret UI, not chat or client variables.
7. Implement/test those providers' actual contracts: account provisioning, beneficiary verification, fee quotes, atomic reservation/dispatch, independently confirmed settlement, cancellation/refund/reversal, reconciliation, retry/idempotency, lifecycle notifications and scheduling. Current requests are not provider dispatches.
8. Complete outstanding institutional features: dual-authorized financial adjustments, document storage policies, card services, CMS approval/revisions, production-scale cursor/snapshot reporting and non-auth email workflows.
9. Run real sandbox funding and concurrent financial tests, reconciliation, accessibility/mobile/browser tests, security/penetration assessment, monitoring/incident response and backup restoration.

## Release status
Not approved for live financial operation. Provider flags remain disabled, the ledger is empty, browser/build/end-to-end tests remain outstanding, and source checks alone do not demonstrate financial or regulatory readiness. See `docs/PROVIDER-SETUP.md` for exact integration requirements.
