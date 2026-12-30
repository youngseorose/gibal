'use client'

import { useEffect, useState } from 'react'
import { measuring } from '@/lib/copy'
import { MeasuringFace } from '../art/misc'
import { ScreenFrame } from '../frame'

/** 서버가 답할 때까지 문구를 되풀이한다 */
export function MeasuringScreen() {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const ticker = setInterval(() => setStep((s) => (s + 1) % measuring.steps.length), measuring.stepMs)
    return () => clearInterval(ticker)
  }, [])

  return (
    <ScreenFrame stars className="pb-4">
      <section className="flex flex-1 flex-col items-center justify-center gap-8 p-6 text-center">
        <div className="rounded-full border border-line bg-card p-5">
          <MeasuringFace className="w-56" />
        </div>
        <div className="flex flex-col gap-2">
          <p key={step} aria-live="polite" className="animate-fade-step text-2xl leading-9 font-extrabold text-balance">
            {measuring.steps[step]}
          </p>
        </div>
      </section>
    </ScreenFrame>
  )
}
