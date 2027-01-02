-- Queries: who sees which, who can answer, and what gets emailed.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(40);

create function pg_temp.person(p_id uuid, p_email text) returns void language sql as $$
  insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at)
    values (p_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', p_email, now());
  insert into auth.sessions (id, user_id, created_at, updated_at) values (p_id, p_id, now(), now());
$$;
create function pg_temp.act(p_id uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_id, 'session_id', p_id,
    'role', 'authenticated', 'amr', json_build_array(json_build_object('method', 'otp')))::text, true);
  perform set_config('role', 'authenticated', true);
end $$;
create function pg_temp.q() returns uuid language sql as $$ select current_setting('test.q')::uuid $$;
grant execute on all functions in schema pg_temp to public;

\set boss   '''00000000-0000-0000-0000-0000000000a1'''
\set comm   '''00000000-0000-0000-0000-0000000000a2'''
\set equity '''00000000-0000-0000-0000-0000000000a5'''
\set ana    '''00000000-0000-0000-0000-0000000000b1'''
\set ben    '''00000000-0000-0000-0000-0000000000b2'''

delete from public.emails;
delete from public.queries;
delete from public.user_roles;
update public.settings set site_url = 'https://site.test';
select pg_temp.person(:boss, 'boss@test.example');
select pg_temp.person(:comm, 'comm@test.example');
select pg_temp.person(:equity, 'equity@test.example');
select pg_temp.person(:ana, 'ana@test.example');
select pg_temp.person(:ben, 'ben@test.example');
select private.assign_role('boss@test.example', 'super_admin');
select private.assign_role('comm@test.example', 'org_comm');
select private.assign_role('equity@test.example', 'equity');

-- ── Asking ──
select pg_temp.act(:ana);
select throws_ok($$ select ask_query('  ', 'x') $$, '22023', null, 'a query needs a subject');
select throws_ok($$ select ask_query('Visa', E' \n ') $$, '22023', null, 'and something to say');
select is_empty('select 1 from queries', 'and a refused one leaves nothing behind');
select set_config('test.q', ask_query(E'Visa\nletter', 'When does it come? SECRET')::text, true);
select results_eq('select subject, status from queries', $$ values ('Visa letter', 'open') $$, 'the asker sees their query');
select is((select count(*) from query_messages), 1::bigint, 'and what they wrote');
select throws_ok($$ insert into queries (asker_id, subject) values ('00000000-0000-0000-0000-0000000000b1', 'x') $$, '42501', null, 'nobody writes to the table directly');
select throws_ok($$ update query_messages set body = 'x' $$, '42501', null, 'or rewrites a message');
select throws_ok($$ select answer_query(pg_temp.q(), 'x') $$, '42501', null, 'the asker cannot answer as staff');
select throws_ok($$ select assign_query(pg_temp.q(), null) $$, '42501', null, 'or assign');
select throws_ok($$ select set_query_closed(pg_temp.q(), true) $$, '42501', null, 'or close');

-- ── Everyone else ──
select pg_temp.act(:ben);
select is_empty('select 1 from queries', 'other people see no queries');
select is_empty('select 1 from query_messages', 'or messages');
select throws_ok($$ select reply_to_query(pg_temp.q(), 'x') $$, '22023', 'There is no such query.', 'or reply to one');
select pg_temp.act(:equity);
select is_empty('select 1 from queries', 'staff see nothing until it is assigned to them');
select throws_ok($$ select answer_query(pg_temp.q(), 'x') $$, '42501', null, 'and cannot answer it');
select throws_ok($$ select assign_query(pg_temp.q(), '00000000-0000-0000-0000-0000000000a5') $$, '42501', null, 'or assign it to themselves');
select is(my_access() ->> 'staff', 'true', 'but the page knows they are staff');
select pg_temp.act(:comm);
select is_empty('select 1 from queries', 'that includes Org Comm');

-- ── Assigning ──
select pg_temp.act(:boss);
select is((select count(*) from query_messages), 1::bigint, 'a super admin sees every query');
select throws_ok($$ select assign_query(pg_temp.q(), '00000000-0000-0000-0000-0000000000b2') $$, '22023', null, 'only someone with a role can be assigned');
select lives_ok($$ select assign_query(pg_temp.q(), '00000000-0000-0000-0000-0000000000a5') $$, 'assigning works');
select assign_query(pg_temp.q(), '00000000-0000-0000-0000-0000000000a5');
select results_eq('select kind, recipient from emails', $$ values ('query_assigned', 'equity@test.example') $$, 'and tells that person, once');

-- ── Answering ──
select pg_temp.act(:equity);
select is((select count(*) from query_messages), 1::bigint, 'the person assigned sees it');
select is((select count(*) from profiles), 1::bigint, 'but not who asked');
select is_empty('select 1 from emails', 'nor the emails');
select lives_ok($$ select answer_query(pg_temp.q(), 'Next week. PRIVATE') $$, 'and can answer');
select is((select status from queries), 'answered', 'which marks it answered');
select pg_temp.act(:boss);
select results_eq($$ select recipient, subject ~ 'Q-\d{3}', body ~ 'https://site\.test/queries/' from emails where kind = 'query_answered' $$,
  $$ values ('ana@test.example', true, true) $$, 'the asker is emailed a link');
select is_empty($$ select 1 from emails where subject || body ~ 'SECRET|PRIVATE|Visa' $$, 'and nothing that was written');
select isnt_empty($$ select 1 from audit_log where action = 'query.answered' and actor_email = 'equity@test.example' $$, 'the log says who answered');
select pg_temp.act(:comm);
select is_empty('select 1 from emails', 'Org Comm does not see emails about queries');
select pg_temp.act(:ana);
select is((select count(*) from query_messages where from_staff), 1::bigint, 'the asker reads the answer');

-- ── Closing and coming back ──
select pg_temp.act(:equity);
select set_query_closed(pg_temp.q(), true);
select is((select status from queries), 'closed', 'the person assigned can close it');
select pg_temp.act(:ana);
select reply_to_query(pg_temp.q(), 'One more thing');
select is((select status from queries), 'open', 'a reply opens it again');
select throws_ok($$ do $x$ begin for i in 1..20 loop perform public.reply_to_query(current_setting('test.q')::uuid, 'x'); end loop; end $x$ $$,
  '22023', 'That is a lot of messages in an hour. Try again later.', 'nobody can flood us');

-- ── Losing access ──
reset role;
select private.remove_role('equity@test.example', 'equity');
select pg_temp.act(:equity);
select is_empty('select 1 from queries', 'losing the role ends access at once');
select throws_ok($$ select answer_query(pg_temp.q(), 'x') $$, '42501', null, 'to answering too');
select pg_temp.act(:boss);
select lives_ok($$ select assign_query(pg_temp.q(), null) $$, 'an assignment can be taken away');
select lives_ok($$ select save_email_template('query_answered', 'Hi', '{{queries_url}}') $$, 'the wording can be changed');
select throws_ok($$ select save_email_template('query_answered', 'Hi', '{{contact_name}}') $$, '22023', null, 'with the placeholders it has');

select * from finish();
rollback;
