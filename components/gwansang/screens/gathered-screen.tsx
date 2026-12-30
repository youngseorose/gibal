import { gathered } from '@/lib/copy'
import { SealedBox } from '../art/misc'
import { ScreenFrame } from '../frame'

/** partial은 빼고 공개했을 때다 */
export function GatheredScreen({ partial }: { partial: boolean }) {
  return (
    <ScreenFrame stars className="pb-4">
      <section className="flex flex-1 flex-col items-center justify-center gap-8 p-6 text-center">
        <SealedBox className="animate-rise w-full max-w-52" />
        <div className="flex flex-col gap-2">
          <p className="text-[26px] leading-[36px] font-extrabold text-balance">{`“${partial ? gathered.partialBubble : gathered.bubble}”`}</p>
          <p aria-live="polite" className="text-[15px] font-medium text-sub">
            {gathered.status}
          </p>
        </div>
        <p className="rounded-full border border-line bg-card px-5 py-2.5 text-[15px] font-semibold">{`“${gathered.bubble2}”`}</p>
      </section>
    </ScreenFrame>
  )
}
