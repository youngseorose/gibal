import { notFound } from 'next/navigation'
import { Preview } from '@/components/dev/preview'

/** 서버 없이 화면만 보는 곳. 개발할 때만 열린다. 예: /preview?screen=4B&case=10명&reader=eunuch&situation=joseon, /preview?screen=grid */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (process.env.NODE_ENV === 'production') notFound()
  return <Preview query={await searchParams} />
}
