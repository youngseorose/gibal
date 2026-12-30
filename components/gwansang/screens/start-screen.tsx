'use client'

import { useRef, useState } from 'react'
import { Minus, Play, Plus } from 'lucide-react'
import { guestbook, headcountLine, start } from '@/lib/copy'
import { MAX_PEOPLE, MIN_PEOPLE } from '@/lib/room-types'
import { ActionButton } from '../ink-button'
import { Card, ScreenFrame, TopLink } from '../frame'
import { Mascot } from '../mascot'

export function StartScreen({
  busy = false,
  headcount,
  onHeadcountChange,
  onCreate,
  onJoin,
  children,
}: {
  /** 서버의 답을 기다리는 동안 두 번 눌리지 않게 한다 */
  busy?: boolean
  headcount: number
  onHeadcountChange: (n: number) => void
  onCreate: () => void
  onJoin: (code: string) => void
  /** 아래로 내리면 이어지는 방명록 */
  children?: React.ReactNode
}) {
  return (
    <ScreenFrame stars topLabel={start.title} topAction={children && <TopLink href="#guestbook">{guestbook.title}</TopLink>} className="short:gap-2 short:pb-3">
      <section className="grid-sky relative h-56 short:h-[164px] shrink-0 overflow-hidden rounded-2xl">
        <div className="relative z-10 flex h-full w-[52%] flex-col gap-2 py-6 pl-5 short:py-5">
          <h1 className="text-2xl leading-8 font-extrabold">{`“${start.bubble}”`}</h1>
          <p className="text-sm leading-5 font-medium text-sub">{start.description}</p>
        </div>
        <Mascot className="animate-rise absolute top-6 -right-2 w-[166px] short:top-4 short:right-1 short:w-[150px]" />
      </section>

      <Card aria-labelledby="headcount-label" className="flex flex-col gap-4 short:gap-2.5 short:p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="headcount-label" className="text-[17px] font-bold">
            {start.headcountLabel}
          </h2>
          <div className="flex items-center gap-1">
            <StepButton label={start.decrease} disabled={headcount <= MIN_PEOPLE} onClick={() => onHeadcountChange(Math.max(MIN_PEOPLE, headcount - 1))}>
              <Minus className="size-5" strokeWidth={2.5} aria-hidden="true" />
            </StepButton>
            <output aria-live="polite" className="w-14 text-center text-xl font-bold tabular-nums">
              {headcount}명
            </output>
            <StepButton label={start.increase} disabled={headcount >= MAX_PEOPLE} onClick={() => onHeadcountChange(Math.min(MAX_PEOPLE, headcount + 1))}>
              <Plus className="size-5" strokeWidth={2.5} aria-hidden="true" />
            </StepButton>
          </div>
        </div>
        <p aria-live="polite" className="rounded-xl bg-soft px-4 py-3 text-[15px] font-semibold short:py-2">
          {`“${headcountLine(headcount)}”`}
        </p>
        <ActionButton onClick={onCreate} disabled={busy}>
          {start.create}
          <Play className="size-4 fill-current" aria-hidden="true" />
        </ActionButton>
      </Card>

      <JoinBox busy={busy} onJoin={onJoin} />

      {children}
    </ScreenFrame>
  )
}

function StepButton({
  label,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      {...props}
      className="flex size-11 items-center justify-center rounded-full bg-soft text-foreground transition-colors enabled:hover:bg-line disabled:cursor-not-allowed disabled:text-faint/50"
    >
      {children}
    </button>
  )
}

function JoinBox({ busy, onJoin }: { busy: boolean; onJoin: (code: string) => void }) {
  const [digits, setDigits] = useState(['', '', '', ''])
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const code = digits.join('')

  function setDigit(i: number, raw: string) {
    const value = raw.replace(/\D/g, '')
    if (value.length > 1) {
      const next = value.slice(0, 4).split('')
      setDigits([0, 1, 2, 3].map((k) => next[k] ?? ''))
      refs.current[Math.min(next.length, 3)]?.focus()
      return
    }
    setDigits((prev) => prev.map((d, k) => (k === i ? value : d)))
    if (value && i < 3) refs.current[i + 1]?.focus()
  }

  return (
    <Card aria-labelledby="join-title" className="flex flex-col gap-4 short:gap-2.5 short:p-4">
      <h2 id="join-title" className="text-[17px] font-bold">
        {start.joinTitle}
      </h2>
      <form
        className="flex flex-col gap-3 short:gap-2.5"
        onSubmit={(e) => {
          e.preventDefault()
          if (code.length === 4 && !busy) onJoin(code)
        }}
      >
        <div className="flex justify-between gap-2">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el
              }}
              value={d}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={4}
              aria-label={start.joinDigitLabel(i + 1)}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !d && i > 0) refs.current[i - 1]?.focus()
              }}
              className="h-14 short:h-12 w-full min-w-0 rounded-xl border border-transparent bg-soft text-center text-2xl font-bold tabular-nums focus:border-foreground focus:bg-card"
            />
          ))}
        </div>
        <ActionButton type="submit" variant="secondary" disabled={busy || code.length !== 4}>
          {start.join}
        </ActionButton>
      </form>
    </Card>
  )
}
