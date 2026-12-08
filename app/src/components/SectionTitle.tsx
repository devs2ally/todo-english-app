import type { ReactNode } from 'react'

export default function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mt-9 mb-3.5 flex items-center justify-between gap-2">
      <h2 className="text-base">{children}</h2>
      {aside}
    </div>
  )
}
