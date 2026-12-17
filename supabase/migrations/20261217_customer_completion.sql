-- Aurevia customer completion migration, applied to the existing Cloud foundation.
-- Adds verified registration, immutable internal notes, authorized detail views,
-- complete ledger pagination and stricter customer/operation validation.
-- Does not enable providers, provision financial accounts, or create financial data.
create or replace function public.complete_customer_registration() returns void
language plpgsql security definer set search_path = public, pg_catalog as $$
declare v_email text; v_name text; v_inserted integer;
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 select email,trim(raw_user_meta_data->>'full_name') into v_email,v_name from auth.users where id=auth.uid() and email_confirmed_at is not null;
 if not found or v_name is null or length(v_name) not between 3 and 100 then raise exception 'Verified email and full legal name required'; end if;
 insert into public.customer_profiles(user_id,full_name,email) values(auth.uid(),v_name,v_email) on conflict(user_id) do nothing;
 get diagnostics v_inserted = row_count;
 if v_inserted=1 then
  insert into public.notifications(user_id,title,body) values(auth.uid(),'Customer profile created','Your email is verified. Complete your account application for independent identity checks and compliance review.');
  insert into public.notifications(user_id,title,body) select user_id,'New customer registration','A verified customer profile is ready for onboarding.' from public.staff_roles;
  insert into public.audit_logs(actor_id,action,entity_type,entity_id) values(auth.uid(),'customer.registered','customer',auth.uid());
 end if;
end $$;
create table if not exists public.customer_notes (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.user_profiles(id),
 actor_id uuid not null references public.user_profiles(id),
 body text not null check(length(trim(body)) between 10 and 2000),
 created_at timestamptz not null default now()
);
alter table public.customer_notes enable row level security;
create index if not exists customer_notes_user_created_idx on public.customer_notes(user_id,created_at desc);
do $$ begin
 if not exists(select 1 from pg_policies where schemaname='public' and tablename='customer_notes' and policyname='authenticated_select_staff_notes') then
  -- Staff-only notes are never visible to the customer merely through ownership.
  create policy authenticated_select_staff_notes on public.customer_notes for select to authenticated using(public.has_permission('read'));
 end if;
 if not exists(select 1 from pg_trigger where tgrelid='public.customer_notes'::regclass and tgname='protect_customer_notes') then
  create trigger protect_customer_notes before update or delete on public.customer_notes for each row execute function public.protect_audit();
 end if;
end $$;
revoke all on public.customer_notes from anon,authenticated;
grant select on public.customer_notes to authenticated;
grant all on public.customer_notes to service_role;
create or replace function public.add_customer_note(p_user uuid,p_body text) returns uuid
language plpgsql security definer set search_path = public, pg_catalog as $$
declare v_id uuid;
begin
 if not (public.has_permission('customers') or public.has_permission('compliance') or public.has_permission('support')) then raise exception 'Staff note permission and MFA required'; end if;
 if p_user is null or not exists(select 1 from public.customer_profiles where user_id=p_user) then raise exception 'Customer not found'; end if;
 if p_body is null or length(trim(p_body)) not between 10 and 2000 then raise exception 'Write an internal note between 10 and 2000 characters'; end if;
 if (select count(*) from public.customer_notes where actor_id=auth.uid() and created_at>now()-interval '1 hour')>=20 then raise exception 'Note rate limit reached'; end if;
 insert into public.customer_notes(user_id,actor_id,body) values(p_user,auth.uid(),trim(p_body)) returning id into v_id;
 insert into public.audit_logs(actor_id,action,entity_type,entity_id,detail) values(auth.uid(),'customer.note_added','customer',p_user,jsonb_build_object('note_id',v_id));
 return v_id;
