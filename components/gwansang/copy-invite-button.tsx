'use client'

import { useEffect, useRef, useState } from 'react'
import { copyFailed, inviteText } from '@/lib/copy'
import { ActionButton } from './ink-button'

/** 카카오톡 안 브라우저처럼 새 방식이 막힌 곳에서는 옛 방식으로 한 번 더 해 본다 */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.append(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}

export function CopyInviteButton({ roomCode, label, copiedLabel }: { roomCode: string; label: string; copiedLabel: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  async function copy() {
    if (timer.current) clearTimeout(timer.current)
    if (!(await copyText(inviteText(roomCode, window.location.origin)))) {
      setStatus('failed')
      return
    }
    setStatus('copied')
    timer.current = setTimeout(() => setStatus('idle'), 2000)
  }

  return (
    <>
      <ActionButton variant="secondary" onClick={copy} aria-live="polite">
        {status === 'copied' ? copiedLabel : label}
      </ActionButton>
      {status === 'failed' && (
        <div role="alert" className="rounded-xl bg-soft px-4 py-3 text-sm">
          <p className="font-semibold">{copyFailed}</p>
          <p className="mt-1 break-all select-all">{inviteText(roomCode, window.location.origin)}</p>
        </div>
      )}
    </>
  )
}
