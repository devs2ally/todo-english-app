import { useEffect, useState } from 'react'
import { getBirthday, setBirthday, zodiacOfBirthday, type Birthday } from './lib/birthday'
import { toDateKey } from './lib/date'
import { createDemoData, isDemoMode } from './lib/demo'
import { getLevel, setLevel, type Level } from './lib/level'
import { DEFAULT_NICKNAME, getSavedNickname, setNickname } from './lib/nickname'
import { restoreFromServer } from './lib/sync'
import { getSignInState, serverReady } from './lib/server'
import { DEFAULT_GOAL, getAttendance, getSessions, markAttendance, readGoal, saveGoal, type DailyGoal, type StudyData } from './lib/storage'
import Dashboard from './pages/Dashboard'
import CharacterSheet from './pages/CharacterSheet'
import ListenQuiz from './pages/ListenQuiz'
import GoalSetup from './pages/GoalSetup'
import LoginScreen from './pages/LoginScreen'
import LevelSetup from './pages/LevelSetup'
import BirthdayStep from './pages/BirthdayStep'
import NicknameStep from './pages/NicknameStep'
import SentenceQuiz from './pages/SentenceQuiz'
import StudyMenu from './pages/StudyMenu'
import WordQuiz from './pages/WordQuiz'
import { seenWords, unseenWords } from './lib/wordQuiz'

// 화면 흐름: (처음 한 번) 닉네임·생일 → 대시보드 → 출석하기 → (처음이면) 난이도 설정 → 학습 메뉴 → 단어 풀기 / 회화 풀기
type Screen = 'dashboard' | 'level' | 'menu' | 'word' | 'review' | 'sentence' | 'listen' | 'goal' | 'characters'

function loadStored(): StudyData {
  return { attendance: getAttendance(), sessions: getSessions() }
}

