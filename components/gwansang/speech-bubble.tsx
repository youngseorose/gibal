import { cn } from '@/lib/utils'
import { MascotFace } from './mascot'

/** 마스코트의 말. 항상 큰따옴표를 붙인다. */
export function MascotSays({ children, className, live = false }: { children: string; className?: string; live?: boolean }) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <MascotFace />
      <p
        aria-live={live ? 'polite' : undefined}
        className="rounded-2xl rounded-bl-md border border-line bg-card px-4 py-3 text-[15px] leading-[22px] font-semibold text-pretty"
      >
        {`“${children}”`}
      </p>
    </div>
  )
}
