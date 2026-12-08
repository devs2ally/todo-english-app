// 12별자리 캐릭터 (SVG). 모두 같은 몸(둥근 별 요정)에 별자리 소품을 더한 한 가족이다.
// viewBox 100×100, 몸 중심 (50,62).
import { useId, type ReactNode } from 'react'
import type { ZodiacKey } from '../lib/zodiac'
import { ZODIACS } from '../lib/zodiac'

const INK = '#2a2340'
const STAR = '#f4efe1'
const MIRROR = 'translate(100 0) scale(-1 1)'

/** 오목한 네 갈래 별 */
function sparkle(x: number, y: number, s: number) {
  return `M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z`
}

// ── 표정 부품: 캐릭터마다 눈·입·눈썹을 다르게 조합한다 ──
type Eyes = 'dot' | 'happy' | 'sleepy' | 'squint' | 'star' | 'wink' | 'spiral' | 'odd' | 'glasses'
type Mouth = 'smile' | 'grin' | 'open' | 'pout' | 'tongue' | 'uwu' | 'wavy' | 'crooked' | 'mustache'
type Brows = 'none' | 'fierce' | 'grumpy' | 'worried' | 'raised'

const MOUTH_IN = '#7a2e3b'
const line = { fill: 'none', stroke: INK, strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

function Eye({ type, x, side }: { type: Eyes; x: number; side: -1 | 1 }) {
  const dot = (rx = 2.8, ry = 3.4) => (
    <>
      <ellipse cx={x} cy={-3} rx={rx} ry={ry} fill={INK} />
      <circle cx={x + 1} cy={-4.5} r={rx * 0.36} fill="#fff" />
    </>
  )
  switch (type) {
    case 'happy': // ^ ^ 웃는 눈
      return <path d={`M${x - 3.5} -2 Q${x} -7 ${x + 3.5} -2`} {...line} />
    case 'sleepy': // 반쯤 감긴 눈
      return (
        <>
          <path d={`M${x - 3.6} -3.5 Q${x} -0.5 ${x + 3.6} -3.5`} {...line} />
          <path d={`M${x - 3.2} -3.5 L${x + 3.2} -3.5`} {...line} strokeWidth={1.2} opacity={0.6} />
        </>
      )
    case 'squint': // > <
      return side < 0 ? (
        <path d={`M${x - 3} -6.5 L${x + 2.5} -3 L${x - 3} 0.5`} {...line} />
      ) : (
        <path d={`M${x + 3} -6.5 L${x - 2.5} -3 L${x + 3} 0.5`} {...line} />
      )
    case 'star': // 반짝반짝 별 눈
      return <path d={sparkle(x, -3, 4.6)} fill="#ffe08a" stroke={INK} strokeWidth={1} strokeLinejoin="round" />
    case 'wink': // 오른쪽 눈 찡긋
      return side < 0 ? dot() : <path d={`M${x - 3.5} -3 Q${x} -6 ${x + 3.5} -3`} {...line} />
    case 'spiral': // 빙글빙글 어지러운 눈
      return (
        <path
          d={`M${x} -3 m0.6 0 a0.6 0.6 0 1 1 -1.2 0 a1.6 1.6 0 1 1 2.8 0.4 a2.6 2.6 0 1 1 -4.6 -1.2 a3.4 3.4 0 1 1 6.3 1.6`}
          {...line}
          strokeWidth={1.3}
        />
      )
    case 'odd': // 짝짝이 눈
      return side < 0 ? dot(3.6, 4.3) : dot(1.9, 2.3)
    case 'glasses': // 동그란 안경
      return (
        <>
          {dot(2.2, 2.7)}
          <circle cx={x} cy={-3} r={5.4} fill="#fff" fillOpacity={0.18} stroke={INK} strokeWidth={1.4} />
        </>
      )
    default:
      return dot()
  }
}

function MouthShape({ type }: { type: Mouth }) {
  switch (type) {
    case 'grin': // 활짝 벌린 입
      return (
        <>
          <path d="M-5.5 2 Q0 11 5.5 2 Z" fill={MOUTH_IN} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
          <path d="M-2.6 6.2 Q0 4.8 2.6 6.2 Q0 8.4 -2.6 6.2Z" fill="#ff8fa3" />
        </>
      )
    case 'open': // 동그랗게 벌린 입 (말하는 중)
      return <ellipse cx={0} cy={5} rx={2.4} ry={3} fill={MOUTH_IN} stroke={INK} strokeWidth={1.2} />
    case 'pout': // 삐죽 내민 심술 입
      return <path d="M-4.5 6.5 Q0 2 4.5 6.5" {...line} />
    case 'tongue': // 메롱
      return (
        <>
          <path d="M-4.5 3 Q0 7.5 4.5 3" {...line} />
          <path d="M0.5 5.2 Q2.5 10.5 5 6.5 Q4.6 4.8 3.8 4.6Z" fill="#ff8fa3" stroke={INK} strokeWidth={1} />
        </>
      )
    case 'uwu': // uwu 입 (w 모양)
      return <path d="M-5.5 3 Q-2.75 7.5 0 3.6 Q2.75 7.5 5.5 3" {...line} />
    case 'wavy': // 물결 입 (울렁울렁)
      return <path d="M-5.5 5 Q-2.8 2.6 0 5 Q2.8 7.4 5.5 5" {...line} />
    case 'crooked': // 한쪽만 올라간 엉뚱한 웃음
      return <path d="M-5 5 Q0 7 5.5 1.5" {...line} />
    case 'mustache': // 콧수염 + 미소
      return (
        <>
          <path d="M-3.5 4.5 Q0 7.5 3.5 4.5" {...line} />
          <path d="M0 1.6 Q-3 -0.6 -7.5 2.6 Q-4 3.4 0 2.6 Q4 3.4 7.5 2.6 Q3 -0.6 0 1.6Z" fill="#8f7a5a" />
        </>
      )
    default:
      return <path d="M-4 3 Q0 7 4 3" {...line} />
  }
}

function BrowLines({ type }: { type: Brows }) {
  const p = { stroke: INK, strokeWidth: 1.7, strokeLinecap: 'round' as const, fill: 'none' }
  switch (type) {
    case 'fierce': // 의욕 넘치는 눈썹
      return (
        <>
          <path d="M-13 -11 L-6 -8.5" {...p} />
          <path d="M13 -11 L6 -8.5" {...p} />
        </>
      )
    case 'grumpy': // 잔뜩 찌푸린 눈썹
      return (
        <>
          <path d="M-13.5 -12.5 L-5 -8" {...p} strokeWidth={2.2} />
          <path d="M13.5 -12.5 L5 -8" {...p} strokeWidth={2.2} />
        </>
      )
    case 'worried': // 처진 눈썹
      return (
        <>
          <path d="M-13 -8 L-6 -11" {...p} />
          <path d="M13 -8 L6 -11" {...p} />
        </>
      )
    case 'raised': // 한쪽만 치켜올린 눈썹
      return (
        <>
          <path d="M-13.5 -10 Q-9 -14.5 -4.5 -11" {...p} />
          <path d="M5 -9 L13 -9" {...p} />
        </>
      )
    default:
      return null
  }
}

interface FaceProps {
  cx?: number
  cy?: number
  s?: number
  eyes?: Eyes
  mouth?: Mouth
  brows?: Brows
  /** 심술 난 볼처럼 볼터치를 진하게 */
  blush?: number
}

function Face({ cx = 50, cy = 64, s = 1, eyes = 'dot', mouth = 'smile', brows = 'none', blush = 0.45 }: FaceProps) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <BrowLines type={brows} />
      {eyes === 'glasses' && <path d="M-3.6 -3.5 Q0 -5.5 3.6 -3.5" fill="none" stroke={INK} strokeWidth={1.4} />}
      <Eye type={eyes} x={-9} side={-1} />
      <Eye type={eyes} x={9} side={1} />
      <ellipse cx={-15} cy={3} rx={4.2} ry={2.6} fill="#ff7f9a" opacity={blush} />
      <ellipse cx={15} cy={3} rx={4.2} ry={2.6} fill="#ff7f9a" opacity={blush} />
      <MouthShape type={mouth} />
    </g>
  )
}

