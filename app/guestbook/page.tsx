import type { Metadata } from 'next'
import { GuestbookPage } from '@/components/gwansang/guestbook-page'
import { guestbook } from '@/lib/copy'

export const metadata: Metadata = { title: `${guestbook.title} | 단톡방 관상 놀이` }

export default function Page() {
  return <GuestbookPage />
}
