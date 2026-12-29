'use client'

import { Check, Clock, Pencil } from 'lucide-react'
import { waiting, type Seat, type SeatStatus } from '@/lib/copy'
import { cn } from '@/lib/utils'
import { SeatFace, SeatGauge } from '../art/misc'
import { CopyInviteButton } from '../copy-invite-button'
import { Card, ScreenFrame } from '../frame'
import { ActionButton } from '../ink-button'
import { MascotSleep } from '../mascot'

const STATUS_ICON: Record<SeatStatus, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  ready: Check,
  drawing: Pencil,
  empty: Clock,
}

export function WaitingScreen({
  roomCode,
  seats,
  isHost,
  onRevealPartial,
}: {
  roomCode: string
  seats: Seat[]
  isHost: boolean
  onRevealPartial: () => void
}) {
  const done = seats.filter((s) => s.status !== 'empty').length

  return (
    <ScreenFrame topLabel={waiting.roomTag(roomCode)}>
      <Card className="flex items-center gap-5">
        <SeatGauge done={done} total={seats.length} className="w-28 shrink-0" />
        <h1 className="text-xl leading-[30px] font-extrabold">{waiting.progress(done, seats.length)}</h1>
      </Card>

      <ul className="flex flex-col gap-2">
        {seats.map((seat) => {
          const Icon = STATUS_ICON[seat.status]
          return (
            <li key={seat.name} className="flex items-center gap-3 rounded-2xl border border-line bg-card px-4 py-2.5">
              <SeatFace seat={seat} className="size-12 shrink-0" />
              <span className={cn('flex-1 font-bold', seat.status === 'empty' && 'text-faint')}>
                {seat.status === 'empty' ? waiting.emptyName : seat.name}
              </span>
              <span
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] leading-5 font-semibold',
                  seat.status === 'ready' && 'bg-sky-soft',
                  seat.status === 'drawing' && 'bg-pink-soft',
                  seat.status === 'empty' && 'bg-soft text-faint',
                )}
              >
                <Icon className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
                {waiting.status[seat.status]}
              </span>
            </li>
          )
        })}
      </ul>

      <section className="grid-sky flex items-center gap-3 rounded-2xl p-4">
        <MascotSleep className="w-[46%] shrink-0" />
        <p className="rounded-2xl rounded-bl-md bg-card px-4 py-3 text-[15px] leading-[22px] font-semibold text-pretty">
          {`“${waiting.bubble}”`}
        </p>
      </section>

      <div className="mt-auto flex flex-col gap-2">
        <CopyInviteButton roomCode={roomCode} label={waiting.copyInvite} copiedLabel={waiting.copied} />
        {isHost && <ActionButton onClick={onRevealPartial}>{waiting.revealPartial}</ActionButton>}
      </div>
    </ScreenFrame>
  )
}
