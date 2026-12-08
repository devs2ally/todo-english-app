-- 사용자의 기록(출석·푼 기록·닉네임·생일·난이도 등)을 서버에도 보관한다.
-- 앱이 기기 저장소에 쓸 때마다 자동으로 올라가서, 앱을 지우거나 기기를 바꿔도 되살릴 수 있다.
-- 한 사람에 한 줄(owner = 익명 계정). data는 { "tea.attendance": [...], "tea.birthday": {...}, ... } 모양이다.

create table public.user_data (
  owner uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_data enable row level security;

create policy "내 기록 읽기" on public.user_data
  for select to authenticated using (owner = (select auth.uid()));
create policy "내 기록 올리기" on public.user_data
  for insert to authenticated with check (owner = (select auth.uid()));
create policy "내 기록 갱신" on public.user_data
  for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
create policy "내 기록 지우기" on public.user_data
  for delete to authenticated using (owner = (select auth.uid()));

grant select, insert, update, delete on table public.user_data to authenticated;

-- 닉네임과 생일이 모두 맞으면, 예전 익명 계정이 갖고 있던 닉네임과 기록을 지금 계정으로 옮기고 기록을 돌려준다.
-- (앱을 지워서 예전 익명 계정에 다시 들어갈 수 없을 때 쓴다. 맞는 계정이 없으면 null)
create function public.recover_account(p_name text, p_month int, p_day int)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  old_owner uuid;
  result jsonb;
begin
  if me is null then
    raise exception 'not authenticated';
  end if;

  select n.owner into old_owner
  from public.nicknames n
  join public.user_data u on u.owner = n.owner
  where lower(btrim(n.nickname)) = lower(btrim(p_name))
    and (u.data -> 'tea.birthday' ->> 'month')::int = p_month
    and (u.data -> 'tea.birthday' ->> 'day')::int = p_day;

  if old_owner is null then
    return null;
  end if;

  if old_owner <> me then
    -- 이 기기에서 새로 만들어진 빈 계정의 줄은 치우고, 예전 계정의 줄을 가져온다
    delete from public.nicknames where owner = me;
    delete from public.user_data where owner = me;
    update public.nicknames set owner = me where owner = old_owner;
    update public.user_data set owner = me where owner = old_owner;
  end if;

  select data into result from public.user_data where owner = me;
  return result;
end;
$$;

revoke all on function public.recover_account(text, int, int) from public;
grant execute on function public.recover_account(text, int, int) to authenticated;
