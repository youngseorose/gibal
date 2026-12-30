import Link from 'next/link'
import { cn } from '@/lib/utils'

export function TopBar({ label, action }: { label: string; action?: React.ReactNode }) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between px-5">
      <p className="text-lg font-bold">{label}</p>
      {action}
    </header>
  )
}

/** 맨 위 오른쪽에 두는 이동 링크 */
export function TopLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="-mr-2 flex h-11 items-center rounded-full px-2 text-[15px] font-semibold text-sub hover:text-foreground">
      {children}
    </Link>
  )
}

export function ScreenFrame({
  children,
  className,
  topLabel,
  topAction,
  stars = false,
}: {
  children: React.ReactNode
  className?: string
  topLabel?: string
  topAction?: React.ReactNode
  /** 회색 대신 별무늬 바탕을 깐다 */
  stars?: boolean
}) {
  return (
    <div className={cn('flex min-h-svh flex-col', stars ? 'star-bg' : 'bg-background')}>
      {topLabel && <TopBar label={topLabel} action={topAction} />}
      <main className={cn('flex flex-1 flex-col gap-3 px-4 pb-8', !topLabel && 'pt-4', className)}>{children}</main>
    </div>
  )
}

export function Card({ className, ...props }: React.ComponentProps<'section'>) {
  return <section {...props} className={cn('rounded-2xl border border-line bg-card p-5', className)} />
}
