# Aurevia institutional and provider setup

## Current boundary
Customer authentication, persisted onboarding, customer/workspace queries, owner-scoped records, MFA, support conversations, notifications, staff review, and ledger RPCs are implemented. No real customer data, financial seed transactions, or synthetic balances were inserted.

**External KYC, bank transfer/card processing, bill dispatch, fee quotes, payment scheduling, and non-auth transactional email delivery are not integrated.** Provider identities and authorized API specifications were not supplied. The `provider-gateway` endpoint authenticates the customer and checks ownership, then returns a real HTTP 503 with missing requirements. It does not fabricate a hosted verification link, payment instruction, settlement, or successful identity outcome.

Do not turn configuration flags on to make a feature appear operational. Flags alone do not implement adapters.

## 1. Licensed institution
Provide the institution's legal name, verified authorization to operate this platform and brand, jurisdiction/service territories, applicable regulatory disclosures, deposit protection terms, product eligibility, currencies, account-number allocation, limits, fees, complaints/emergency contacts, retention rules, and terms/privacy approvals.

The default account identifier beginning `AV` is an internal platform identifier, **not** a bank routing number, IBAN, or externally issued deposit account. The current approval function creates a USD ledger account; an approved account-provisioning adapter and institution-approved product/currency policy must precede real external financial operation.

`platform_configuration.institution_authorization` must remain disabled until the institution has formally authorized activation. KYC verification and compliance review remain separate requirements.

## 2. KYC/AML/sanctions provider
Supply:
- Exact provider name and approved integration documentation/version.
- Sandbox and production API origins, account/tenant identifiers, server-side credentials, and required request-signing material.
- Hosted verification-session creation contract and permitted return URLs.
- Server-to-server status retrieval or signed-event contract; identity/AML/sanctions outcomes, expiry, retries, and review exceptions.
- Jurisdictions, screening rules, privacy/data-processing agreements, retention rules, and institution-approved acceptance criteria.

Implementation point: `supabase/functions/provider-gateway/index.ts`, action `kyc`. Replace the explicit 503 only after implementing and testing the actual approved provider contract. Authenticate the user, validate application ownership, create a provider session, and return only its permitted hosted URL. Do not accept identity documents or a `verified` boolean from the browser.

A trusted server verifier must independently retrieve/validate the provider outcome, then call service-only `verify_kyc_result`. It cannot approve the application; an MFA-protected compliance officer must separately review it. No provider webhook is assumed or installed; use authenticated provider retrieval unless a webhook is specifically selected and implemented.

## 3. Bank transfer and withdrawal provider
Supply exact provider, API documentation, institution settlement account, server credentials, beneficiary validation API, account provisioning, currencies, limits, fees/quote expiry, idempotency semantics, transaction lifecycle, cancellation/reversal behavior, independent settlement verification, reconciliation files, and sandbox tests.

Implementation points:
- `add_beneficiary` stores an unverified destination.
- Service-only `verify_beneficiary` records a genuinely verified provider reference.
- `initiate_operation` records owned-account requests and validates outgoing eligibility/MFA/funds. Outgoing operations are blocked without provider configuration and verified beneficiary.
- A **provider-specific atomic dispatch/reservation workflow must be implemented before sending outgoing requests**. Current requests remain `initiated`; they are not dispatched automatically and do not imply settlement.
- `settle_verified_operation` is a service-only atomic ledger posting entry point. It checks amount/currency, authorization flags, account restrictions/funds, replay evidence and event uniqueness. Only a reviewed trusted verifier may call it after independent settlement confirmation. It must never be exposed to customers or ordinary staff.

Provider fees, scheduled payments, reserve-release transitions, refunds/reversals and reconciliation ingestion must be implemented against the selected provider's actual contract; they are not delivered by merely recording a request.

## 4. Card deposits
Supply approved processor/merchant identity, server secret, hosted checkout/tokenization API, permitted currencies/fees, settlement verification and dispute/refund handling. Do not collect PAN/security codes in this app. Prefer approved hosted checkout. No Stripe integration has been enabled; select the actual authorized provider first.

Deposit references persist as customer-supplied references, never verification evidence. No balance is credited from a receipt/reference. Card dispatch/settlement adapters are not implemented.

## 5. Bill payments
Supply provider name, biller catalog and validation API, schedule/fee contract, credentials, approval rules, idempotency and confirmed-settlement contract. The current payment page records eligible requests only; there is no live biller catalog, scheduling engine or bill payment dispatch.

## 6. Email
OnSpace Cloud authentication handles verification OTP and password-recovery email requests. Delivery and custom-domain redirects must be tested. Set production sender/SMTP and email templates in Cloud → Emails / Auth Settings as applicable. Current provided auth configuration uses four-digit OTPs expiring after one hour.

For application/payment/support/security transactional email, supply a verified provider (for example the institution's chosen SMTP/API service), sender domain, DNS verification, server credential, approved templates, retention and retry rules. These non-auth emails are not currently sent; in-app notifications are persistent.

## Secret handling
Once providers are selected, securely request their exact named credentials through OnSpace's secret-input UI; they become Edge Function environment variables. Never put keys in chat, `VITE_*`, frontend source, browser storage, logs or screenshots. Supabase's preconfigured server secrets must not be re-requested.

## Required release evidence
Approved authorization and disclosures; separate staging/production; actual verification/email tests; payment authorization and independent settlement tests; duplicate/concurrent processing; reserved-fund accounting; reversal/refund handling; least-privilege review; MFA/recovery/session tests; accessibility; penetration tests; monitoring/incident response; data retention; reconciliation; backup and restoration exercise. No live financial release is approved by this implementation alone.