end $$;
create or replace function public.staff_customer_detail(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = public, pg_catalog as $$
declare v_profile jsonb; v_accounts jsonb; v_app jsonb; v_events jsonb; v_notes jsonb; v_transactions jsonb;
begin
 if not public.has_permission('read') then raise exception 'Staff read permission and MFA required'; end if;
 select to_jsonb(p) into v_profile from public.customer_profiles p where user_id=p_user;
 if v_profile is null then raise exception 'Customer not found'; end if;
 select to_jsonb(a) into v_app from public.applications a where user_id=p_user;
 select coalesce(jsonb_agg(to_jsonb(s)),'[]'::jsonb) into v_accounts from (
  select a.*,public.account_balance(a.id) as ledger_minor,
  public.account_balance(a.id)-coalesce((select sum(o.amount_minor) from public.operation_requests o where o.account_id=a.id and o.kind<>'deposit' and o.status in ('pending','under_review','verified','approved')),0)::bigint as available_minor,
  coalesce((select sum(o.amount_minor) from public.operation_requests o where o.account_id=a.id and o.kind='deposit' and o.status in ('initiated','pending','under_review','verified','approved')),0)::bigint as pending_deposits_minor,
  coalesce((select sum(o.amount_minor) from public.operation_requests o where o.account_id=a.id and o.kind<>'deposit' and o.status in ('pending','under_review','verified','approved')),0)::bigint as pending_outgoing_minor
  from public.accounts a where a.user_id=p_user order by a.created_at,a.id
 ) s;
 select coalesce(jsonb_agg(to_jsonb(e)),'[]'::jsonb) into v_events from (select * from public.application_events where user_id=p_user order by created_at desc,id desc limit 50) e;
 select coalesce(jsonb_agg(to_jsonb(n)),'[]'::jsonb) into v_notes from (select * from public.customer_notes where user_id=p_user order by created_at desc,id desc limit 100) n;
 select coalesce(jsonb_agg(to_jsonb(t)),'[]'::jsonb) into v_transactions from (
  select l.id,a.id as account_id,j.reference,j.kind,j.description,j.currency,l.debit_minor,l.credit_minor,
  sum(l.credit_minor-l.debit_minor) over(partition by a.id order by j.created_at,j.id,l.id)::bigint as balance_minor,j.created_at
  from public.journal_lines l join public.ledger_accounts la on la.id=l.ledger_account_id join public.accounts a on a.id=la.account_id join public.journals j on j.id=l.journal_id
  where a.user_id=p_user and j.status='posted' order by j.created_at desc,j.id desc,l.id desc limit 100
 ) t;
 return jsonb_build_object('profile',v_profile,'application',v_app,'accounts',v_accounts,'events',v_events,'notes',v_notes,'transactions',v_transactions);
end $$;
create or replace function public.my_transaction_page(p_offset integer default 0,p_limit integer default 250)
returns table(id uuid,account_id uuid,reference text,kind text,description text,currency text,debit_minor bigint,credit_minor bigint,balance_minor bigint,created_at timestamptz)
language plpgsql stable security definer set search_path = public, pg_catalog as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 if p_offset is null or p_offset<0 or p_limit is null or p_limit not between 1 and 500 then raise exception 'Invalid transaction page'; end if;
 return query select l.id,a.id,j.reference,j.kind,j.description,j.currency,l.debit_minor,l.credit_minor,
 sum(l.credit_minor-l.debit_minor) over(partition by a.id order by j.created_at,j.id,l.id)::bigint,j.created_at
 from public.journal_lines l join public.ledger_accounts la on la.id=l.ledger_account_id join public.accounts a on a.id=la.account_id join public.journals j on j.id=l.journal_id
 where a.user_id=auth.uid() and j.status='posted' order by j.created_at desc,j.id desc,l.id desc limit p_limit offset p_offset;
end $$;
create or replace function public.update_customer_profile(p_name text,p_phone text) returns void
language plpgsql security definer set search_path = public, pg_catalog as $$
declare v_kyc text; v_name text;
begin
 if auth.uid() is null or p_name is null or p_phone is null or length(trim(p_name)) not between 3 and 100 or length(p_phone)>30 then raise exception 'Invalid profile'; end if;
 perform pg_advisory_xact_lock(hashtext('aurevia-application-'||auth.uid()::text));
 select kyc_status into v_kyc from public.applications where user_id=auth.uid() for update;
 select full_name into v_name from public.customer_profiles where user_id=auth.uid() for update;
 if not found then raise exception 'Customer profile not found. Complete registration first.'; end if;
 if v_kyc='verified' and trim(p_name)<>v_name then raise exception 'Verified legal-name changes require compliance review'; end if;
 update public.customer_profiles set full_name=trim(p_name),phone=p_phone where user_id=auth.uid();
 insert into public.audit_logs(actor_id,action,entity_type,entity_id) values(auth.uid(),'profile.updated','customer',auth.uid());
end $$;
create or replace function public.initiate_operation(p_account uuid,p_kind text,p_amount bigint,p_beneficiary uuid,p_key uuid,p_description text,p_reference text) returns uuid
language plpgsql security definer set search_path = public, pg_catalog as $$
declare a public.accounts; v_id uuid; o public.operation_requests; v_reserved bigint; v_daily bigint;
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 if p_account is null or p_key is null or p_kind is null or p_amount is null or p_description is null or p_reference is null or p_kind not in ('deposit','withdrawal','external_transfer','bill_payment') or p_amount not between 1 and 1000000 or length(p_description)>140 or length(p_reference)>140 then raise exception 'Invalid request'; end if;
 select * into a from public.accounts where id=p_account and user_id=auth.uid() for update;
 if not found or a.status<>'active' then raise exception 'Eligible account required'; end if;
 select * into o from public.operation_requests where user_id=auth.uid() and idempotency_key=p_key;
 if found then
  if o.account_id<>p_account or o.kind<>p_kind or o.amount_minor<>p_amount or o.beneficiary_id is distinct from p_beneficiary or o.description<>p_description or o.payment_reference is distinct from p_reference then raise exception 'Idempotency conflict'; end if;
  return o.id;
 end if;
 if (select count(*) from public.operation_requests where user_id=auth.uid() and created_at>now()-interval '1 hour')>=10 then raise exception 'Request rate limit reached'; end if;
 if p_kind<>'deposit' then
  if coalesce(auth.jwt()->>'aal','')<>'aal2' then raise exception 'Two-factor verification required'; end if;
  if not exists(select 1 from public.beneficiaries where id=p_beneficiary and user_id=auth.uid() and verified and currency=a.currency) then raise exception 'Provider-verified beneficiary required'; end if;
  if not exists(select 1 from public.platform_configuration where key=case when p_kind='bill_payment' then 'bill_payments' else 'bank_transfers' end and enabled) then raise exception 'Approved payment provider is not configured'; end if;
  select coalesce(sum(amount_minor),0)::bigint into v_reserved from public.operation_requests where account_id=a.id and kind<>'deposit' and status in ('pending','under_review','verified','approved');
  if public.account_balance(a.id)-v_reserved<p_amount then raise exception 'Insufficient funds'; end if;
  select coalesce(sum(l.debit_minor),0)::bigint into v_daily from public.journal_lines l join public.ledger_accounts la on la.id=l.ledger_account_id join public.journals j on j.id=l.journal_id where la.account_id=a.id and j.status='posted' and j.created_at>now()-interval '24 hours';
  if v_daily+v_reserved+p_amount>1000000 then raise exception 'Daily outgoing limit exceeded'; end if;
 end if;
 insert into public.operation_requests(user_id,account_id,kind,amount_minor,currency,beneficiary_id,idempotency_key,description,payment_reference) values(auth.uid(),a.id,p_kind,p_amount,a.currency,p_beneficiary,p_key,p_description,p_reference) returning id into v_id;
 insert into public.audit_logs(actor_id,action,entity_type,entity_id) values(auth.uid(),'operation.initiated','operation',v_id);
 insert into public.notifications(user_id,title,body) values(auth.uid(),'Request recorded','Request '||v_id||' is initiated, not settled. Payment references do not authorize credits.');
 return v_id;
end $$;
revoke all on function public.complete_customer_registration(),public.add_customer_note(uuid,text),public.staff_customer_detail(uuid),public.my_transaction_page(integer,integer) from public,anon;
grant execute on function public.complete_customer_registration(),public.add_customer_note(uuid,text),public.staff_customer_detail(uuid),public.my_transaction_page(integer,integer) to authenticated;
