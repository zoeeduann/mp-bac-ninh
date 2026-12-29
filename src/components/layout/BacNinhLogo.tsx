import React from 'react'
import Image from 'next/image'

/** `compact` tightens the gaps on phones, for headers that also carry a button. */
export default function BacNinhLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`flex items-center leading-none ${compact ? 'gap-2 sm:gap-3' : 'gap-3'}`}>
      <Image
        src="/brand/mindful-peace-yard-logo.svg"
        alt="静心小院 · Mindful Peace Yard"
        width={256}
        height={101}
        priority
        className="h-11 w-auto max-w-[180px] sm:h-12"
      />
      <span aria-hidden="true" className="h-8 w-px bg-ink/25 sm:h-9" />
      <span className="flex flex-col whitespace-nowrap leading-none">
        {/* lang="zh-CN" gives this the site's serif stack (tokens.css,
            :lang(zh)), whose Noto Serif SC webfont is switched on only after
            the page has loaded. A font class of its own here would fetch four
            unicode-range slices (143 KB) for four characters before first
            paint on every English and Vietnamese page, where the page itself
            is not :lang(zh). */}
        <span
          lang="zh-CN"
          className="text-[16px] font-medium tracking-[0.06em] text-ink sm:text-[18px]"
        >
          北宁善明
        </span>
        <span className="mt-1 translate-y-[7px] font-sans text-[8px] font-medium tracking-[0.08em] text-ink-soft sm:text-[9px]">
          Bac Ninh
        </span>
      </span>
    </span>
  )
}
