import { cn } from '@/lib/utils'

/** 마스코트. 그림을 바꾸려면 public/mascot.png만 교체하면 된다. */
export function Mascot({ className }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/mascot.png" alt="" draggable={false} className={cn('block select-none', className)} />
}

/** 기다리거나 방에 못 들어갈 때의 자는 그림. public/mascot-sleep.png */
export function MascotSleep({ className }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/mascot-sleep.png" alt="" draggable={false} className={cn('block select-none', className)} />
}

/** 말풍선 옆에 붙는 동그란 얼굴 */
export function MascotFace({ className }: { className?: string }) {
  return (
    <span className={cn('relative block size-14 shrink-0 overflow-hidden rounded-full bg-sky', className)}>
      <Mascot className="absolute top-[8%] left-[-12%] w-[124%] max-w-none" />
    </span>
  )
}
