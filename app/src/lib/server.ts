// 서버(Supabase)와 이야기하는 곳은 이 파일 하나다: 구글 로그인, 닉네임 중복 확인, 기록 저장.
// 로그인 세션은 supabase-js가 localStorage(sb-* 키)에 저장하고 만료되기 전에 알아서 갱신한다.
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

/** 로그인된 계정의 id. 로그인이 안 되어 있으면 오류 */
async function ensureUser(client: SupabaseClient): Promise<string> {
  const { data } = await client.auth.getSession()
  if (data.session) return data.session.user.id
  throw new Error('로그인이 필요해요')
}

export type SignInState = 'in' | 'out' | 'offline'

/** 로그인 상태. 인터넷이 없어서 확인할 수 없으면 offline(기기에 기록이 있으면 계속 쓸 수 있다) */
export async function getSignInState(): Promise<SignInState> {
  if (!supabase) return 'in'
  try {
    const { data } = await supabase.auth.getSession()
    // 예전 익명 세션은 로그인으로 치지 않는다(구글·카카오로 다시 로그인해야 한다)
    if (data.session && !data.session.user.is_anonymous) return 'in'
  } catch {
    // 아래에서 처리
  }
  return typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'out'
}

export type LoginProvider = 'google' | 'kakao'

/** 구글·카카오 로그인 화면으로 이동한다(돌아오면 세션이 저장된다) */
export async function signInWith(provider: LoginProvider): Promise<boolean> {
  if (!supabase) return false
  // 카카오는 닉네임만 받는다(이메일은 비즈 앱 심사가 필요해서 요청하지 않는다)
  const scopes = provider === 'kakao' ? 'profile_nickname' : undefined
  const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin, scopes } })
  return !error
}

export async function signOut(): Promise<void> {
  await supabase?.auth.signOut()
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

/** 이 기기에 로그인된 계정이 있는지 */
export async function hasSession(): Promise<boolean> {
  if (!supabase) return false
  try {
    const { data } = await supabase.auth.getSession()
    return data.session !== null && !data.session.user.is_anonymous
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
