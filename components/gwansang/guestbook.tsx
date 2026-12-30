'use client'

import { useCallback, useEffect, useState } from 'react'
import { guestbook as text } from '@/lib/copy'
import { MESSAGE_MAX, NICKNAME_MAX, type GuestbookEntry } from '@/lib/guestbook'
import { fetchGuestbook, writeGuestbook } from '@/lib/room-client'
import { MessageStar } from './art/message-star'
import { Card } from './frame'
import { ActionButton } from './ink-button'

const FIELD = 'rounded-xl border border-transparent bg-soft px-4 placeholder:text-faint focus:border-foreground focus:bg-card'

/** 시작 화면 아래에 이어지는 방명록. 누구나 글을 남기면 별 안에 적힌다. */
export function Guestbook() {
  const [nickname, setNickname] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [notice, setNotice] = useState<{ text: string; failed: boolean } | null>(null)

  const [entries, setEntries] = useState<GuestbookEntry[]>([])
  const [more, setMore] = useState(false)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')

  /** 이미 있는 글은 두고 새로 받은 글만 더한다 */
  const load = useCallback(async (before?: string) => {
    setStatus('loading')
    try {
      const list = await fetchGuestbook(before)
      setEntries((prev) => [...prev, ...list.entries.filter((e) => !prev.some((p) => p.id === e.id))])
      setMore(list.more)
      setStatus('ready')
    } catch {
      setStatus('failed')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function submit() {
    setSending(true)
    setNotice(null)
    try {
      const result = await writeGuestbook(nickname, message)
      if (result.ok) {
        setEntries((prev) => [result.entry, ...prev.filter((e) => e.id !== result.entry.id)])
        setMessage('')
      }
      setNotice(result.ok ? { text: text.done, failed: false } : { text: text.failure[result.reason], failed: true })
    } catch {
      setNotice({ text: text.failure.offline, failed: true })
    }
    setSending(false)
  }

  const ready = message.trim().length > 0 && !sending

  return (
    <section id="guestbook" aria-labelledby="guestbook-title" className="flex flex-col gap-3 pt-6 pb-5">
      <h2 id="guestbook-title" className="px-1 text-lg font-bold">
        {text.title}
      </h2>
      <Card>
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (ready) void submit()
          }}
        >
          <input
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={NICKNAME_MAX}
            aria-label={text.nicknameLabel}
            placeholder={text.nicknamePlaceholder}
            autoComplete="off"
            className={`h-13 ${FIELD}`}
          />
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={MESSAGE_MAX}
            rows={2}
            aria-label={text.messageLabel}
            placeholder={text.messagePlaceholder}
            aria-describedby="guest-notice"
            className={`resize-none py-3 ${FIELD}`}
          />
          <div className="flex items-start justify-between gap-3 text-[13px] leading-5 text-faint">
            <p id="guest-notice" className="text-pretty">
              {text.notice}
            </p>
            <span className="shrink-0 tabular-nums">
              {message.length}/{MESSAGE_MAX}
            </span>
          </div>
          <ActionButton type="submit" disabled={!ready}>
            {text.submit}
          </ActionButton>
          <p role="status" className={`text-center text-sm font-semibold empty:hidden ${notice?.failed ? 'text-destructive' : 'text-sub'}`}>
            {notice?.text}
          </p>
        </form>
      </Card>

      {entries.length > 0 && (
        <ul aria-label={text.listLabel} className="flex flex-col overflow-x-clip py-2">
          {entries.map((entry) => (
            <MessageStar key={entry.id} entry={entry} name={entry.nickname ?? text.anonymous} />
          ))}
        </ul>
      )}

      {status === 'ready' && entries.length === 0 && <p className="py-6 text-center text-sub">{text.empty}</p>}
      {status === 'loading' && (
        <p role="status" className="py-6 text-center text-sub">
          {text.loading}
        </p>
      )}
      {status === 'failed' && (
        <p role="alert" className="pt-6 text-center text-sub">
          {text.loadFailed}
        </p>
      )}
      {(status === 'failed' || (status === 'ready' && more)) && (
        <ActionButton variant="secondary" onClick={() => void load(entries.at(-1)?.id)}>
          {status === 'failed' ? text.retry : text.more}
        </ActionButton>
      )}
    </section>
  )
}
