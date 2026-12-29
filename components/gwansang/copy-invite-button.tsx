'use client'

import { useEffect, useRef, useState } from 'react'
import { inviteText } from '@/lib/copy'
import { ActionButton } from './ink-button'

export function CopyInviteButton({ roomCode, label, copiedLabel }: { roomCode: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(inviteText(roomCode, window.location.origin))
    } catch {
      // 미리보기 iframe 등 클립보드 권한이 없는 곳에서도 안내는 보여준다
    }
    setCopied(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ActionButton variant="secondary" onClick={copy} aria-live="polite">
      {copied ? copiedLabel : label}
    </ActionButton>
  )
}
