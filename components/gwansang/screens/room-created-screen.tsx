'use client'

import { Play } from 'lucide-react'
import { roomCreated } from '@/lib/copy'
import { CopyInviteButton } from '../copy-invite-button'
import { Card, ScreenFrame } from '../frame'
import { ActionButton } from '../ink-button'
import { Mascot } from '../mascot'

export function RoomCreatedScreen({ roomCode, headcount, onNext }: { roomCode: string; headcount: number; onNext: () => void }) {
  return (
    <ScreenFrame stars topLabel={roomCreated.roomLabel} className="short:pb-4">
      <section className="grid-sky relative flex min-h-64 short:min-h-52 flex-1 flex-col items-center overflow-hidden rounded-2xl pt-7 short:pt-5">
        <h1 className="text-2xl font-extrabold">{`“${roomCreated.bubble}”`}</h1>
        <Mascot className="animate-rise absolute top-20 w-60 short:top-16" />
      </section>

      <Card className="relative -mt-10 flex flex-col items-center gap-2 py-7">
        <p className="text-[76px] leading-none font-extrabold tracking-tight tabular-nums">{roomCode}</p>
        <p className="rounded-full bg-sky-soft px-4 py-1.5 text-sm font-semibold text-sub">{roomCreated.revealNote(headcount)}</p>
        <p className="text-center text-[13px] leading-5 font-medium text-balance text-sub">{roomCreated.hostNote}</p>
      </Card>

      <div className="flex flex-col gap-2 pt-1">
        <CopyInviteButton roomCode={roomCode} label={roomCreated.copyInvite} copiedLabel={roomCreated.copied} />
        <ActionButton onClick={onNext}>
          {roomCreated.goPhoto}
          <Play className="size-4 fill-current" aria-hidden="true" />
        </ActionButton>
      </div>
    </ScreenFrame>
  )
}
