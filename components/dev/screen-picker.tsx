'use client'

import { useState } from 'react'
import { LayoutGrid, X } from 'lucide-react'
import { SCREEN_LIST, devMenu, readers, type ScreenId } from '@/lib/copy'
import type { ReaderId } from '@/lib/room-types'
import { cn } from '@/lib/utils'
import { ReaderFace } from '@/components/gwansang/reader-art'

/** 디자인 확인용 메뉴. /preview에서만 쓴다. */
export function ScreenPicker({
  current,
  isHost,
  onSelect,
  onRoleChange,
  readerId,
  onReaderChange,
  children,
}: {
  current: ScreenId
  isHost: boolean
  onSelect: (id: ScreenId) => void
  onRoleChange: (isHost: boolean) => void
  readerId: ReaderId
  onReaderChange: (id: ReaderId) => void
  children?: React.ReactNode
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className="fixed top-1.5 right-[max(0.75rem,calc(50%-203px))] z-50 flex flex-col-reverse items-end gap-2">
      {open && (
        <nav
          id="screen-picker-panel"
          aria-label={devMenu.toggle}
          className="flex max-h-[70svh] w-56 flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-lg"
        >
          <fieldset className="border-b border-line p-2">
            <legend className="sr-only">{devMenu.roleLabel}</legend>
            <div className="flex overflow-hidden rounded-full border border-line">
              {[
                { host: true, label: devMenu.host },
                { host: false, label: devMenu.guest },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  aria-pressed={isHost === opt.host}
                  onClick={() => onRoleChange(opt.host)}
                  className={cn(
                    'min-h-11 flex-1 px-1 text-[13px] font-semibold',
                    !opt.host && 'border-l border-line',
                    isHost === opt.host ? 'bg-foreground text-white' : 'text-faint',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="border-b border-line p-2">
            <legend className="sr-only">{devMenu.readerLabel}</legend>
            <div className="flex justify-between">
              {readers.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-label={r.name}
                  aria-pressed={readerId === r.id}
                  onClick={() => onReaderChange(r.id)}
                  className={cn('rounded-full border-2', readerId === r.id ? 'border-foreground' : 'border-transparent')}
                >
                  <ReaderFace reader={r} className="size-9" />
                </button>
              ))}
            </div>
          </fieldset>
          {children}
          <ul className="overflow-y-auto py-1">
            {SCREEN_LIST.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  aria-current={current === s.id ? 'page' : undefined}
                  onClick={() => onSelect(s.id)}
                  className={cn(
                    'flex min-h-11 w-full items-center px-3 text-left',
                    current === s.id ? 'bg-sky-soft font-bold' : 'text-sub hover:bg-soft',
                  )}
                >
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="screen-picker-panel"
        aria-label={open ? devMenu.close : devMenu.toggle}
        onClick={() => setOpen((o) => !o)}
        className="flex size-11 items-center justify-center rounded-full text-sub hover:bg-soft"
      >
        {open ? <X className="size-4" aria-hidden="true" /> : <LayoutGrid className="size-4" aria-hidden="true" />}
      </button>
    </div>
  )
}