/** 둥근 몸 + 발 + 윤기 + 몸의 작은 별 */
function Body({ fill, shine, cx = 50, cy = 62, rx = 30, ry = 27 }: { fill: string; shine: string; cx?: number; cy?: number; rx?: number; ry?: number }) {
  return (
    <g>
      <ellipse cx={cx - rx * 0.33} cy={cy + ry - 1} rx={rx * 0.2} ry={3.5} fill={fill} />
      <ellipse cx={cx + rx * 0.33} cy={cy + ry - 1} rx={rx * 0.2} ry={3.5} fill={fill} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${shine})`} />
      <path d={sparkle(cx + rx * 0.5, cy - ry * 0.45, 3.2)} fill="#fff" opacity={0.85} />
    </g>
  )
}

function Shadow({ w = 24 }: { w?: number }) {
  return <ellipse cx={50} cy={93} rx={w} ry={3} fill="#000" opacity={0.28} />
}

type Parts = { body: string; accent: string; shine: string }

/** 별자리마다 다른 부분: [몸 뒤에 그릴 것, 몸 앞에 그릴 것, 얼굴 옵션] */
const ART: Record<ZodiacKey, (p: Parts) => ReactNode> = {
  // 양자리 돌진이: 말린 뿔과 복슬복슬한 앞머리
  aries: ({ body, accent, shine }) => (
    <>
      <Shadow />
      <Body fill={body} shine={shine} />
      {[0, 1].map((m) => (
        <path
          key={m}
          transform={m ? MIRROR : undefined}
          d="M33 41 C25 30 13 33 15 44 C17 53 28 51 27 45 C26 40 21 41 22 45"
          fill="none"
          stroke={accent}
          strokeWidth={5}
          strokeLinecap="round"
        />
      ))}
      {[
        [42, 37],
        [50, 34],
        [58, 37],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={6.5} fill={accent} />
      ))}
      <Face eyes="dot" mouth="grin" brows="fierce" />
    </>
  ),

  // 황소자리 느긋이: 짧은 뿔, 동그란 코, 머리 위 꽃
  taurus: ({ body, accent, shine }) => (
    <>
      <Shadow />
      {[0, 1].map((m) => (
        <path key={m} transform={m ? MIRROR : undefined} d="M31 44 Q19 38 22 25" fill="none" stroke={accent} strokeWidth={5.5} strokeLinecap="round" />
      ))}
      <Body fill={body} shine={shine} />
      <text x={70} y={40} fill={STAR} fontSize={9} opacity={0.75} fontFamily="sans-serif">z</text>
      <text x={76} y={32} fill={STAR} fontSize={7} opacity={0.55} fontFamily="sans-serif">z</text>

      <g transform="translate(60 35)">
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx={4 * Math.cos((a * Math.PI) / 180)} cy={4 * Math.sin((a * Math.PI) / 180)} r={3} fill="#ff9eb5" />
        ))}
        <circle r={2.2} fill="#ffe08a" />
      </g>
      <Face cy={63} eyes="sleepy" mouth="uwu" />
    </>
  ),

  // 쌍둥이자리 재잘이: 노랑·파랑 둘이 꼭 붙어 다닌다
  gemini: ({ body, accent, shine }) => (
    <>
      <Shadow w={30} />
      {[
        { x: 34, y: 64, c: body, tip: [31, 34] },
        { x: 66, y: 66, c: accent, tip: [70, 37] },
      ].map((t) => (
        <g key={t.x}>
          <path d={`M${t.x} ${t.y - 20} Q${t.x - 1} ${t.y - 26} ${t.tip[0]} ${t.tip[1]}`} fill="none" stroke={STAR} strokeWidth={1.6} />
          <path d={sparkle(t.tip[0], t.tip[1], 4)} fill="#ffe08a" />
          <Body fill={t.c} shine={shine} cx={t.x} cy={t.y} rx={19} ry={21} />
          <Face cx={t.x} cy={t.y + 2} s={0.68} eyes={t.x < 50 ? "dot" : "happy"} mouth={t.x < 50 ? "open" : "grin"} />
        </g>
      ))}
    </>
  ),

  // 게자리 포근이: 번쩍 든 집게발, 옆으로 난 다리
  cancer: ({ body, accent, shine }) => (
    <>
      <Shadow />
      {[0, 1].map((m) => (
        <g key={m} transform={m ? MIRROR : undefined} stroke={accent} strokeWidth={3} strokeLinecap="round">
          <path d="M22 70 L12 74" />
          <path d="M22 76 L13 82" />
          <path d="M25 58 Q15 52 17 44" fill="none" strokeWidth={5} />
          <path d="M16 29 A9.5 9.5 0 1 0 26 40 L17 38 Z" fill={accent} stroke="none" />
        </g>
      ))}
      <Body fill={body} shine={shine} />
      <Face eyes="happy" mouth="smile" blush={0.65} />
    </>
  ),

  // 사자자리 반짝이: 동글동글 갈기
  leo: ({ body, accent, shine }) => (
    <>
      <Shadow />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2
        return <circle key={i} cx={50 + 31 * Math.cos(a)} cy={60 + 29 * Math.sin(a)} r={11} fill={accent} />
      })}
      {[34, 66].map((x) => (
        <g key={x}>
          <circle cx={x} cy={38} r={6.5} fill={body} />
          <circle cx={x} cy={38} r={3} fill={accent} />
        </g>
      ))}
      <Body fill={body} shine={shine} />

      <Face cy={62} eyes="star" mouth="grin" />
    </>
  ),

  // 처녀자리 꼼꼼이: 밀 이삭과 꽃 한 송이
  virgo: ({ body, accent, shine }) => (
    <>
      <Shadow />
      <Body fill={body} shine={shine} />
      <path d="M63 39 Q70 27 71 11" fill="none" stroke={accent} strokeWidth={2.2} strokeLinecap="round" />
      {[
        [68, 30, -30],
        [70, 23, -25],
        [71, 16, -15],
      ].flatMap(([x, y, r]) => [
        <ellipse key={`l${y}`} cx={x - 3} cy={y} rx={2.2} ry={4} fill={accent} transform={`rotate(${r} ${x - 3} ${y})`} />,
        <ellipse key={`r${y}`} cx={x + 3} cy={y + 1} rx={2.2} ry={4} fill={accent} transform={`rotate(${-r} ${x + 3} ${y + 1})`} />,
      ])}
      <g transform="translate(37 37)">
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx={4 * Math.cos((a * Math.PI) / 180)} cy={4 * Math.sin((a * Math.PI) / 180)} r={3} fill="#fff" />
        ))}
        <circle r={2.3} fill={accent} />
      </g>
      <Face eyes="glasses" mouth="smile" />
    </>
  ),

  // 천칭자리 사뿐이: 머리 위에서 균형을 잡는 저울
  libra: ({ body, accent, shine }) => (
    <>
      <Shadow />
      <Body fill={body} shine={shine} />
      <line x1={50} y1={36} x2={50} y2={15} stroke={accent} strokeWidth={2.5} strokeLinecap="round" />
      <circle cx={50} cy={13} r={2.8} fill={accent} />
      <g transform="rotate(-7 50 18)" stroke={accent} strokeWidth={1.5} strokeLinecap="round">
        <line x1={31} y1={18} x2={69} y2={18} strokeWidth={2.5} />
        {[31, 69].map((x) => (
          <g key={x}>
            <line x1={x} y1={18} x2={x - 5} y2={28} />
            <line x1={x} y1={18} x2={x + 5} y2={28} />
            <path d={`M${x - 7} 28 Q${x} 35 ${x + 7} 28 Z`} fill={accent} stroke="none" />
          </g>
        ))}
      </g>
      <Face eyes="squint" mouth="open" />
    </>
  ),

  // 전갈자리 집중이: 뒤로 말아 올린 꼬리, 진지한 눈썹
  scorpio: ({ body, accent, shine }) => (
    <>
      <Shadow />
      {/* 마디마디 이어진 꼬리 + 끝의 독침 */}
      {[
        [73, 80, 5.5],
        [83, 77, 5.2],
        [90, 69, 4.9],
        [93, 59, 4.6],
        [91, 49, 4.3],
        [85, 41, 4],
      ].map(([x, y, r]) => (
        <circle key={y} cx={x} cy={y} r={r} fill={accent} />
      ))}
      <path d="M82 37 Q72 30 74 42 Q77 38 82 37 Z" fill={accent} stroke={accent} strokeWidth={2} strokeLinejoin="round" />
      <Body fill={body} shine={shine} />
      <Face eyes="dot" mouth="pout" brows="grumpy" blush={0.7} />
    </>
  ),

  // 사수자리 여행이: 활과 화살, 모자에 꽂은 깃털
  sagittarius: ({ body, accent, shine }) => (
    <>
      <Shadow />
      <Body fill={body} shine={shine} />
      <path d="M38 37 Q30 24 36 14 Q40 26 42 36 Z" fill={accent} />
      <path d="M79 33 Q99 58 79 83" fill="none" stroke={accent} strokeWidth={3.5} strokeLinecap="round" />
      <line x1={79} y1={33} x2={79} y2={83} stroke={STAR} strokeWidth={1} />
      <line x1={64} y1={58} x2={95} y2={58} stroke={STAR} strokeWidth={2} strokeLinecap="round" />
      <path d="M99 58 L92 54.5 L92 61.5 Z" fill={STAR} />
      <path d="M64 58 L60 54 M64 58 L60 62" stroke={accent} strokeWidth={2} strokeLinecap="round" />
      <Face cx={47} eyes="wink" mouth="tongue" />
    </>
  ),

  // 염소자리 오름이: 뒤로 휜 긴 뿔, 옆으로 난 귀, 작은 수염
  capricorn: ({ body, accent, shine }) => (
    <>
      <Shadow />
      {[0, 1].map((m) => (
        <g key={m} transform={m ? MIRROR : undefined}>
          <path d="M41 38 C35 22 23 15 13 21" fill="none" stroke={accent} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={21} cy={52} rx={8} ry={3.8} fill={body} transform="rotate(-25 21 52)" />
        </g>
      ))}
      <Body fill={body} shine={shine} />
      <path d="M45 73 Q50 86 55 73 Z" fill={STAR} />
      <Face cy={62} eyes="dot" mouth="mustache" />
    </>
  ),

  // 물병자리 엉뚱이: 머리에 얹은 물병에서 물이 쏟아진다
  aquarius: ({ body, accent, shine }) => (
    <>
      <Shadow />
      <path d="M44 24 C34 26 26 32 22 42 C19 50 21 56 16 64" fill="none" stroke="#7fd3ff" strokeWidth={3} strokeLinecap="round" />
      <circle cx={14} cy={70} r={2} fill="#7fd3ff" />
      <circle cx={19} cy={74} r={1.4} fill="#7fd3ff" />
      <Body fill={body} shine={shine} />
      <g transform="rotate(-28 60 26)">
        <path d="M52 16 H68 Q72 16 71 22 L69 33 Q68 37 64 37 H56 Q52 37 51 33 L49 22 Q48 16 52 16 Z" fill={accent} />
        <rect x={50} y={13} width={20} height={4} rx={2} fill={accent} />
        <path d={sparkle(60, 27, 3)} fill="#fff" opacity={0.8} />
      </g>
      <Face eyes="odd" mouth="crooked" brows="raised" />
    </>
  ),

  // 물고기자리 몽글이: 꼬리지느러미와 같이 헤엄치는 작은 물고기
  pisces: ({ body, accent, shine }) => (
    <>
      <Shadow />
      <path d="M75 62 L94 49 Q89 62 94 75 Z" fill={accent} />
      <Body fill={body} shine={shine} />
      <path d="M43 37 Q51 23 59 37 Z" fill={accent} />
      <ellipse cx={29} cy={72} rx={6} ry={3.2} fill={accent} transform="rotate(30 29 72)" />
      <g transform="translate(20 25)">
        <ellipse rx={6.5} ry={4} fill={accent} />
        <path d="M5 0 L11 -4 L11 4 Z" fill={accent} />
        <circle cx={-3} cy={-0.8} r={1} fill={INK} />
      </g>
      <circle cx={12} cy={40} r={2.6} fill="none" stroke={STAR} strokeWidth={1} opacity={0.7} />
      <circle cx={8} cy={33} r={1.6} fill="none" stroke={STAR} strokeWidth={1} opacity={0.7} />
      <Face eyes="spiral" mouth="wavy" brows="worried" />
    </>
  ),
}

interface Props {
  sign: ZodiacKey
  size?: number
  className?: string
}

export default function ZodiacCharacter({ sign, size = 72, className }: Props) {
  const z = ZODIACS.find((x) => x.key === sign) ?? ZODIACS[0]
  const shine = `shine-${useId().replace(/:/g, '')}`
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label={`${z.name} ${z.character}`}>
      <defs>
        <radialGradient id={shine} cx="35%" cy="28%" r="70%">
          <stop offset="0" stopColor="#fff" stopOpacity={0.55} />
          <stop offset="0.5" stopColor="#fff" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.12} />
        </radialGradient>
      </defs>
      {ART[z.key]({ body: z.body, accent: z.accent, shine })}
    </svg>
  )
}
