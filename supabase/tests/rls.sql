-- Teste local das regras de acesso (simula o esquema auth do Supabase).
\set ON_ERROR_STOP on
create role anon; create role authenticated;
create schema auth;
create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true),'')::uuid $$;
grant usage on schema auth, public to authenticated, anon;
\i supabase/migrations/0001_init.sql
insert into auth.users values ('00000000-0000-0000-0000-00000000000a','{"name":"Ana"}'),('00000000-0000-0000-0000-00000000000b','{"name":"Bruno"}');
set role authenticated;
set test.uid = '00000000-0000-0000-0000-00000000000a';
insert into activities (title,time,duration,date) values ('Ler','08:00',20,current_date);
insert into posts (topic,body) values ('Estudos','Post da Ana');
set test.uid = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  assert (select count(*) from activities) = 0, 'B enxergou atividade de A';
  assert (select count(*) from posts) = 1, 'B deveria ver o post';
  begin update settings set plan='plus'; raise 'alterou o plano'; exception when insufficient_privilege then null; end;
  begin insert into posts (user_id,topic,body) values ('00000000-0000-0000-0000-00000000000a','Estudos','falso'); raise 'publicou como outra pessoa'; exception when insufficient_privilege then null; end;
  begin insert into completions (activity_id,date) values (gen_random_uuid(), current_date); raise 'conclusão órfã'; exception when foreign_key_violation then null; end;
end $$;
insert into blocks (target_id) values ('00000000-0000-0000-0000-00000000000a');
do $$ begin assert (select count(*) from posts) = 0, 'bloqueio não escondeu o post'; end $$;
set test.uid = '00000000-0000-0000-0000-00000000000a';
do $$ begin
  assert (select count(*) from blocks) = 0, 'A enxergou o bloqueio';
  assert (select count(*) from posts) = 1, 'A deveria ver o próprio post';
end $$;
\echo RLS OK
