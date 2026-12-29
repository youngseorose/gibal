import { cn } from '@/lib/utils'
import type { SeatStatus } from '@/lib/copy'
import { DEFAULT_LOOK } from '@/lib/room-types'
import { CharacterHead } from '../character'

/** 2-B. 기본 얼굴 위에 재는 선을 얹는다. */
export function MeasuringFace({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('relative', className)}>
      <CharacterHead look={DEFAULT_LOOK} className="w-full" />
      <svg viewBox="-80 -80 160 160" className="absolute inset-0 size-full" fill="none" strokeLinecap="round">
        <path d="M-62 -6 L62 -6" stroke="var(--foreground)" strokeWidth="1.5" strokeDasharray="4 5" />
        <path d="M-34 47 Q0 58 34 47" stroke="var(--foreground)" strokeWidth="1.5" />
        <g className="animate-scan">
          <path d="M-70 4 L70 4" stroke="#ff7f9d" strokeWidth="3" />
        </g>
      </svg>
    </div>
  )
}

export function EmptyPhotoFace({ className }: { className?: string }) {
  return (
    <svg viewBox="-60 -60 120 120" aria-hidden="true" className={cn('block', className)} fill="none" stroke="var(--faint)" strokeLinecap="round">
      <ellipse cx="0" cy="2" rx="40" ry="38" strokeWidth="2" strokeDasharray="6 6" />
      <path d="M-10 -8 Q-10 -20 0 -20 Q11 -20 11 -9 Q11 -2 2 3 L0 10" strokeWidth="4" />
      <circle cx="0" cy="22" r="3" fill="var(--faint)" stroke="none" />
    </svg>
  )
}

/** 3-A 목록 왼쪽 원형 그림. 공개 전에는 생김새도 비밀이라 모두 같은 얼굴이다 (A2). */
export function SeatFace({ status, className }: { status: SeatStatus; className?: string }) {
  if (status === 'empty') return <span aria-hidden="true" className={cn('block rounded-full border-2 border-dashed border-faint/40 bg-soft', className)} />
  return (
    <span className={cn('relative block overflow-hidden rounded-full', status === 'drawing' ? 'bg-pink-soft' : 'bg-sky', className)}>
      <CharacterHead look={DEFAULT_LOOK} className="absolute top-[-4%] left-[-8%] w-[116%]" />
    </span>
  )
}

/** 3-C. 아직 열면 안 되는 상자 */
export function SealedBox({ className }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/friends/box.webp" alt="" draggable={false} className={cn('block select-none', className)} />
}

/** 모인 인원을 보여주는 반원 게이지. 얼굴 점수가 아니라 자리 수다. */
export function SeatGauge({ done, total, className }: { done: number; total: number; className?: string }) {
  const r = 52
  const len = Math.PI * r
  return (
    <svg viewBox="0 0 132 80" role="img" aria-label={`${total}명 중 ${done}명`} className={cn('block', className)}>
      <path d={`M14 68 A${r} ${r} 0 0 1 118 68`} fill="none" stroke="var(--soft)" strokeWidth="16" strokeLinecap="round" />
      <path
        d={`M14 68 A${r} ${r} 0 0 1 118 68`}
        fill="none"
        stroke="var(--sky-deep)"
        strokeWidth="16"
        strokeLinecap="round"
        strokeDasharray={`${(len * done) / total} ${len * 2}`}
      />
      <text x="66" y="68" textAnchor="middle" fontSize="26" fontWeight="700" fill="var(--foreground)">
        {done}/{total}
      </text>
    </svg>
  )
}
