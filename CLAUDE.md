# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 무엇을 만드는가
개인용 영어 어휘 학습 PWA "별자리 영어"다. 요구사항 원본은 [SPEC.md](SPEC.md)이고, 앱 코드는 `app/`에 둔다.
0. 첫 실행 프로필: 1단계 닉네임 → 2단계 생일(별자리 모양 선택기). 생일로 12별자리 캐릭터가 정해진다 (그 전에 구글 로그인 화면이 한 번 나온다. 닉네임 중복은 서버로 확인)
1. 대시보드: 출석, 일별·월별·연도별 진척률
2. 단어 맞추기: 한↔영 양방향. 답을 확인하면 영어, 발음기호(IPA), 한국어를 표시한다
3. 회화 빈칸 맞추기: 하·중·상은 빈칸 1·2·3개, 한↔영 양방향

## 누가 쓰는가
사용자 본인 1명이다. 일상 회화는 되지만 어휘가 부족하다. 출퇴근길에 아이폰으로 쓴다.

## 매번 지킬 것
- 대상은 아이폰 Safari의 홈 화면 PWA다. Vibration API를 쓰지 않는다. 오답은 흔들림과 빨강, 정답은 canvas-confetti 폭죽과 초록으로 표시한다.
- 오프라인에서 동작해야 한다. 단어와 문장은 앱에 내장한다. 서버는 **닉네임 중복 확인과 기록 자동 백업**에 쓴다. 학습은 인터넷 없이 되고, 기록은 연결될 때 올라간다.
- 출석, 학습 기록, 닉네임, 생일, 난이도는 기기(localStorage)에 저장하고, 바뀔 때마다 서버(`user_data` 테이블, 구글·카카오 계정 한 줄)에도 자동으로 올린다(`lib/sync.ts`, 닉네임이 없는 빈 기기는 올리지 않는다). 로그인은 구글(Supabase Auth)이고 세션은 기기에 남는다(`App.tsx`의 `auth` 상태, `pages/LoginScreen`). 앱을 지우거나 기기를 바꿔도 같은 구글 계정으로 로그인하면 서버 기록을 되살린다(`restoreFromServer`). 인터넷이 없을 때 기기에 기록이 있으면 로그인 없이 쓴다.
- 서버: Supabase 프로젝트 `todo-english-app`(ref `erjyxpowscsgqttdbuts`). 앱 쪽 코드는 `src/lib/server.ts` 하나뿐이다. 연결 정보는 `app/.env.local`(git 제외, publishable 키만. secret 키 금지), 양식은 `app/.env.example`. 구글 계정(`auth.uid()`)으로 주인을 구분한다.
- DB 변경은 `supabase/migrations/`에 SQL 파일을 추가하고 **Claude가 직접 적용**한다: `npx supabase@latest db push --remote --yes` (C:\myApp에서, CLI 로그인·link 완료 상태). 새 테이블에는 RLS와 `grant ... to authenticated`를 같이 넣는다(이 프로젝트는 권한이 자동으로 붙지 않는다).
- 디자인은 시안 C **"밤하늘 별자리"**로 정했다(원본은 `design/c-constellation.html`). 색과 글꼴 토큰은 `app/src/index.css`의 `@theme`(night, star, lav, moon, dim, Hahmlet(함렛))만 쓴다. `lav`는 이름만 남고 값은 금색이다(보라색은 쓰지 않는다). 출석한 날은 별(✦)이다. 모바일 우선, 한 손 조작(주요 버튼은 아래쪽)으로 만든다.
- 두 퀴즈의 출제 방향과 정답·오답 효과는 공통 로직으로 묶는다.
- 스택은 React + Vite + TypeScript, Tailwind CSS, Recharts다.
- 기능은 한 번에 하나씩 붙이고, 사용자와는 한국어로 소통한다.

## 화면 약속
- 화면의 모든 문구는 "-해요"로 끝나는 말투로 쓰고, 사용자를 "닉네임님"이라고 부른다. (예: "OO님, 오늘도 출석했어요!") 닉네임은 한 모듈에서만 읽고, 문구에 직접 쓰지 않는다.
- 날짜는 `2026.11.11` 형식(YYYY.MM.DD)으로 표시한다. 날짜 포맷 함수 하나를 만들어 모든 화면에서 그것만 쓴다.
- 버튼 문구는 "저장", "삭제"처럼 그 버튼이 하는 일을 그대로 적는다. ("확인", "OK"처럼 뜻이 모호한 문구는 쓰지 않는다.)