export default function App() {
  // 엔터키: 화면의 주 버튼(data-enter)을 누른 것으로 처리한다.
  // 입력칸이 form 안에 있으면 form이 알아서 제출하고, 버튼·링크에 포커스가 있으면 그 버튼이 눌린다.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || e.isComposing || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
      const el = e.target instanceof HTMLElement ? e.target : null
      if (el && (el.closest('form') || el.closest('button, a, textarea, select, [role="button"], [role="radio"]'))) return
      const primary = document.querySelector<HTMLButtonElement>('button[data-enter]:not(:disabled)')
      if (!primary) return
      e.preventDefault()
      primary.click()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const [demo] = useState(isDemoMode)
  const [today] = useState(() => new Date())
  const [data, setData] = useState<StudyData>(() => (demo ? createDemoData(today) : loadStored()))
  const [nickname, setNicknameState] = useState(getSavedNickname)
  // 샘플 모드는 생일 대신 물고기자리 친구를 보여준다
  const [birthday, setBirthdayState] = useState<Birthday | null>(() => (demo ? { month: 3, day: 1 } : getBirthday()))
  /** 닉네임·생일을 바꾸는 중이면 그 단계 */
  const [profileStep, setProfileStep] = useState<'nickname' | 'birthday' | null>(null)
  const [level, setLevelState] = useState<Level | null>(getLevel)
  const [goal, setGoalState] = useState<DailyGoal | null>(() => (demo ? DEFAULT_GOAL : readGoal()))
  const [screen, setScreen] = useState<Screen>('dashboard')
  // 난이도를 어디서 열었는지: 메뉴에서 열면 메뉴로, 대시보드에서 열면 대시보드로 돌아간다
  const [levelFrom, setLevelFrom] = useState<'menu' | 'dashboard'>('menu')
  // 로그인 확인: 로그인(세션)이 없으면 구글 로그인 화면, 로그인했는데 기기가 비어 있으면 서버에서 기록을 되살린다.
  // 인터넷이 없을 때 기기에 기록이 있으면 로그인 없이 그대로 쓴다.
  const [auth, setAuth] = useState<'checking' | 'in' | 'out' | 'offline'>(() => (demo || !serverReady ? 'in' : 'checking'))
  const [restoring, setRestoring] = useState(false)
  useEffect(() => {
    if (auth !== 'checking') return
    let alive = true
    void getSignInState().then(async (s) => {
      if (!alive) return
      if (s === 'offline' && getSavedNickname() !== null) return setAuth('in')
      if (s !== 'in') return setAuth(s)
      if (getSavedNickname() !== null) return setAuth('in')
      setRestoring(true)
      const timeout = new Promise<boolean>((r) => setTimeout(() => r(false), 4000))
      const restored = await Promise.race([restoreFromServer(), timeout])
      if (!alive) return
      if (restored) window.location.reload()
      else {
        setRestoring(false)
        setAuth('in')
      }
    })
    return () => {
      alive = false
    }
  }, [auth])

  if (auth === 'checking' || restoring) {
    return <main className="screen-in grid min-h-dvh place-items-center text-sm text-dim">{restoring ? '기록을 확인하고 있어요' : '잠시만 기다려 주세요'}</main>
  }
  if (auth === 'out' || auth === 'offline') return <LoginScreen offline={auth === 'offline'} />

  // 1단계 닉네임 → 2단계 생일. 처음이면 꼭 거치고, 대시보드에서 바꿀 때도 같은 순서. 샘플 모드는 건너뛴다.
  const editing = birthday !== null && nickname !== null
  if (!demo && (nickname === null || profileStep === 'nickname')) {
    return (
      <NicknameStep
        mode={nickname === null ? 'first' : 'edit'}
        initial={nickname ?? ''}
        zodiac={zodiacOfBirthday(birthday)}
        onNext={(n) => {
          setNicknameState(setNickname(n))
          setProfileStep(birthday === null ? null : 'birthday')
        }}
        onCancel={editing ? () => setProfileStep(null) : undefined}
      />
    )
  }
  if (!demo && nickname !== null && (birthday === null || profileStep === 'birthday')) {
    return (
      <BirthdayStep
        nickname={nickname}
        initial={birthday}
        onSave={(b) => {
          setBirthdayState(setBirthday(b))
          setProfileStep(null)
        }}
        onBack={() => setProfileStep('nickname')}
      />
    )
  }

  const name = nickname ?? DEFAULT_NICKNAME
  const zodiac = zodiacOfBirthday(birthday)

  function goDashboard() {
    if (!demo) setData(loadStored()) // 방금 푼 기록을 반영한다
    setScreen('dashboard')
  }

  function attend() {
    const key = toDateKey(today)
    if (!data.attendance.includes(key)) {
      if (demo) setData((d) => ({ ...d, attendance: [...d.attendance, key] }))
      else setData({ ...data, attendance: markAttendance(key) })
    }
    setScreen(level === null ? 'level' : goal === null ? 'goal' : 'menu')
  }

  if (screen === 'level') {
    return (
      <LevelSetup
        mode={level === null ? 'first' : 'edit'}
        initial={level ?? 'easy'}
        onSave={(l) => {
          setLevelState(demo ? l : setLevel(l)) // 샘플 모드는 저장하지 않는다
          setScreen(levelFrom === 'dashboard' ? 'dashboard' : goal === null ? 'goal' : 'menu')
        }}
        onCancel={level === null ? undefined : () => setScreen(levelFrom)}
      />
    )
  }

  if (screen === 'goal') {
    return (
      <GoalSetup
        mode={goal === null ? 'first' : 'edit'}
        initial={goal ?? undefined}
        onSave={(g) => {
          if (!demo) saveGoal(g) // 샘플 모드는 저장하지 않는다
          setGoalState(g)
          setScreen(goal === null ? 'menu' : 'dashboard')
        }}
        onCancel={goal === null ? undefined : goDashboard}
      />
    )
  }

  if (screen === 'characters') return <CharacterSheet onBack={goDashboard} mine={zodiac?.key} />

  if (screen === 'menu' && level !== null) {
    return (
      <StudyMenu
        nickname={name}
        zodiac={zodiac}
        level={level}
        onStartWord={() => setScreen('word')}
        onStartSentence={() => setScreen('sentence')}
        onStartReview={() => setScreen('review')}
        onStartListen={() => setScreen('listen')}
        newWords={unseenWords(level, !demo).length}
        seenCount={seenWords(!demo).length}
        onEditLevel={() => {
          setLevelFrom('menu')
          setScreen('level')
        }}
        onExit={goDashboard}
      />
    )
  }

  if ((screen === 'word' || screen === 'review') && level !== null) {
    return (
      <WordQuiz
        nickname={name}
        mode={screen === 'review' ? 'review' : 'study'}
        level={level}
        saveRecord={!demo}
        onMenu={() => setScreen('menu')}
        onDashboard={goDashboard}
      />
    )
  }

  if (screen === 'listen' && level !== null) {
    return <ListenQuiz nickname={name} level={level} saveRecord={!demo} onMenu={() => setScreen('menu')} onDashboard={goDashboard} />
  }

  if (screen === 'sentence' && level !== null) {
    return (
      <SentenceQuiz
        nickname={name}
        level={level}
        saveRecord={!demo}
        onMenu={() => setScreen('menu')}
        onDashboard={goDashboard}
      />
    )
  }

  return (
    <Dashboard
      nickname={name}
      zodiac={zodiac}
      today={today}
      data={data}
      demo={demo}
      onEditProfile={demo ? undefined : () => setProfileStep('nickname')}
      level={level}
      onEditLevel={() => {
        setLevelFrom('dashboard')
        setScreen('level')
      }}
      goal={goal}
      onEditGoal={() => setScreen('goal')}
      onAttend={attend}
      onViewCharacters={() => setScreen('characters')}
    />
  )
}
