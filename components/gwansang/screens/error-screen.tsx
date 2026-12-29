'use client'

import { LoaderCircle } from 'lucide-react'
import { errors, type ErrorAction, type ErrorId } from '@/lib/copy'
import { ScreenFrame } from '../frame'
import { Mascot, MascotSleep } from '../mascot'
import { ActionButton } from '../ink-button'

/** 사진을 다시 고르면 되는 화면만 깨어 있고, 방에 못 들어가거나 연결이 끊기면 잔다. */
const AWAKE: ErrorId[] = ['E3', 'E4', 'E9']

export function ErrorScreen({ id, onAction }: { id: ErrorId; onAction: (action: Exclude<ErrorAction, null>) => void }) {
  const err = errors[id]

  return (
    <ScreenFrame className="gap-4 pb-6">
      <section className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        {AWAKE.includes(id) ? (
          <span className="grid-sky relative block size-44 overflow-hidden rounded-full">
            <Mascot className="absolute top-3 left-0 w-44" />
          </span>
        ) : (
          <div className="grid-sky flex w-full justify-center rounded-2xl px-6 py-10">
            <MascotSleep className="w-64" />
          </div>
        )}
        <div className="flex flex-col gap-2 px-4">
          <h1 className="text-2xl leading-9 font-extrabold text-balance">{`“${err.line}”`}</h1>
          <p role="alert" className="text-sub text-balance">
            {err.body}
          </p>
        </div>
        {!err.button && <LoaderCircle className="size-6 animate-spin text-faint motion-reduce:animate-none" aria-hidden="true" />}
      </section>
      {err.button && err.action && (
        <ActionButton onClick={() => onAction(err.action as Exclude<ErrorAction, null>)}>{err.button}</ActionButton>
      )}
    </ScreenFrame>
  )
}
