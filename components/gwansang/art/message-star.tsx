import type { GuestbookEntry } from '@/lib/guestbook'
import { cn } from '@/lib/utils'

/** 배경의 작은 별과 같은 색과 느낌으로, 글이 들어가게 통통하게 그린 별 */
const SHAPES = [
  'M46.5 7.1Q50 2 53.5 7.1L65.5 24.6Q67.6 27.7 71.1 28.8L90.8 35Q96.6 36.9 93.2 41.8L81.5 58.6Q79.5 61.6 79.5 65.4L79.9 86.9Q80 93.3 74 90.9L53.6 82.9Q50 81.5 46.5 82.8L26.7 89.9Q20.9 92 20.9 85.9L21 65.1Q21 61.4 18.7 58.4L5.8 41.4Q2 36.4 8.1 34.7L28.7 28.8Q32.4 27.7 34.5 24.6Z',
  'M46.4 7.5Q50 2.5 53.6 7.5L65.8 24.3Q67.9 27.3 71.7 28.4L92.8 34.3Q99 36.1 94.8 41.1L80.6 58.1Q78.1 61.1 78.1 64.8L78.7 85.5Q78.8 91.6 73 89.9L53.5 84Q50 83 46.4 84.2L26.3 90.9Q20.3 92.9 20.5 86.5L21.3 65.1Q21.5 61.3 19.3 58.3L7 41.7Q3.4 36.9 9.1 35L28.6 28.5Q32.1 27.3 34.2 24.3Z',
]
const TILTS = [-5, 3, -2, 6, -4, 2, 5]

/** 글이 길수록 별을 키운다. 글자는 별 너비에 맞춰 함께 커지고 작아진다 */
const SIZES = [
  { max: 16, star: 'w-[58%]', text: 'text-[7.4cqw]' },
  { max: 40, star: 'w-[76%]', text: 'text-[5.6cqw]' },
  { max: Infinity, star: 'w-full', text: 'text-[4.1cqw]' },
]

/** 이름과 메시지가 들어간 별. 모양과 자리는 글 번호로 정해 새 글이 올라와도 바뀌지 않는다 */
export function MessageStar({ entry, name }: { entry: GuestbookEntry; name: string }) {
  const n = Number(entry.id.slice(-6))
  const size = SIZES.find((s) => entry.message.length <= s.max) ?? SIZES[2]
  return (
    <li className={cn('animate-rise @container relative not-first:-mt-4 aspect-[101/96]', size.star, n % 2 ? 'self-start' : 'self-end')}>
      <svg viewBox="0 0 101 96" aria-hidden="true" className="absolute inset-0 size-full overflow-visible" style={{ rotate: `${TILTS[n % TILTS.length]}deg` }}>
        <path d={SHAPES[n % SHAPES.length]} className="fill-card stroke-[#b8cae8]" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className={cn('absolute inset-x-[23%] top-[25%] bottom-[15%] flex flex-col items-center justify-center text-center', size.text, 'leading-[1.4]')}>
        <p className="shrink-0 font-bold whitespace-nowrap">{name}</p>
        <p className="line-clamp-8 max-w-full shrink-0 text-sub break-normal wrap-anywhere">{entry.message}</p>
      </div>
    </li>
  )
}
