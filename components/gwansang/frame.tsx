import { cn } from '@/lib/utils'

export function TopBar({ label }: { label: string }) {
  return (
    <header className="flex h-14 shrink-0 items-center px-5">
      <p className="text-lg font-bold">{label}</p>
    </header>
  )
}

export function ScreenFrame({
  children,
  className,
  topLabel,
  stars = false,
}: {
  children: React.ReactNode
  className?: string
  topLabel?: string
  /** 회색 대신 별무늬 바탕을 깐다 */
  stars?: boolean
}) {
  return (
    <div className={cn('flex min-h-svh flex-col', stars ? 'star-bg' : 'bg-background')}>
      {topLabel && <TopBar label={topLabel} />}
      <main className={cn('flex flex-1 flex-col gap-3 px-4 pb-8', !topLabel && 'pt-4', className)}>{children}</main>
    </div>
  )
}

export function Card({ className, ...props }: React.ComponentProps<'section'>) {
  return <section {...props} className={cn('rounded-2xl border border-line bg-card p-5', className)} />
}
