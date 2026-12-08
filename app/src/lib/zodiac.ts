// 12별자리: 생일(월·일)로 정해지는 캐릭터. 캐릭터 그림은 components/ZodiacCharacter.tsx

export type ZodiacKey =
  | 'aries'
  | 'taurus'
  | 'gemini'
  | 'cancer'
  | 'leo'
  | 'virgo'
  | 'libra'
  | 'scorpio'
  | 'sagittarius'
  | 'capricorn'
  | 'aquarius'
  | 'pisces'

export interface Zodiac {
  key: ZodiacKey
  /** 별자리 이름 */
  name: string
  /** 캐릭터 이름 */
  character: string
  /** 성격 한 줄 (-해요 말투) */
  trait: string
  /** 시작일 [월, 일] — 이 날부터 다음 별자리 시작 전날까지 */
  from: [number, number]
  to: [number, number]
  /** 몸 색, 소품 색 */
  body: string
  accent: string
}

export const ZODIACS: Zodiac[] = [
  { key: 'aries', name: '양자리', character: '돌진이', trait: '뭐든 먼저 시작하는 걸 좋아해요', from: [3, 21], to: [4, 19], body: '#ffb4a2', accent: '#fbe7c6' },
  { key: 'taurus', name: '황소자리', character: '느긋이', trait: '천천히, 그래도 꾸준히 해요', from: [4, 20], to: [5, 20], body: '#a8dcb9', accent: '#f7e7c6' },
  { key: 'gemini', name: '쌍둥이자리', character: '재잘이', trait: '둘이서 쉬지 않고 수다를 떨어요', from: [5, 21], to: [6, 21], body: '#ffe08a', accent: '#9ad0ff' },
  { key: 'cancer', name: '게자리', character: '포근이', trait: '아늑한 곳에서 공부하는 걸 좋아해요', from: [6, 22], to: [7, 22], body: '#ff9f9f', accent: '#ef7d86' },
  { key: 'leo', name: '사자자리', character: '반짝이', trait: '칭찬받으면 갈기가 더 빛나요', from: [7, 23], to: [8, 22], body: '#ffd27a', accent: '#f39c4b' },
  { key: 'virgo', name: '처녀자리', character: '꼼꼼이', trait: '틀린 단어는 꼭 다시 챙겨 봐요', from: [8, 23], to: [9, 22], body: '#f3c6e8', accent: '#f2d27a' },
  { key: 'libra', name: '천칭자리', character: '사뿐이', trait: '단어와 문장 사이 균형을 잘 잡아요', from: [9, 23], to: [10, 22], body: '#b8e0f0', accent: '#e9c77b' },
  { key: 'scorpio', name: '전갈자리', character: '집중이', trait: '한번 빠지면 끝까지 파고들어요', from: [10, 23], to: [11, 21], body: '#bca4ff', accent: '#8f6cf0' },
  { key: 'sagittarius', name: '사수자리', character: '여행이', trait: '새로운 나라의 말을 배우는 게 설레요', from: [11, 22], to: [12, 21], body: '#8fd6c8', accent: '#e9c77b' },
  { key: 'capricorn', name: '염소자리', character: '오름이', trait: '한 계단씩 정상까지 올라가요', from: [12, 22], to: [1, 19], body: '#d9ccb4', accent: '#8f7a5a' },
  { key: 'aquarius', name: '물병자리', character: '엉뚱이', trait: '엉뚱한 생각이 물처럼 쏟아져요', from: [1, 20], to: [2, 18], body: '#a7c8ff', accent: '#e9c77b' },
  { key: 'pisces', name: '물고기자리', character: '몽글이', trait: '영어로 꿈꾸는 상상을 자주 해요', from: [2, 19], to: [3, 20], body: '#a3e6e1', accent: '#ff9eb5' },
]

const toNum = ([m, d]: [number, number]) => m * 100 + d

/** 생일(월 1~12, 일 1~31)의 별자리 */
export function zodiacOf(month: number, day: number): Zodiac {
  const n = month * 100 + day
  return (
    ZODIACS.find((z) => {
      const a = toNum(z.from)
      const b = toNum(z.to)
      return a <= b ? n >= a && n <= b : n >= a || n <= b // 염소자리처럼 해를 넘기는 경우
    }) ?? ZODIACS[0]
  )
}

/** "3.21 ~ 4.19" */
export function zodiacRange(z: Zodiac): string {
  return `${z.from[0]}.${z.from[1]} ~ ${z.to[0]}.${z.to[1]}`
}
