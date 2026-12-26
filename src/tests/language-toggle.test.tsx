import React from 'react'
import { renderToString } from 'react-dom/server'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import LanguageToggle from '@/components/layout/LanguageToggle'

let pathname = '/'
let search: URLSearchParams | null = new URLSearchParams()

vi.mock('next/navigation', () => ({
  usePathname: () => pathname,
  // A prerendered page cannot read the query string: Next suspends there and
  // sends the Suspense fallback. `null` stands in for that.
  useSearchParams: () => {
    if (!search) throw new Promise(() => {})
    return search
  },
}))

function serverHtml(node: React.ReactElement): string {
  return renderToString(node)
}

const SITE = 'bac-ninh'

describe('LanguageToggle', () => {
  beforeEach(() => {
    pathname = '/'
    search = new URLSearchParams()
  })

  it('sends a real link in the prerendered HTML of the Chinese home page', () => {
    pathname = '/zh-CN/bac-ninh' // internal route while prerendering
    search = null
    const html = serverHtml(<LanguageToggle current="zh-CN" siteLocationSlug={SITE} />)
    expect(html).toContain('<a ')
    expect(html).toContain('href="/en"')
    expect(html).toContain('hrefLang="en"')
    expect(html).toContain('English')
  })

  it('links to the public URL, not the internal route that only redirects', () => {
    search = null
    pathname = '/zh-CN/bac-ninh/about'
    expect(serverHtml(<LanguageToggle current="zh-CN" siteLocationSlug={SITE} />)).toContain(
      'href="/en/about"',
    )
    pathname = '/en/bac-ninh/activities'
    const html = serverHtml(<LanguageToggle current="en" siteLocationSlug={SITE} />)
    expect(html).toContain('href="/activities"')
    expect(html).toContain('hrefLang="zh-CN"')
    expect(html).toContain('中文')
    pathname = '/en/bac-ninh'
    expect(serverHtml(<LanguageToggle current="en" siteLocationSlug={SITE} />)).toContain(
      'href="/"',
    )
  })

  it('builds the same link on the server and in the browser', () => {
    search = null
    pathname = '/zh-CN/bac-ninh/about'
    const server = serverHtml(<LanguageToggle current="zh-CN" siteLocationSlug={SITE} />)
    pathname = '/about' // public URL, as the browser reports it
    search = new URLSearchParams()
    render(<LanguageToggle current="zh-CN" siteLocationSlug={SITE} />)
    const href = screen.getByRole('link', { name: 'Switch to English' }).getAttribute('href')
    expect(href).toBe('/en/about')
    expect(server).toContain(`href="${href}"`)
  })

  it('points a Chinese-only detail page at the English list, on the server too', () => {
    pathname = '/zh-CN/bac-ninh/activities/zen-tea'
    search = null
    const html = serverHtml(
      <LanguageToggle
        current="zh-CN"
        siteLocationSlug={SITE}
        zhOnlyPaths={['/activities/zen-tea']}
      />,
    )
    expect(html).toContain('href="/en/activities"')
  })

  it('keeps the query string once the browser can read it', () => {
    pathname = '/activities'
    search = new URLSearchParams('month=2026-12')
    render(<LanguageToggle current="zh-CN" siteLocationSlug={SITE} />)
    expect(screen.getByRole('link', { name: 'Switch to English' })).toHaveAttribute(
      'href',
      '/en/activities?month=2026-12',
    )
  })

  it('drops the query string when it falls back to a list page', () => {
    pathname = '/activities/zen-tea'
    search = new URLSearchParams('from=home')
    render(
      <LanguageToggle
        current="zh-CN"
        siteLocationSlug={SITE}
        zhOnlyPaths={['/activities/zen-tea']}
      />,
    )
    expect(screen.getByRole('link', { name: 'Switch to English' })).toHaveAttribute(
      'href',
      '/en/activities',
    )
  })
})
