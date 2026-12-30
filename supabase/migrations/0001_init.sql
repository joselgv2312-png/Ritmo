-- RITMO: esquema inicial com segurança por linha (RLS) em todas as tabelas.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default 'Pessoa' check (char_length(name) between 1 and 60)
);
create table public.settings (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  onboarded boolean not null default false,
  focus_areas text[] not null default '{}',
  best_period text not null default 'Manhã',
  weekdays int[] not null default '{0,1,2,3,4}',
  day_start text not null default '07:30',
  day_end text not null default '22:30',
  session_minutes int not null default 25 check (session_minutes between 1 and 180),
  reduce_motion boolean not null default false,
  plan text not null default 'free' check (plan in ('free','plus'))
);
create table public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  area text not null default 'Pessoal',
  time text not null,
  duration int not null check (duration between 1 and 600),
  daily boolean not null default false,
  date date not null,
  unique (id, user_id)
);
create table public.completions (
  activity_id uuid not null,
  user_id uuid not null default auth.uid(),
  date date not null,
  primary key (activity_id, date),
  foreign key (activity_id, user_id) references public.activities (id, user_id) on delete cascade
);
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  why text not null default '',
  deadline text not null default '',
  next_step text not null default '',
  area text not null default 'Pessoal',
  progress int not null default 0 check (progress between 0 and 100)
);
create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  unique (id, user_id)
);
create table public.habit_logs (
  habit_id uuid not null,
  user_id uuid not null default auth.uid(),
  date date not null,
  primary key (habit_id, date),
  foreign key (habit_id, user_id) references public.habits (id, user_id) on delete cascade
);
create table public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null,
  minutes int not null check (minutes between 1 and 600),
  date date not null
);

-- Comunidade
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  topic text not null check (topic in ('Estudos','Leitura','Trabalho','Hábitos','Retomada')),
  body text not null check (char_length(btrim(body)) between 1 and 280),
  created_at timestamptz not null default now()
);
create table public.replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 280),
  created_at timestamptz not null default now()
);
create table public.likes (
  post_id uuid not null references public.posts on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  primary key (post_id, user_id)
);
create table public.saves (like public.likes including all);
alter table public.saves
  add foreign key (post_id) references public.posts on delete cascade,
  add foreign key (user_id) references auth.users on delete cascade;
create table public.follows (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  target_id uuid not null references public.profiles on delete cascade,
  primary key (user_id, target_id), check (user_id <> target_id)
);
create table public.blocks (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  target_id uuid not null references public.profiles on delete cascade,
  primary key (user_id, target_id), check (user_id <> target_id)
);
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  post_id uuid not null references public.posts on delete cascade,
  reason text not null check (char_length(reason) between 1 and 80),
  created_at timestamptz not null default now(),
  unique (user_id, post_id)
);
create index on public.posts (created_at desc);
create index on public.replies (post_id, created_at);
create index on public.activities (user_id, date);
create index on public.focus_sessions (user_id, date);

-- Verdadeiro quando há bloqueio entre a pessoa logada e "other", em qualquer direção.
create schema if not exists private;
create function private.is_blocked(other uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.blocks
    where (user_id = auth.uid() and target_id = other)
       or (user_id = other and target_id = auth.uid()));
$$;
grant usage on schema private to authenticated;
grant execute on function private.is_blocked(uuid) to authenticated;

-- Cria o perfil e as preferências no cadastro.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (new.id, left(coalesce(nullif(btrim(new.raw_user_meta_data->>'name'), ''), 'Pessoa'), 60));
  insert into public.settings (user_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function private.handle_new_user();

do $$
declare t text;
begin
  foreach t in array array['profiles','settings','activities','completions','goals','habits','habit_logs',
    'focus_sessions','posts','replies','likes','saves','follows','blocks','reports'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke all on public.%I from authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
  -- Dados privados: cada pessoa só enxerga e altera o que é seu.
  foreach t in array array['activities','completions','goals','habits','habit_logs','focus_sessions',
    'likes','saves','follows','blocks'] loop
    execute format('create policy own on public.%I for all to authenticated
      using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;

-- O plano não pode ser alterado pelo cliente.
revoke insert, update, delete on public.settings from authenticated;
grant update (onboarded, focus_areas, best_period, weekdays, day_start, day_end, session_minutes, reduce_motion)
  on public.settings to authenticated;
create policy read_own on public.settings for select to authenticated using (user_id = auth.uid());
create policy edit_own on public.settings for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy read_all on public.profiles for select to authenticated using (true);
create policy edit_own on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy read_visible on public.posts for select to authenticated using (not private.is_blocked(user_id));
create policy add_own on public.posts for insert to authenticated with check (user_id = auth.uid());
create policy drop_own on public.posts for delete to authenticated using (user_id = auth.uid());

create policy read_visible on public.replies for select to authenticated using (
  not private.is_blocked(user_id) and exists (select 1 from public.posts p where p.id = post_id));
create policy add_own on public.replies for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.posts p where p.id = post_id));
create policy drop_own on public.replies for delete to authenticated using (user_id = auth.uid());

-- Denúncias: a pessoa registra, mas ninguém lê pelo app (moderação usa o painel).
create policy add_own on public.reports for insert to authenticated with check (user_id = auth.uid());
