import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

// vi.mock is hoisted above the imports, so the list it writes to must be too.
const fontCalls = vi.hoisted(() => [] as string[])

// Any font the logo sets up for itself is recorded here. Its class would put
// "Noto Serif SC" on the text straight away, outside the deferred stack.
vi.mock('next/font/google', () => ({
  Noto_Serif_SC: () => {
    fontCalls.push('Noto_Serif_SC')
    return { className: '__className_own', variable: '__variable_own' }
  },
}))

vi.mock('next/image', () => ({
  default: ({ alt }: { alt: string }) => <span data-testid="logo-image">{alt}</span>,
}))

import BacNinhLogo from '@/components/layout/BacNinhLogo'

describe('BacNinhLogo', () => {
  it('marks the Chinese name as Chinese, so it takes the deferred serif stack', () => {
    // tokens.css gives :lang(zh) the serif stack whose webfont is switched on
    // only after the page has loaded. An English or Vietnamese page is not
    // :lang(zh), so the name has to say so itself.
    render(<BacNinhLogo />)
    expect(screen.getByText('北宁善明')).toHaveAttribute('lang', 'zh-CN')
  })

  it('does not load a Chinese webfont of its own', () => {
    // Four characters fall in four unicode-range slices of Noto Serif SC:
    // 143 KB fetched before first paint on every English and Vietnamese page.
    render(<BacNinhLogo />)
    expect(fontCalls).toEqual([])
    expect(screen.getByText('北宁善明').className).not.toContain('__className_own')
  })

  it('keeps the Latin place name outside the Chinese span', () => {
    render(<BacNinhLogo compact />)
    expect(screen.getByText('Bac Ninh').closest('[lang]')).toBeNull()
  })
})
