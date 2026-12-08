// 서버(Supabase)와 이야기하는 곳은 이 파일 하나다. 지금은 닉네임 중복 확인에만 쓴다.
// 기기마다 익명 계정을 하나 만들어 "이 닉네임의 주인"을 구분한다(앱에 로그인 화면은 없다).
// 세션은 supabase-js가 직접 localStorage(sb-* 키)에 저장한다.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null

/** .env.local 에 연결 정보가 있는지. 없으면 중복 확인을 건너뛴다(개발 중). */
export const serverReady = supabase !== null

export type NicknameCheck =
  | { status: 'available' }
  | { status: 'taken' }
  | { status: 'offline' } // 인터넷이 없거나 서버에 닿지 못함
  | { status: 'skipped' } // 서버 연결 정보가 없음

async function ensureUser(client: SupabaseClient): Promise<string> {
  const { data } = await client.auth.getSession()
  if (data.session) return data.session.user.id
  const { data: signed, error } = await client.auth.signInAnonymously()
  if (error || !signed.user) throw error ?? new Error('익명 로그인 실패')
  return signed.user.id
}

/** 다른 사람이 이미 쓰는 닉네임인지 확인한다 */
export async function checkNickname(name: string): Promise<NicknameCheck> {
  if (!supabase) return { status: 'skipped' }
  try {
    await ensureUser(supabase)
    const { data, error } = await supabase.rpc('nickname_available', { name: name.trim() })
    if (error) throw error
    return data ? { status: 'available' } : { status: 'taken' }
  } catch {
    return { status: 'offline' }
  }
}

/** 닉네임을 내 것으로 등록한다(바꿀 때는 예전 닉네임이 풀린다). 그 사이 누가 먼저 가져갔으면 taken. */
export async function claimNickname(name: string): Promise<NicknameCheck> {
  if (!supabase) return { status: 'skipped' }
  try {
    const owner = await ensureUser(supabase)
    const { error } = await supabase
      .from('nicknames')
      .upsert({ owner, nickname: name.trim(), updated_at: new Date().toISOString() }, { onConflict: 'owner' })
    if (error) {
      if (error.code === '23505') return { status: 'taken' } // 같은 닉네임이 이미 있음
      throw error
    }
    return { status: 'available' }
  } catch {
    return { status: 'offline' }
  }
}

export type UserData = Record<string, unknown>

/** 이 기기에 로그인된 익명 계정이 있는지(새로 만들지는 않는다) */
export async function hasSession(): Promise<boolean> {
  if (!supabase) return false
  try {
    const { data } = await supabase.auth.getSession()
    return data.session !== null
  } catch {
    return false
  }
}

/** 기기의 기록 전체를 서버에 올린다(덮어쓴다) */
export async function pushData(data: UserData): Promise<boolean> {
  if (!supabase) return false
  try {
    const owner = await ensureUser(supabase)
    const { error } = await supabase.from('user_data').upsert({ owner, data, updated_at: new Date().toISOString() }, { onConflict: 'owner' })
    return !error
  } catch {
    return false
  }
}

/** 내 계정에 저장된 기록. 없거나 가져오지 못하면 null */
export async function pullData(): Promise<UserData | null> {
  if (!supabase) return null
  try {
    const owner = await ensureUser(supabase)
    const { data, error } = await supabase.from('user_data').select('data').eq('owner', owner).maybeSingle()
    if (error || !data) return null
    return data.data as UserData
  } catch {
    return null
  }
}

/** 닉네임과 생일이 맞으면 예전 계정의 닉네임·기록을 이 기기 계정으로 옮기고 기록을 돌려준다 */
export async function recoverAccount(name: string, month: number, day: number): Promise<UserData | 'nomatch' | 'offline'> {
  if (!supabase) return 'offline'
  try {
    await ensureUser(supabase)
    const { data, error } = await supabase.rpc('recover_account', { p_name: name.trim(), p_month: month, p_day: day })
    if (error) throw error
    return data ? (data as UserData) : 'nomatch'
  } catch {
    return 'offline'
  }
}
