'use client'

import { useEffect, useState } from 'react'
import { measuring, type Look } from '@/lib/copy'
import { MeasuringFace } from '../art/misc'
import { ScreenFrame } from '../frame'

export function MeasuringScreen({ look, onDone }: { look: Look; onDone: () => void }) {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const interval = measuring.durationMs / measuring.steps.length
    const ticker = setInterval(() => setStep((s) => Math.min(s + 1, measuring.steps.length - 1)), interval)
    const done = setTimeout(onDone, measuring.durationMs)
    return () => {
      clearInterval(ticker)
      clearTimeout(done)
    }
  }, [onDone])

  return (
    <ScreenFrame className="pb-4">
      <section className="grid-sky flex flex-1 flex-col items-center justify-center gap-8 rounded-2xl p-6 text-center">
        <div className="rounded-full bg-card p-5">
          <MeasuringFace look={look} className="w-56" />
        </div>
        <div className="flex flex-col gap-2">
          <p key={step} aria-live="polite" className="animate-fade-step text-2xl leading-9 font-extrabold text-balance">
            {measuring.steps[step]}
          </p>
          <p className="text-[15px] font-medium text-sub">{measuring.notice}</p>
        </div>
      </section>
    </ScreenFrame>
  )
}
