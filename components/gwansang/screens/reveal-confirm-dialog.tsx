'use client'

import { useEffect, useRef } from 'react'
import { revealConfirm } from '@/lib/copy'
import { cn } from '@/lib/utils'
import { SeatFace } from '../art/misc'
import { ActionButton } from '../ink-button'

export function RevealConfirmDialog({
  count,
  headcount,
  onConfirm,
  onCancel,
}: {
  /** 사진을 넣은 사람 수 */
  count: number
  headcount: number
  onConfirm: () => void
  onCancel: () => void
}) {
  const cancelRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    cancelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-foreground/50">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="reveal-title"
        aria-describedby="reveal-body"
        className="animate-rise flex w-full max-w-[430px] flex-col gap-6 rounded-t-[28px] bg-card px-5 pt-8 pb-8"
      >
        <div className="flex flex-col items-center gap-1 text-center">
          <div aria-hidden="true" className="mb-4 flex justify-center">
            {Array.from({ length: headcount }, (_, i) => (
              <SeatFace
                key={i}
                status={i < count ? 'ready' : 'empty'}
                className={cn('shrink-0 ring-3 ring-card', headcount > 5 ? 'size-10 not-first:-ml-2.5' : 'size-16 not-first:-ml-2')}
              />
            ))}
          </div>
          <h2 id="reveal-title" className="text-[22px] leading-8 font-extrabold text-balance">
            {revealConfirm.title(count)}
          </h2>
          <p id="reveal-body" className="text-[15px] text-sub">
            {revealConfirm.body}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <ActionButton onClick={onConfirm}>{revealConfirm.confirm(count)}</ActionButton>
          <ActionButton ref={cancelRef} variant="secondary" onClick={onCancel}>
            {revealConfirm.cancel}
          </ActionButton>
        </div>
      </div>
    </div>
  )
}
