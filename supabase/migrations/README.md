# Applied database changes

The Aurevia core, compliance/provider entry points, and transfer hardening migrations were executed on the connected OnSpace Cloud database during this session. They are already applied; do not rerun table creation against this database.

The authoritative schema includes 18 Aurevia tables, owner/MFA-scoped RLS, atomic SECURITY DEFINER RPCs, posting guards, protected staff roles, notifications, support and audit triggers. `scripts/export-schema.sql` is a read-only source generator for an exact executable snapshot of the installed table definitions, constraints, functions, triggers, policies, and secure grants. For a complete PostgreSQL schema export you may alternatively use:

```sh
pg_dump "$SUPABASE_DB_URL" --schema=public --schema-only --no-owner > aurevia-public-schema.sql
# Or, for Aurevia tables/functions excluding the platform-managed user_profiles:
psql "$SUPABASE_DB_URL" -X -q -f scripts/export-schema.sql > aurevia-migration.sql
```

Run that command only on a trusted administrator workstation; never put the database connection string in frontend source, browser storage, or a repository. Do not omit role grants or policies from a deployment export. The security contract in `tests/backend-invariants.sql` must pass after restoration. The generator is intended for this project’s current public schema; review exclusions and any subsequently installed extensions before using it on another project. Keep the existing `user_profiles` and authentication triggers managed by OnSpace Cloud.

`20261217_customer_completion.sql` records the applied registration/detail/notes/pagination and RPC-hardening changes for an existing foundation. It is not a substitute for the complete foundation snapshot; the export generator includes these new functions and their explicit grants.

Separate development/staging/production projects and review the exported migration before promotion. A schema export is not a data backup and does not demonstrate successful disaster recovery. No automatic backup or rollback capability is assumed.
