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

describe('LanguageToggle', () => {
  beforeEach(() => {
    pathname = '/'
    search = new URLSearchParams()
  })

  it('sends a real link in the prerendered HTML of a Chinese page', () => {
    pathname = '/zh-CN/bac-ninh' // internal path while prerendering
    search = null
    const html = serverHtml(<LanguageToggle current="zh-CN" />)
    expect(html).toContain('<a ')
    expect(html).toContain('href="/en/bac-ninh"')
    expect(html).toContain('hrefLang="en"')
    expect(html).toContain('English')
  })

  it('sends a real link in the prerendered HTML of an English page', () => {
    pathname = '/en/bac-ninh/activities'
    search = null
    const html = serverHtml(<LanguageToggle current="en" />)
    expect(html).toContain('href="/bac-ninh/activities"')
    expect(html).toContain('hrefLang="zh-CN"')
    expect(html).toContain('中文')
  })

  it('points a Chinese-only detail page at the English list, on the server too', () => {
    pathname = '/zh-CN/bac-ninh/activities/zen-tea'
    search = null
    const html = serverHtml(
      <LanguageToggle current="zh-CN" zhOnlyPaths={['/bac-ninh/activities/zen-tea']} />,
    )
    expect(html).toContain('href="/en/bac-ninh/activities"')
  })

  it('keeps the query string once the browser can read it', () => {
    pathname = '/bac-ninh/activities'
    search = new URLSearchParams('month=2026-12')
    render(<LanguageToggle current="zh-CN" />)
    expect(screen.getByRole('link', { name: 'Switch to English' })).toHaveAttribute(
      'href',
      '/en/bac-ninh/activities?month=2026-12',
    )
  })

  it('drops the query string when it falls back to a list page', () => {
    pathname = '/bac-ninh/activities/zen-tea'
    search = new URLSearchParams('from=home')
    render(<LanguageToggle current="zh-CN" zhOnlyPaths={['/bac-ninh/activities/zen-tea']} />)
    expect(screen.getByRole('link', { name: 'Switch to English' })).toHaveAttribute(
      'href',
      '/en/bac-ninh/activities',
    )
  })
})
