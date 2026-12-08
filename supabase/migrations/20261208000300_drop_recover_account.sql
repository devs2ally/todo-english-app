-- 구글 로그인으로 계정이 정해지므로 "닉네임+생일로 이어받기" 함수는 쓰지 않는다
drop function if exists public.recover_account(text, int, int);
