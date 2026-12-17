# Aurevia security implementation and release boundaries

## Implemented controls
- One platform-generated Supabase-compatible client, PKCE, persistent browser sessions and backend JWT authorization. Missing client configuration produces a setup screen without dummy credentials or local records.
- Email OTP verification and password setup through managed authentication; passwords are never stored in application tables. Customer profile completion requires a verified auth identity and is idempotent.
- TOTP verification for outgoing transfers and all staff permission checks. Frontend role/navigation controls do not replace database checks. Authenticator removal uses the managed MFA API and requires a verified session in the UI.
- Session initialization cannot overwrite a later auth event. User switches/sign-out clear query data; auth changes version the authorization-sensitive queries. Login return destinations are restricted to internal banking/admin/onboarding routes.
- RLS on 18 Aurevia tables. Customer account/support/transaction reads explicitly scope to the user in addition to RLS. Internal notes require staff read permission, are not customer-visible and are immutable.
- Financial table writes and staff-role assignment are not granted to customers. Posting, ownership, funds, currency, daily limits, account locks and idempotency are handled in atomic database routines. No frontend balance setter or receipt-to-credit endpoint exists.
- Posted journal/line, ledger allocation, audit, application-event and note protections prevent ordinary mutation. External KYC/settlement verifier routines are service-only and no provider adapter currently calls them.
- Legal-name updates serialize with application/KYC review and cannot replace an independently verified name. Operation input checks reject missing parameters and missing MFA, and replay payloads must match.
- JSX rendering escapes text; SQL uses bound API parameters; exports neutralize spreadsheet formula-leading text. Secrets remain server-side. In-app notifications and audit records are persistent.

## Explicit limitations
- This browser app uses bearer tokens in persistent browser storage, not HttpOnly server-rendered cookies. Evaluate XSS, token theft, CSP, dependency supply chain, browser-storage policy and short JWT lifetime with the institution.
- Frontend password policy is 12 characters with mixed case/digit; provided Cloud minimum is 6. Align the server password policy, breached-password detection and auth rate limits in Cloud settings. A frontend schema is not server policy enforcement.
- Client inactivity sign-out is 15 minutes, not a server inactivity guarantee. Global sign-out revokes refresh sessions, while already issued access JWTs remain valid until expiry. Device-event records are application-reported, not trusted device attestation or an authoritative login audit.
- Four-digit email OTPs currently expire after one hour. Review institution-approved OTP lifetime, attempt limits, resend rules and recovery/MFA reset procedures. The UI resend cooldown complements, but does not replace, provider rate limiting.
- Staff read permissions remain broad across operational records. Conduct role-specific data minimization and deny/allow tests before release. Role bootstrap requires trusted, institution-authorized administration; no default administrator credentials are created.
- Service-role credentials are highly privileged. A real provider verifier must independently validate identity/settlement evidence before calling trusted RPCs; flags and customer references are not evidence.
- Authorized account provisioning, provider reservation/dispatch/fees/refunds/reversals/reconciliation, dual-approved adjustments, secure KYC attachments, content management, non-auth transactional email and independent operational testing remain outstanding.
- HTTPS/security headers, anti-automation, monitoring, backup/restore, retention, sanctions/AML policy, emergency support and incident response require configured deployment/institution controls.

## Review artifacts
Use `tests/backend-invariants.sql`, `tests/finance.test.mjs`, `scripts/check-source.mjs`, `docs/TESTING.md`, `docs/PROVIDER-SETUP.md` and `docs/RELEASE-CHECKLIST.md`. Structural assertions passed on an empty ledger; no penetration, financial-settlement, compliance or production-readiness certification is implied.
