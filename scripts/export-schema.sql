-- Read-only source snapshot generator for the installed Aurevia schema.
-- Run with psql on a trusted administrator workstation:
-- psql "$SUPABASE_DB_URL" -X -f scripts/export-schema.sql > aurevia-public-schema.sql
-- The output is an executable migration for a fresh OnSpace project with user_profiles already managed.
\pset tuples_only on
\pset format unaligned
\pset pager off
select '-- Aurevia installed schema snapshot. Review before applying to a fresh database.';
select 'begin;';
-- Tables first; primary/unique/check constraints precede foreign keys.
select format('create table public.%I (%s);',c.relname,string_agg(format('%I %s%s%s',a.attname,format_type(a.atttypid,a.atttypmod),case when d.adbin is not null then ' default '||pg_get_expr(d.adbin,d.adrelid) else '' end,case when a.attnotnull then ' not null' else '' end),', ' order by a.attnum))
from pg_class c join pg_namespace n on n.oid=c.relnamespace join pg_attribute a on a.attrelid=c.oid left join pg_attrdef d on d.adrelid=c.oid and d.adnum=a.attnum
where n.nspname='public' and c.relkind='r' and c.relname <> 'user_profiles' and a.attnum>0 and not a.attisdropped
group by c.oid,c.relname order by c.relname;
select format('alter table public.%I add constraint %I %s;',c.relname,k.conname,pg_get_constraintdef(k.oid))
from pg_constraint k join pg_class c on c.oid=k.conrelid join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname <> 'user_profiles' order by case when k.contype='f' then 1 else 0 end,c.relname,k.conname;
select pg_get_indexdef(i.indexrelid)||';' from pg_index i join pg_class c on c.oid=i.indrelid join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname <> 'user_profiles' and not exists(select 1 from pg_constraint k where k.conindid=i.indexrelid);
-- Exact deployed functions, including transactional validation, checks and security context.
select pg_get_functiondef(p.oid)||';' from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname not in ('handle_new_user','sync_user_metadata') and p.prokind='f' order by p.proname;
select format('alter table public.%I enable row level security;',c.relname) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and c.relname <> 'user_profiles';
select format('create policy %I on public.%I as %s for %s to %s%s%s;',p.polname,c.relname,case when p.polpermissive then 'permissive' else 'restrictive' end,case p.polcmd when 'r' then 'select' when 'a' then 'insert' when 'w' then 'update' when 'd' then 'delete' else 'all' end,(select string_agg(case when rid=0 then 'public' else quote_ident(r.rolname) end,', ') from unnest(p.polroles) as ids(rid) left join pg_roles r on r.oid=rid),case when p.polqual is not null then ' using ('||pg_get_expr(p.polqual,p.polrelid)||')' else '' end,case when p.polwithcheck is not null then ' with check ('||pg_get_expr(p.polwithcheck,p.polrelid)||')' else '' end)
from pg_policy p join pg_class c on c.oid=p.polrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname <> 'user_profiles';
select pg_get_triggerdef(t.oid)||';' from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname <> 'user_profiles' and not t.tgisinternal;
-- Secure grants: sensitive tables are read-only to customers; provider verifiers are service-only.
select format('revoke all on public.%I from anon, authenticated; grant all on public.%I to service_role;',c.relname,c.relname) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and c.relname <> 'user_profiles';
select format('grant select on public.%I to authenticated;',c.relname) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and c.relname <> 'user_profiles';
select 'grant select on public.platform_configuration to anon; grant update(read_at) on public.notifications to authenticated;';
select format('revoke all on function public.%I(%s) from public, anon, authenticated;',p.proname,pg_get_function_identity_arguments(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname not in ('handle_new_user','sync_user_metadata') and p.prokind='f';
select format('grant execute on function public.%I(%s) to authenticated;',p.proname,pg_get_function_identity_arguments(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('has_permission','my_account_summary','my_transactions','submit_application','review_application','internal_transfer','add_beneficiary','initiate_operation','create_ticket','reply_ticket','manage_ticket','update_customer_profile','set_account_status','record_security_event','reconcile_ledger','complete_customer_registration','my_transaction_page','staff_customer_detail','add_customer_note');
select format('grant execute on function public.%I(%s) to service_role;',p.proname,pg_get_function_identity_arguments(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('verify_kyc_result','verify_beneficiary','settle_verified_operation');
select 'insert into public.platform_configuration(key) values (''institution_authorization''),(''kyc''),(''bank_transfers''),(''card_deposits''),(''bill_payments'');';
select 'commit;';
