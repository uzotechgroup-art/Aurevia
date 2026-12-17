-- Aurevia security checkpoint for the already-applied Cloud schema.
-- This is not a standalone table-creation migration.
-- Export the exact installed foundation with scripts/export-schema.sql before promotion.
-- Run after restoring the full schema into a separate staging environment.
do $$ begin
 if to_regclass('public.accounts') is null or to_regclass('public.journals') is null or to_regclass('public.staff_roles') is null then raise exception 'Aurevia foundation migration is required'; end if;
 if has_table_privilege('authenticated','public.journals','insert') or has_table_privilege('authenticated','public.journal_lines','insert') or has_table_privilege('authenticated','public.staff_roles','insert') then raise exception 'Direct financial or staff-role writes must not be granted'; end if;
 if has_function_privilege('authenticated','public.verify_kyc_result(uuid,text,text,boolean)','execute') or has_function_privilege('authenticated','public.settle_verified_operation(uuid,text,text,text,bigint,text)','execute') then raise exception 'Provider verification must remain service-only'; end if;
 if not exists(select 1 from pg_trigger where tgname='protect_journal' and not tgisinternal) or not exists(select 1 from pg_trigger where tgname='protect_journal_line' and not tgisinternal) or not exists(select 1 from pg_trigger where tgname='protect_audit' and not tgisinternal) then raise exception 'Required immutable-record triggers are missing'; end if;
 if not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname='accounts' and c.relrowsecurity) then raise exception 'Account RLS is required'; end if;
end $$;
