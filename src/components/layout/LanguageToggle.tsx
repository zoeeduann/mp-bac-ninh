'use client'

import React, { Suspense } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import type { Locale } from '@/lib/i18n'
import { languageToggleHref, swapLocalePath } from '@/lib/locale-url'

const TOGGLE_CLASS =
  'font-sans text-[11px] font-semibold tracking-[0.1em] text-ink-soft hover:text-ink cursor-pointer select-none transition-colors duration-150 bg-transparent border-none inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mx-2'

interface ToggleProps {
  current: Locale
  zhOnlyPaths: string[]
}

/** Names the other language in that language, so the link reads on its own. */
function toggleLabel(current: Locale): string {
  return current === 'zh-CN' ? 'English' : '中文'
}

/**
 * The link itself. It needs only the pathname, so it can render on the server:
 * usePathname() gives the internal /zh-CN path while prerendering and the
 * public path in the browser, and languageToggleHref() maps both to one href.
 */
function ToggleAnchor({ current, zhOnlyPaths, query }: ToggleProps & { query: string }) {
  const pathname = usePathname()
  const next: Locale = current === 'zh-CN' ? 'en' : 'zh-CN'
  const target = languageToggleHref(pathname, next, zhOnlyPaths)
  // Query strings belong to the page itself; drop them when the toggle falls
  // back to a list page.
  const href = query && target === swapLocalePath(pathname, next) ? `${target}?${query}` : target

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

function ToggleWithQuery(props: ToggleProps) {
  const searchParams = useSearchParams()
  return <ToggleAnchor {...props} query={searchParams.toString()} />
}

export default function LanguageToggle({
  current,
  zhOnlyPaths = [],
}: {
  current: Locale
  zhOnlyPaths?: string[]
}) {
  // useSearchParams() must sit inside a Suspense boundary or `next build`
  // fails, and on a prerendered page the server sends only the fallback. So
  // the fallback is the real link without the query string: crawlers that do
  // not run scripts still get an <a href> to the other language. The browser
  // then swaps in the same link with the current query string kept.
  return (
    <Suspense fallback={<ToggleAnchor current={current} zhOnlyPaths={zhOnlyPaths} query="" />}>
      <ToggleWithQuery current={current} zhOnlyPaths={zhOnlyPaths} />
    </Suspense>
  )
}
