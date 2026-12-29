import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary'

export function ActionButton({ variant = 'primary', className, ...props }: React.ComponentProps<'button'> & { variant?: Variant }) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        'inline-flex w-full items-center justify-center gap-2 rounded-full px-5 font-bold transition-[background-color,transform] enabled:active:scale-[0.98]',
        variant === 'primary' && 'h-14 bg-foreground text-[17px] text-white enabled:hover:bg-[#383a43]',
        variant === 'secondary' && 'h-12 border border-line bg-card text-[15px] text-foreground enabled:hover:bg-soft',
        'disabled:cursor-not-allowed disabled:bg-line disabled:text-faint',
        className,
      )}
    />
  )
}
