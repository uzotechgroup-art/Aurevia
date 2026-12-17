-- Non-destructive SQL assertions. Run against a dedicated staging database.
-- This validates structural safeguards and existing ledger consistency, not settlement providers.
do $$ declare t text; begin
 foreach t in array array['staff_roles','customer_profiles','applications','application_events','accounts','ledger_accounts','journals','journal_lines','beneficiaries','operation_requests','notifications','support_tickets','support_messages','audit_logs','security_events','provider_events','platform_configuration','customer_notes'] loop
  if not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname=t and c.relrowsecurity) then raise exception 'RLS missing: %',t; end if;
 end loop;
 if has_table_privilege('authenticated','public.customer_notes','insert') or has_table_privilege('authenticated','public.journals','insert') or has_table_privilege('authenticated','public.journal_lines','insert') or has_table_privilege('authenticated','public.staff_roles','insert') then raise exception 'Unauthorized financial or role write privilege'; end if;
 if has_function_privilege('authenticated','public.settle_verified_operation(uuid,text,text,text,bigint,text)','execute') or has_function_privilege('authenticated','public.verify_kyc_result(uuid,text,text,boolean)','execute') or has_function_privilege('anon','public.internal_transfer(uuid,text,bigint,uuid,text)','execute') then raise exception 'Unauthorized RPC privilege'; end if;
 if exists(select 1 from public.journals j left join public.journal_lines l on l.journal_id=j.id where j.status='posted' group by j.id having count(l.id)<2 or sum(l.debit_minor-l.credit_minor)<>0) then raise exception 'Unbalanced journal'; end if;
 if exists(select 1 from public.journal_lines l join public.journals j on j.id=l.journal_id join public.ledger_accounts a on a.id=l.ledger_account_id where j.currency<>a.currency) then raise exception 'Currency inconsistency'; end if;
 if not exists(select 1 from pg_trigger where tgname='protect_journal' and not tgisinternal) or not exists(select 1 from pg_trigger where tgname='protect_journal_line' and not tgisinternal) then raise exception 'Missing ledger immutability triggers'; end if;
end $$;
-- These calls must fail before any financial/customer record can be written.
do $$ begin
 begin
  perform public.internal_transfer(gen_random_uuid(),'AVTEST',100,gen_random_uuid(),'Authorization test');
  raise exception 'Unauthenticated transfer unexpectedly accepted';
 exception when others then
  if sqlerrm <> 'Two-factor verification required for transfers' then raise; end if;
 end;
 begin
  perform public.verify_kyc_result(gen_random_uuid(),'test-provider','test-reference',true);
  raise exception 'Unverified KYC unexpectedly accepted';
 exception when others then
  if sqlerrm <> 'Provider verifier service only' then raise; end if;
 end;
 begin
  perform public.review_application(gen_random_uuid(),'approved','Authorization test');
  raise exception 'Unauthorized review unexpectedly accepted';
 exception when others then
  if sqlerrm <> 'Compliance permission and MFA required' then raise; end if;
 end;
end $$;
-- Staff detail, note writes and paged statements must reject unauthenticated calls.
do $$ begin
 if has_function_privilege('anon','public.staff_customer_detail(uuid)','execute') or has_function_privilege('anon','public.my_transaction_page(integer,integer)','execute') then raise exception 'Public customer-detail access'; end if;
 if not exists(select 1 from pg_trigger where tgname='protect_customer_notes' and not tgisinternal) then raise exception 'Missing internal-note immutability'; end if;
 begin perform public.staff_customer_detail(gen_random_uuid()); raise exception 'Unauthorized customer detail accepted'; exception when others then if sqlerrm<>'Staff read permission and MFA required' then raise; end if; end;
 begin perform public.add_customer_note(gen_random_uuid(),'Authorization test note'); raise exception 'Unauthorized note accepted'; exception when others then if sqlerrm<>'Staff note permission and MFA required' then raise; end if; end;
 begin perform public.my_transaction_page(0,250); raise exception 'Unauthenticated statement accepted'; exception when others then if sqlerrm<>'Sign in required' then raise; end if; end;
 begin perform public.complete_customer_registration(); raise exception 'Unauthenticated registration accepted'; exception when others then if sqlerrm<>'Sign in required' then raise; end if; end;
end $$;
select 'passed' as structural_and_negative_authorization_checks;
-- Run owner/MFA/provider-settlement scenarios separately with authorized staging fixtures.
-- No fabricated customer balances are created by this test file.
