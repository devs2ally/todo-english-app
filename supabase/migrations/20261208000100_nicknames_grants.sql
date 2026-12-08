-- 새 테이블에 Data API 권한이 자동으로 붙지 않는 프로젝트를 위해 직접 준다.
-- 실제로 어떤 줄을 읽고 쓸 수 있는지는 RLS 정책(내 닉네임만)이 다시 막는다.
grant select, insert, update, delete on table public.nicknames to authenticated;
