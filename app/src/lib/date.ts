// 날짜 표시는 이 파일의 함수만 쓴다. 화면 약속: 2026.11.11 형식.

const pad = (n: number) => String(n).padStart(2, '0')

/** 저장용 키: YYYY-MM-DD (로컬 시간 기준) */
export function toDateKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** 화면 표시용: 2026.11.11 */
export function formatDate(d: Date | string): string {
  const x = typeof d === 'string' ? fromDateKey(d) : d
  return `${x.getFullYear()}.${pad(x.getMonth() + 1)}.${pad(x.getDate())}`
}

/** 화면 표시용: 2026.11 */
export function formatMonth(year: number, monthIndex: number): string {
  return `${year}.${pad(monthIndex + 1)}`
}

/** 차트 축처럼 짧게 쓸 때: 11.11 */
export function formatShortDate(d: Date | string): string {
  const x = typeof d === 'string' ? fromDateKey(d) : d
  return `${pad(x.getMonth() + 1)}.${pad(x.getDate())}`
}

export function addDays(d: Date, days: number): Date {
  const x = new Date(d)
  x.setDate(x.getDate() + days)
  return x
}
