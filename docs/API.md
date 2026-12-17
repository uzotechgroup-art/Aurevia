# Backend API contract

Client: one persistent PKCE Supabase-compatible client, `src/lib/api.ts`. Auth: `src/lib/auth.ts`, accessed by components through `useAuth`. Requests use bearer JWTs, not frontend-stored provider keys.

## Customer RPCs
All require authenticated JWTs unless stated; RLS and SECURITY DEFINER functions enforce ownership.
- `complete_customer_registration()` → void. Verified email and validated full-name auth metadata required. Idempotently persists the initial customer profile, confirmation, staff notification and audit event after password setup. Does not approve KYC or open a financial account.
- `submit_application(p_full_name, p_phone, p_account_type)` → application UUID. Verified email required; existing final/submitted application cannot be duplicated. Creates/updates customer profile and review event.
- `my_account_summary()` → owned accounts with authoritative ledger balance, reserved outgoing and pending deposit minor units.
- `my_transactions()` → legacy owned posted ledger lines with references and running balances.
- `my_transaction_page(p_offset,p_limit)` → owned posted ledger lines, including full-history running balances computed before pagination. Limit 1–500; the client fetches successive 250-record pages and deduplicates IDs.
- `internal_transfer(p_source, p_destination, p_amount, p_key, p_description)` → posted journal reference. `aal2`, active owned source, eligible same-currency destination, funds/limit checks, sorted account locks, balanced posting and replay checks. Integer minor units; maximum 1,000,000 units (10,000.00) per transfer/daily account outflow. Idempotent retry must reuse the original UUID and financial payload.
- `add_beneficiary(p_name, p_destination, p_bank, p_currency)` → unverified beneficiary UUID. Maximum 50 per customer.
- `initiate_operation(p_account, p_kind, p_amount, p_beneficiary, p_key, p_description, p_reference)` → persistent request UUID, status `initiated`. Types: deposit, withdrawal, external_transfer, bill_payment. Outgoing requires MFA, configured provider, verified owned beneficiary, and funds. Ten requests/hour. **No provider dispatch occurs in this RPC.** Deposit references do not establish verification.
- `update_customer_profile(p_name, p_phone)` → void; verified legal-name changes require compliance review.
- `create_ticket(p_subject, p_category, p_body)` → ticket UUID; five tickets/hour.
- `reply_ticket(p_ticket, p_body)` → void; open-ticket ownership or support permission, ten messages/minute.
- `record_security_event(p_event, p_device)` → void; bounded application-reported events, not an authoritative auth audit.

`notifications`: owner-scoped read; customers can update only `read_at`. Other sensitive customer/financial tables provide reads only; writes go through validated RPCs.

## Staff RPCs
- `staff_customer_detail(p_user)` → verified customer profile, application, ledger-backed accounts, latest 100 posted entries/notes, latest 50 application events. Requires server-checked staff read permission and MFA; cannot be called by anonymous users or ordinary customers.
- `add_customer_note(p_user,p_body)` → immutable note UUID. Customer-management/compliance/support permission plus MFA; 10–2,000 characters, 20 notes/hour. Creates an audit event. No direct client insert grant; note RLS does not expose records through customer ownership.
- `has_permission(p_permission)` → boolean, trusted role plus `aal2`.
- `review_application(p_id,p_decision,p_comment)` → void. Compliance role, locked review, no own application, no repeat final decisions. Approved KYC and institutional configuration required before account creation.
- `set_account_status(p_id,p_status,p_reason)` → void. Customer permission and MFA; active/suspended/disabled with explanation, no own account management, compliant reactivation.
- `manage_ticket(p_ticket,p_status,p_priority)` → void. Support permission and MFA; assign to current agent, resolve/reopen, set priority.
- `reconcile_ledger()` → currency-level debit/credit imbalance and posted-journal counts; permitted operations staff only. This is a ledger consistency report, not provider reconciliation ingestion.

## Trusted verifier RPCs — service role only
- `verify_kyc_result(p_application,p_provider,p_reference,p_verified)` records an independently verified provider result and history; customer/staff execution revoked.
- `verify_beneficiary(p_id,p_provider_reference)` records a genuinely verified destination.
- `settle_verified_operation(p_operation,p_provider,p_event,p_verification,p_amount,p_currency)` atomically posts balanced entries after independent provider confirmation, validates configuration/status/amount/currency/funds, rejects duplicate or conflicting events, persists evidence, and notifies the customer.

These service-only entry points are installed but **no concrete approved provider verifier calls them yet**. A service key is highly privileged; protect it and validate actual provider evidence before every call. Do not create a public endpoint that simply forwards client verification booleans or settlement values.

## Edge endpoint
`provider-gateway`, POST `{ action: 'kyc' | 'bank_transfer' | 'card_deposit' | 'bill_payment', reference: UUID }` via `supabase.functions.invoke`.
Authenticates JWT and checks request ownership. Currently returns HTTP 503 with required provider configuration; there is no fake success response. CORS handles OPTIONS first and is included in every response. Provider-specific adapters must be implemented after authorized contracts are supplied.

## Reads and limits
Customer pages explicitly scope queries to the signed-in owner, in addition to RLS. Admin pages use permitted RLS-scoped reads. Standard tables, conversations and customer transaction history fetch bounded 250-record pages until exhausted, with stable ordering and ID deduplication. Counts and statements no longer silently cap at 500/1,000 entries. Staff detail endpoints deliberately cap their explicitly labeled recent-history panels. Cursor/snapshot consistency and virtualization remain production-scale requirements. Data refresh uses polling, not WebSockets (backend limitation).

Statements and receipts are generated client-side from returned authoritative posted entries. Period PDFs ignore search/category filters, include opening/closing/debit/credit totals and page numbers, and carry balances through inactive months. Statement months are UTC. They are not institution-signed financial documents. CSV exports neutralize formula-leading text; PDFs use dynamic-loaded jsPDF.
