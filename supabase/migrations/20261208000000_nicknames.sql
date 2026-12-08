-- 닉네임 중복 확인용 테이블.
-- 사용자마다 익명 계정(auth.users) 하나, 닉네임 하나. 대소문자·앞뒤 공백은 같은 닉네임으로 본다.
-- 필요 설정: Supabase 대시보드 > Authentication > Sign In / Providers > "Allow anonymous sign-ins" 켜기

create table public.nicknames (
  owner uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  nickname text not null check (char_length(btrim(nickname)) between 1 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 같은 닉네임은 하나만 (대소문자 무시)
create unique index nicknames_nickname_key on public.nicknames (lower(btrim(nickname)));

alter table public.nicknames enable row level security;

-- 자기 닉네임 줄만 읽고 쓸 수 있다. 다른 사람의 닉네임 목록은 볼 수 없다.
create policy "내 닉네임 읽기" on public.nicknames
  for select to authenticated using (owner = (select auth.uid()));
create policy "내 닉네임 등록" on public.nicknames
  for insert to authenticated with check (owner = (select auth.uid()));
create policy "내 닉네임 바꾸기" on public.nicknames
  for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
create policy "내 닉네임 지우기" on public.nicknames
  for delete to authenticated using (owner = (select auth.uid()));

-- 다른 사람이 이미 쓰는 닉네임인지만 알려 주는 함수 (목록은 드러내지 않는다)
create function public.nickname_available(name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1
    from public.nicknames n
    where lower(btrim(n.nickname)) = lower(btrim(name))
      and n.owner is distinct from (select auth.uid())
  );
$$;

revoke all on function public.nickname_available(text) from public;
grant execute on function public.nickname_available(text) to authenticated;
