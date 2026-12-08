// 개발용: 별자리 캐릭터 12종을 한눈에 보는 시트. http://localhost:5173/?characters=1
import ZodiacCharacter from '../components/ZodiacCharacter'
import { ZODIACS, zodiacRange } from '../lib/zodiac'

export default function CharacterSheet() {
  return (
    <main className="screen-in mx-auto max-w-[900px] px-5 py-8">
      <h1 className="text-2xl">별자리 친구들</h1>
      <p className="mt-1 text-sm text-dim">생일에 맞는 친구가 달 자리에서 함께 공부해요.</p>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {ZODIACS.map((z) => (
          <li key={z.key} className="flex flex-col items-center rounded-3xl border border-white/10 bg-white/[0.03] px-3 pt-4 pb-5 text-center">
            <div className="grid size-[120px] place-items-center rounded-full" style={{ background: 'radial-gradient(circle, rgba(233,199,123,0.18), transparent 70%)' }}>
              <ZodiacCharacter sign={z.key} size={110} />
            </div>
            <p className="mt-2 text-lg text-star">{z.character}</p>
            <p className="mt-0.5 text-xs text-lav">{z.name}</p>
            <p className="text-xs tabular-nums text-dim">{zodiacRange(z)}</p>
            <p className="mt-2 text-xs leading-relaxed text-dim">{z.trait}</p>
          </li>
        ))}
      </ul>
    </main>
  )
}
