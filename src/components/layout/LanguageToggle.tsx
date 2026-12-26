'use client'

import { Suspense } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import type { Locale } from '@/lib/i18n'
import { languageToggleHref, swapLocalePath } from '@/lib/locale-url'

const TOGGLE_CLASS =
  'font-sans text-[11px] font-semibold tracking-[0.1em] text-ink-soft hover:text-ink cursor-pointer select-none transition-colors duration-150 bg-transparent border-none inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mx-2'

/** Names the other language in that language, so the link reads on its own. */
function toggleLabel(current: Locale): string {
  return current === 'zh-CN' ? 'English' : '中文'
}

function ToggleLink({ current, zhOnlyPaths }: { current: Locale; zhOnlyPaths: string[] }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const next: Locale = current === 'zh-CN' ? 'en' : 'zh-CN'
  const qs = searchParams.toString()
  const target = languageToggleHref(pathname, next, zhOnlyPaths)
  // Query strings belong to the page itself; drop them when the toggle falls
  // back to a list page.
  const href = qs && target === swapLocalePath(pathname, next) ? `${target}?${qs}` : target

  // A plain <a>, not next/link: /x and /en/x rewrite to the same internal
  // route and differ only in the x-locale header, so a client-side navigation
  // is answered as "nothing changed" and the page stays in the old language.
  // Switching language needs a full page load.
  return (
    <a
      href={href}
      hrefLang={next === 'zh-CN' ? 'zh-CN' : 'en'}
      aria-label={current === 'zh-CN' ? 'Switch to English' : '切换到中文'}
      className={TOGGLE_CLASS}
    >
      {toggleLabel(current)}
    </a>
  )
}

export default function LanguageToggle({
  current,
  zhOnlyPaths = [],
}: {
  current: Locale
  zhOnlyPaths?: string[]
}) {
  // useSearchParams() must sit inside a Suspense boundary or `next build`
  // fails. Wrapping here keeps every render site (Header/MobileNav) unchanged.
  // The fallback shows the label statically (no href) for the brief suspense
  // window so layout doesn't shift.
  return (
    <Suspense fallback={<span className={TOGGLE_CLASS}>{toggleLabel(current)}</span>}>
      <ToggleLink current={current} zhOnlyPaths={zhOnlyPaths} />
    </Suspense>
  )
}
