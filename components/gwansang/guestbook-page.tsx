'use client'

import { useCallback, useEffect, useState } from 'react'
import { guestbook as text } from '@/lib/copy'
import { MESSAGE_MAX, NICKNAME_MAX, type GuestbookEntry } from '@/lib/guestbook'
import { fetchGuestbook, writeGuestbook } from '@/lib/room-client'
import { Card, ScreenFrame, TopLink } from './frame'
import { ActionButton } from './ink-button'

const FIELD = 'rounded-xl border border-transparent bg-soft px-4 placeholder:text-faint focus:border-foreground focus:bg-card'
const dateFormat = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Seoul' })

/** `/guestbook`. 누구나 글을 남기고 읽는다. */
export function GuestbookPage() {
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
    <div className="mx-auto min-h-svh w-full max-w-[430px] bg-background">
      <ScreenFrame stars topLabel={text.title} topAction={<TopLink href="/">{text.home}</TopLink>}>
        <h1 className="sr-only">{text.title}</h1>
        <Card>
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault()
              if (ready) void submit()
            }}
          >
            <label htmlFor="guest-name" className="text-[17px] font-bold">
              {text.nicknameLabel} <span className="text-sm font-medium text-faint">{text.optional}</span>
            </label>
            <input
              id="guest-name"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={NICKNAME_MAX}
              placeholder={text.anonymous}
              autoComplete="off"
              className={`h-13 ${FIELD}`}
            />
            <div className="flex items-baseline justify-between">
              <label htmlFor="guest-message" className="text-[17px] font-bold">
                {text.messageLabel}
              </label>
              <span className="text-sm text-faint tabular-nums">
                {message.length}/{MESSAGE_MAX}
              </span>
            </div>
            <textarea
              id="guest-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={MESSAGE_MAX}
              rows={3}
              placeholder={text.messagePlaceholder}
              aria-describedby="guest-notice"
              className={`resize-none py-3 ${FIELD}`}
            />
            <p id="guest-notice" className="text-sm leading-[22px] text-sub text-pretty">
              {text.notice}
            </p>
            <ActionButton type="submit" disabled={!ready}>
              {text.submit}
            </ActionButton>
            <p role="status" className={`text-center text-sm font-semibold empty:hidden ${notice?.failed ? 'text-destructive' : 'text-sub'}`}>
              {notice?.text}
            </p>
          </form>
        </Card>

        {entries.length > 0 && (
          <ul aria-label={text.listLabel} className="flex flex-col gap-3">
            {entries.map((entry) => (
              <li key={entry.id} className="rounded-2xl border border-line bg-card p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="min-w-0 font-bold">{entry.nickname ?? text.anonymous}</p>
                  <time dateTime={entry.createdAt} className="shrink-0 text-[13px] text-faint">
                    {dateFormat.format(new Date(entry.createdAt))}
                  </time>
                </div>
                <p className="mt-1 whitespace-pre-wrap">{entry.message}</p>
              </li>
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
      </ScreenFrame>
    </div>
  )
}
