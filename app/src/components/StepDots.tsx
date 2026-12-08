/** 여러 단계 화면의 진행 표시: ✦ · */
export default function StepDots({ step, total }: { step: number; total: number }) {
  return (
    <p className="flex items-center gap-1.5 text-xs text-dim" aria-label={`${total}단계 중 ${step}단계`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i + 1 === step ? 'text-lav' : 'text-[#4c4670]'}>
          {i + 1 <= step ? '✦' : '·'}
        </span>
      ))}
      <span className="ml-1">
        {step} / {total}
      </span>
    </p>
  )
}
