import { Check, Clock, Pencil } from 'lucide-react'
import { waiting, waitingLine, type SeatStatus } from '@/lib/copy'
import { MIN_PEOPLE, type WaitingSeat } from '@/lib/room-types'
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
  headcount,
  seats,
  isHost,
  hostSeated,
  minutes,
  onRevealPartial,
}: {
  roomCode: string
  headcount: number
  seats: WaitingSeat[]
  isHost: boolean
  hostSeated: boolean
  /** 내가 사진을 넣은 뒤 지난 시간 */
  minutes: number
  onRevealPartial: () => void
}) {
  const done = seats.length
  const empty = headcount - done
  const line = waitingLine({ minutes, empty, onlyHostMissing: empty === 1 && !hostSeated })
  const tooFew = done < MIN_PEOPLE

  return (
    <ScreenFrame stars topLabel={waiting.roomTag(roomCode)} className="pb-0">
      <Card className="flex items-center gap-5 short:py-3">
        <SeatGauge done={done} total={headcount} className="w-28 shrink-0 short:w-24" />
        <h1 aria-live="polite" className="text-xl leading-[30px] font-extrabold">
          {waiting.progress(done, headcount)}
        </h1>
      </Card>

      <ul className="flex flex-col gap-2">
        {seats.map((seat) => (
          <SeatRow key={seat.no} name={seat.name} status={seat.status} label={waiting.status[seat.status]} />
        ))}
        {empty > 0 && <SeatRow key="empty" name={waiting.emptyName} status="empty" label={waiting.emptyLeft(empty)} />}
      </ul>

      <section className="grid-sky flex items-center gap-3 rounded-2xl p-4 short:px-4 short:py-2">
        <MascotSleep className="w-[46%] shrink-0 short:w-[27%]" />
        <p aria-live="polite" className="rounded-2xl rounded-bl-md bg-card px-4 py-3 text-[15px] leading-[22px] font-semibold text-pretty">
          {`“${line}”`}
        </p>
      </section>

      {/* 인원이 많아 목록이 길어도 버튼은 늘 보인다 */}
      <div className="sticky bottom-0 -mx-4 mt-auto flex flex-col gap-2 bg-[linear-gradient(rgba(255,255,255,0),#ffffff_12px)] px-4 pt-3 pb-6 short:pb-4">
        <CopyInviteButton roomCode={roomCode} label={waiting.copyInvite} copiedLabel={waiting.copied} />
        {isHost && (
          <>
            <ActionButton onClick={onRevealPartial} disabled={tooFew} aria-describedby={tooFew ? 'need-two' : undefined}>
              {waiting.revealPartial}
            </ActionButton>
            {tooFew && (
              <p id="need-two" className="text-center text-sm font-medium text-faint">
                {waiting.needTwo}
              </p>
            )}
          </>
        )}
      </div>
    </ScreenFrame>
  )
}

function SeatRow({ name, status, label }: { name: string; status: SeatStatus; label: string }) {
  const Icon = STATUS_ICON[status]
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-line bg-card px-4 py-2.5 short:py-1.5">
      <SeatFace status={status} className="size-12 shrink-0 short:size-10" />
      <span className={cn('flex-1 font-bold', status === 'empty' && 'text-faint')}>{name}</span>
      <span
        className={cn(
          'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] leading-5 font-semibold',
          status === 'ready' && 'bg-sky-soft',
          status === 'drawing' && 'bg-pink-soft',
          status === 'empty' && 'bg-soft text-faint',
        )}
      >
        <Icon className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
        {label}
      </span>
    </li>
  )
}
