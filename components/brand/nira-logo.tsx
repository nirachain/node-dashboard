import Image from 'next/image'
import Link from 'next/link'

import { cn } from '@/lib/utils'

const LOCKUP_WIDTH = 564
const LOCKUP_HEIGHT = 108

export function NiraMark({ className }: { className?: string }) {
  return (
    <Image
      src="/nirachain-icon.png"
      alt=""
      width={512}
      height={512}
      aria-hidden="true"
      className={cn('size-8 shrink-0', className)}
    />
  )
}

export function NiraLogo({
  tone = 'light',
  subtitle = 'Node Holder Portal',
  href = '/',
  className,
}: {
  tone?: 'light' | 'dark'
  subtitle?: string | null
  href?: string
  className?: string
}) {
  return (
    <Link
      href={href}
      aria-label="NiraChain Node Holder Portal — home"
      className={cn('inline-flex items-center rounded-lg', className)}
    >
      <span className="flex flex-col leading-none">
        <Image
          src={tone === 'dark' ? '/nirachain-logo-dark.png' : '/nirachain-logo.png'}
          alt=""
          width={LOCKUP_WIDTH}
          height={LOCKUP_HEIGHT}
          priority
          className="h-7 w-auto sm:h-8"
        />
        {subtitle ? (
          <span
            className={cn(
              'mt-1 text-[9px] font-medium tracking-[0.24em] uppercase',
              tone === 'dark' ? 'text-navy-muted' : 'text-muted-foreground',
            )}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </Link>
  )
}