## 실행 방법 (`app/` 폴더)
- 처음 한 번: `cd app` → `npm install`
- 개발 서버: `npm run dev` → PC에서 http://localhost:5173 으로 확인한다.
- 샘플 기록으로 보기: http://localhost:5173/?demo=1 (메모리에서만 만들고, localStorage에는 쓰지 않는다)
- 빌드(타입 검사 포함): `npm run build` · 린트: `npm run lint` (oxlint). 테스트는 아직 없다.
- 아이폰에서 확인: PC와 같은 와이파이에서 `npm run dev -- --host`를 실행하고, 터미널에 나오는 `Network:` 주소(예: http://192.168.x.x:5173)로 접속한다.
- 주의: 홈 화면 추가와 오프라인(service worker)은 HTTPS가 필요하다. 이 두 기능은 배포 주소에서 확인한다.

## 만들지 않을 것 (1차)
앱스토어 출시, 음성(TTS), 단어·문장 추가와 편집, 오답노트, 게임 요소. (단어 복습하기는 만들었다.) 요청이 없으면 먼저 만들지 않는다.

## 상태
1차 핵심 화면(닉네임, 대시보드, 난이도, 학습 메뉴, 단어 맞추기, 회화 빈칸)을 모두 구현했다. PWA 설정(manifest, service worker, 글꼴 오프라인)은 만들었다(`vite.config.ts`의 vite-plugin-pwa, 아이콘은 `app/public`, 글꼴은 `@fontsource/hahmlet`). 배포는 아직 없다. 배포 주소가 `/`가 아닌 하위 경로면 `base`·manifest `start_url`·`scope`를 맞춘다.
- 캐릭터: `lib/zodiac.ts`(12별자리 날짜·이름·성격·색)와 `components/ZodiacCharacter.tsx`(SVG). 몸은 모두 같고 소품과 표정(눈·입·눈썹 조합)이 별자리마다 다르다. 캐릭터 자리는 `CharacterMoon`을 쓴다(점선 동그라미 안에 캐릭터, 보름달 없음. 생일 전에는 점선 동그라미와 작은 별). 12종 확인: http://localhost:5173/?characters=1
- 화면 흐름(`src/App.tsx`의 `screen` 상태, 라우터 없음): 닉네임 → 생일(처음 한 번, `pages/NicknameStep`·`BirthdayStep`) → 대시보드 → **출석하기**(이때 오늘 출석을 기록) → 난이도 설정(처음 한 번) → 학습 메뉴(단어 풀기·회화 풀기) → 퀴즈.
- `src/lib/`: `storage.ts`(localStorage 유일한 진입점, `tea.*` 키), `date.ts`, `nickname.ts`, `level.ts`(하·중·상 = 중등 영어·고등 이상·비즈니스 영어, 회화 빈칸 1·2·3), `stats.ts`, `quiz.ts`(출제 방향, 보기 생성, 낱말 나누기 공통), `useQuizRun.ts`(두 퀴즈의 진행·채점·효과·기록 저장 훅), `sentenceQuiz.ts`(빈칸 문제 생성·채점), `progress.ts`(이미 나온 단어·문장 id, `tea.seen`), `wordQuiz.ts`(새 단어 순서대로 / 복습 무작위), `feedback.ts`(정답 폭죽), `ui.ts`(공통 버튼 클래스), `demo.ts`.
- 힌트는 `useHint.ts`에 있다. 답하기 전 5초마다 정답 글자를 앞에서부터 하나씩 회색으로 보여주고, "힌트 보기"로 바로 하나 더 볼 수 있다. 마지막 한 글자는 끝까지 감춘다. 힌트를 써도 채점은 같다.
- 학습 방식: 단어 풀기·회화 풀기는 **아직 안 나온 것을 목록 순서대로** 낸다(보기만 무작위, 문제를 풀 때마다 `markSeen`). 복습하기(`WordQuiz mode="review"`, 기록 type `review`)는 나온 단어 중에서 무작위다. 회화는 다 풀면 무작위로 다시 낸다.
- 대시보드 별자리(`Constellation.tsx`)는 canvas 3D다. 끌면 돌아가고, 처음에는 "오늘" 별 앞에서 시작한다(휠·두 손가락·버튼으로 전체 하늘). 12별자리 모양과 태양계 행성이 함께 있고, 행성을 누르면 가까이 간다. 행성 질감은 `lib/drawPlanet.ts`가 노이즈로 만든다(빛무리·광선 없이 사진처럼).
- 출석 별자리(`lib/trophies.ts`): 출석(연속 아니어도 됨) 하루 = 별 하나. 365일에 왕관, 730일에 트로피, 1095일에 롱소드(보석 박힌 칼) 윤곽이 완성된다. 아직 안 뜬 자리는 흐린 점으로 보인다. 단어·회화를 모두 푼 날의 별은 금색.
- 진척률 그래프(`ProgressChart.tsx`)는 금색 선 그래프 하나다(보라색 금지).
- 퀴즈 공통 UI는 `src/components/quiz/`(QuizSetup, QuizTopBar, QuizResult, HintButton)에 있다. 새 퀴즈도 `useQuizRun`과 이 컴포넌트를 쓴다.
- 데이터: `src/data/words.ts`(하 40·중 70·상 39개), `src/data/sentences.ts`(하 20·중 40·상 25개). 난이도별 `*_BY_TIER`로 나뉘고 목록 순서가 새로 공부하는 순서다. 상은 비즈니스 어휘와 문법(관계대명사, 현재완료, 과거완료, 가정법). 데이터를 고치면 빈칸 검사를 돌린다(빈칸 낱말이 문장에 정확히 한 번). 문장의 `enBlanks`·`koBlanks`는 그 문장에 **띄어쓰기 단위로 딱 한 번** 나오는 낱말(문장부호 제외) 3개씩이어야 한다.
- 화면 전환은 `index.css`의 `.screen-in`(화면 열림), `.card-in`(다음 문제), `.fade-in`이다. `backwards` 채우기라 끝나면 transform이 남지 않는다. fixed 요소(하단 버튼)는 이 클래스가 붙은 요소 밖에 둔다.
- 금색 별: 단어·회화를 둘 다 한 세트 이상 끝낸 날(`stats.ts`의 `getClearedDays`). 출석 달력과 별자리에서 금색(moon) 별로 그린다.
- 오답 흔들림은 `index.css`의 `.shake` 클래스다. 동작 줄이기 설정에서는 효과를 끈다.
- 퀴즈가 끝나면 `addSession({date, type, total, correct})`로 기록한다. 대시보드 통계는 이 기록만 보고 계산한다. push하기 전에 사용자가 직접 `gh auth login`을 해야 한다. 저장소는 `devs2ally/todo-english-app`이다.
