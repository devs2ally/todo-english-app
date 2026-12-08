// 기기의 기록을 서버(Supabase)에 자동으로 맞춰 두는 곳.
// 기록이 바뀌면 잠시 뒤 통째로 올리고, 앱을 지웠다 다시 깔았을 때는 서버에서 되살린다.
import { hasSession, pullData, pushData, recoverAccount, serverReady } from './server'
import { readAllLocal, readNickname, setWriteListener, writeAllLocal } from './storage'

const DELAY_MS = 1500
let timer: ReturnType<typeof setTimeout> | undefined

async function push(): Promise<void> {
  // 닉네임이 없는 빈 기기는 올리지 않는다(서버의 기록을 빈 것으로 덮어쓰지 않기 위해)
  if (!readNickname()) return
  await pushData(readAllLocal())
}

function schedule(): void {
  clearTimeout(timer)
  timer = setTimeout(push, DELAY_MS)
}

/** 기록이 바뀔 때마다, 앱을 닫거나 다시 인터넷이 연결될 때 서버에 올린다 */
export function startSync(): void {
  if (!serverReady) return
  setWriteListener(schedule)
  window.addEventListener('online', schedule)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      clearTimeout(timer)
      void push()
    }
  })
  schedule() // 열 때 한 번: 서버에 아직 없던 기존 기록도 올라간다
}

/** 이 기기에 기록이 없는데 로그인(세션)은 남아 있으면 서버에서 되살린다. 되살렸으면 true */
export async function restoreFromServer(): Promise<boolean> {
  if (!serverReady || readNickname()) return false
  if (!(await hasSession())) return false
  const data = await pullData()
  if (!data || !data['tea.nickname']) return false
  writeAllLocal(data)
  return true
}

/** 닉네임과 생일로 예전 기록을 이어받는다 */
export async function recoverWithBirthday(name: string, month: number, day: number): Promise<'ok' | 'nomatch' | 'offline'> {
  const r = await recoverAccount(name, month, day)
  if (r === 'nomatch' || r === 'offline') return r
  writeAllLocal(r)
  return 'ok'
}
