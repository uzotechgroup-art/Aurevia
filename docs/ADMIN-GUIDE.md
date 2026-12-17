# Staff operations

## Provisioning the first administrator
1. Create a genuine customer login at `/register`, verify the email, and set the password.
2. Open Cloud → Data → `user_profiles` and identify that authorized operator's UUID. Do not promote a user merely because they supplied an email in chat.
3. An authorized backend administrator inserts a row into `staff_roles` using that UUID and the approved role. The app provides no customer-callable role assignment or self-promotion.
4. Sign in, visit `/admin`, and enroll/verify an authenticator. All administrative data permissions require JWT assurance `aal2`.

Trusted administrator SQL example (replace the UUID only after institutional authorization):
```sql
insert into public.staff_roles (user_id, role)
values ('AUTHORIZED_OPERATOR_UUID', 'super_admin');
```
Do not run this example with unverified identities. Role changes should follow institutional approval and be recorded using your administrator change-control process; the current app does not expose a role-management interface or dual-approval workflow.

## Roles
- `super_admin`: all implemented permissions.
- `operations`: read operations; permitted account restrictions.
- `customer_manager`: customer visibility and account restriction management.
- `reviewer`: financial/operational read and reconciliation access.
- `support`: view/respond/assign/resolve support tickets.
- `compliance`: application decisions after independently verified KYC.
- `auditor`: read-only operational/audit access.

Ordinary staff cannot mark KYC verified, dispatch settlement, edit balances, insert journals, or assign roles. Staff read access is broad across operational records; institutions must review/narrow that policy if duties require stricter data segregation.

## Queues
`/admin`: all accessible customer-profile/application/account/request/ticket metrics retrieved in bounded pages and refreshed by polling.
`/admin/customers`: search profiles by name, copied verified email, or customer reference. Click the customer name to open `/admin/customers/:id`, with account balances, review history and latest posted entries. Registration now creates the profile before application submission.
`/admin/customers/:id`: confidential immutable notes are visible only to MFA-verified staff with read permission. Customer managers, operations staff, compliance staff, support and super administrators can add audited notes; auditors/reviewers are read-only. Never record passwords, full card data, or identity documents in notes. Panels explicitly show latest 100 notes/transactions and 50 application events.
`/admin/approvals`: application/KYC status, review history, mandatory explanation, confirmation, approve/reject/request information. Approval requires verified KYC and configured institutional authorization. Own applications and already-final decisions cannot be approved again.
`/admin/accounts`: view internal account identifiers and statuses; authorized customer operations can suspend/disable/reactivate with explanation and audit. Reactivation requires approved verified compliance.
`/admin/operations`: read persisted payment requests and lifecycle. No arbitrary balance editing or invented confirmations.
`/admin/support`: persistent messages, assignment to current authorized agent, priority, resolve/reopen, polling every five seconds.
`/admin/audit`: immutable app audit events plus application-reported security events. Consult Cloud authentication logs for authoritative sign-in monitoring.
`/admin/configuration`: public configuration state and exact institutional/provider dependencies.

## Financial controls
Customer transfers are performed by an MFA-required atomic RPC; ownership, same-currency active accounts, available funds, daily limits, account locks and idempotency are enforced. Posted journals and lines cannot be edited/deleted, even through ordinary staff operations. Verified external settlement is service-only and requires a real approved verifier adapter, not staff receipt review.

Sensitive adjustment proposals/dual approval, provider reversals/refunds, institution account provisioning, institution-scale snapshot reporting, and content administration are not implemented. Do not grant operators direct table-write privileges to bypass missing workflows.
