import type { Reader } from '@/lib/copy'
import { cn } from '@/lib/utils'

export function ReaderArt({ reader, className }: { reader: Reader; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={reader.image} alt="" draggable={false} className={cn('block select-none', className)} />
}

/** 말풍선 옆에 붙는 동그란 얼굴 */
export function ReaderFace({ reader, className }: { reader: Reader; className?: string }) {
  return (
    <span className={cn('relative block size-14 shrink-0 overflow-hidden rounded-full bg-sky', className)}>
      <ReaderArt reader={reader} className="absolute top-[-6%] left-[-20%] w-[140%] max-w-none" />
    </span>
  )
}
