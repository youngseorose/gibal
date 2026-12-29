'use client'

import { useEffect, useRef } from 'react'
import { revealConfirm } from '@/lib/copy'
import { Mascot } from '../mascot'
import { ActionButton } from '../ink-button'

export function RevealConfirmDialog({
  count,
  onConfirm,
  onCancel,
}: {
  count: number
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
          <span className="grid-sky relative mb-4 block size-28 overflow-hidden rounded-full">
            <Mascot className="absolute top-2 left-0 w-28" />
          </span>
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
