import type { Zodiac } from '../lib/zodiac'
import ZodiacCharacter from './ZodiacCharacter'

/**
 * 캐릭터 자리: 점선 동그라미 안에 내 별자리 캐릭터(보름달 없음).
 * 아직 생일을 모르면 점선 동그라미 안에 작은 별만 둔다.
 */
export default function CharacterMoon({ zodiac, size = 72 }: { zodiac: Zodiac | null; size?: number }) {
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <div aria-hidden="true" className="absolute inset-0 rounded-full border-[1.5px] border-dashed border-lav/45" />
      {zodiac ? (
        <ZodiacCharacter sign={zodiac.key} size={Math.round(size * 0.92)} className="relative drop-shadow-[0_4px_10px_rgba(0,0,0,0.35)]" />
      ) : (
        <span aria-label="캐릭터 자리" className="text-lg text-lav/60">
          ✦
        </span>
      )}
    </div>
  )
}
