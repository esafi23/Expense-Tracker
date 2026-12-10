-- Kukkaro schema: every user sees and changes only their own expenses and budgets.

create type public.category as enum (
  'food',
  'housing',
  'transport',
  'shopping',
  'health',
  'fun',
  'other'
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- money is stored in cents to avoid floating point rounding
  amount_cents integer not null check (amount_cents > 0 and amount_cents <= 10000000),
  description text not null check (char_length(description) between 1 and 80),
  category public.category not null,
  spent_on date not null default current_date,
  created_at timestamptz not null default now()
);

create index expenses_user_month_idx on public.expenses (user_id, spent_on desc);

create table public.budgets (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category public.category not null,
  monthly_limit_cents integer not null check (monthly_limit_cents > 0 and monthly_limit_cents <= 10000000),
  primary key (user_id, category)
);

-- Row level security: the API can only reach rows that belong to the signed-in user
alter table public.expenses enable row level security;
alter table public.budgets enable row level security;

create policy "Users read their own expenses" on public.expenses
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Users add their own expenses" on public.expenses
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Users edit their own expenses" on public.expenses
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users delete their own expenses" on public.expenses
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Users read their own budgets" on public.budgets
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Users add their own budgets" on public.budgets
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Users edit their own budgets" on public.budgets
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users delete their own budgets" on public.budgets
  for delete to authenticated using ((select auth.uid()) = user_id);

-- New tables are not exposed to the Data API by default, so grant access explicitly.
-- Signed-out visitors (anon) get nothing.
revoke all on public.expenses, public.budgets from anon;
grant select, insert, update, delete on public.expenses, public.budgets to authenticated;
grant usage on type public.category to authenticated;
