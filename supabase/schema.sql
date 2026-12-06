-- Run this once in Supabase: SQL Editor > New query > paste > Run.

create table if not exists public.expenses (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  amount     numeric(12,2) not null check (amount > 0 and amount <= 100000000),
  spent_on   date not null,
  category   text not null check (category in
             ('Lunch','Dinner','Snacks','Transport','Bills','Shopping','Health','Entertainment','Other')),
  note       text not null default '' check (char_length(note) <= 120),
  created_at timestamptz not null default now()
);

create index if not exists expenses_user_date_idx on public.expenses (user_id, spent_on, id);

-- Privacy: every user can only see and change their own rows.
alter table public.expenses enable row level security;

drop policy if exists "own rows: select" on public.expenses;
drop policy if exists "own rows: insert" on public.expenses;
drop policy if exists "own rows: update" on public.expenses;
drop policy if exists "own rows: delete" on public.expenses;

create policy "own rows: select" on public.expenses for select to authenticated using (user_id = auth.uid());
create policy "own rows: insert" on public.expenses for insert to authenticated with check (user_id = auth.uid());
create policy "own rows: update" on public.expenses for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows: delete" on public.expenses for delete to authenticated using (user_id = auth.uid());

-- Anonymous (logged-out) visitors get nothing.
revoke all on public.expenses from anon;
