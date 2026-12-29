'use client'

import { useEffect } from 'react'
import { gathered } from '@/lib/copy'
import { SealedBox } from '../art/misc'
import { ScreenFrame } from '../frame'

export function GatheredScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, gathered.durationMs)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <ScreenFrame className="pb-4">
      <section className="grid-sky flex flex-1 flex-col items-center justify-center gap-8 rounded-2xl p-6 text-center">
        <SealedBox className="animate-rise w-full max-w-52" />
        <div className="flex flex-col gap-2">
          <p className="text-[26px] leading-[36px] font-extrabold text-balance">{`“${gathered.bubble}”`}</p>
          <p aria-live="polite" className="text-[15px] font-medium text-sub">
            {gathered.status}
          </p>
        </div>
        <p className="rounded-full bg-card px-5 py-2.5 text-[15px] font-semibold">{`“${gathered.bubble2}”`}</p>
      </section>
    </ScreenFrame>
  )
}
