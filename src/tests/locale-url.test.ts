import { describe, it, expect } from 'vitest'
import {
  localePath,
  localizedUrl,
  publicPath,
  stripLocale,
  swapLocalePath,
} from '@/lib/locale-url'

describe('localePath', () => {
  it('prefixes /en for English, leaves zh-CN unchanged', () => {
    expect(localePath('en', '/chiangmai/activities')).toBe('/en/chiangmai/activities')
    expect(localePath('zh-CN', '/chiangmai/activities')).toBe('/chiangmai/activities')
  })
  it('handles root', () => {
    expect(localePath('en', '/')).toBe('/en')
    expect(localePath('zh-CN', '/')).toBe('/')
  })
})

describe('localizedUrl', () => {
  it('returns an absolute URL with the locale prefix', () => {
    expect(localizedUrl('en', '/chiangmai', 'https://x.com')).toBe('https://x.com/en/chiangmai')
    expect(localizedUrl('zh-CN', '/chiangmai', 'https://x.com')).toBe('https://x.com/chiangmai')
  })
  it('returns the bare origin for the zh-CN root, matching the rendered canonical', () => {
    expect(localizedUrl('zh-CN', '/', 'https://x.com')).toBe('https://x.com')
    expect(localizedUrl('zh-CN', '/', 'https://x.com/')).toBe('https://x.com')
    expect(localizedUrl('en', '/', 'https://x.com')).toBe('https://x.com/en')
  })
})

describe('stripLocale', () => {
  it('removes a leading /en segment', () => {
    expect(stripLocale('/en/chiangmai/activities')).toBe('/chiangmai/activities')
    expect(stripLocale('/en')).toBe('/')
    expect(stripLocale('/chiangmai')).toBe('/chiangmai')
    expect(stripLocale('/')).toBe('/')
  })
  it('does not strip a location that merely starts with "en"', () => {
    expect(stripLocale('/enclave')).toBe('/enclave')
  })
  it('removes the internal /zh-CN segment seen while prerendering', () => {
    expect(stripLocale('/zh-CN/bac-ninh/about')).toBe('/bac-ninh/about')
    expect(stripLocale('/zh-CN')).toBe('/')
  })
})

describe('swapLocalePath', () => {
  it('switches the prefix while preserving the rest', () => {
    expect(swapLocalePath('/chiangmai/activities', 'en')).toBe('/en/chiangmai/activities')
    expect(swapLocalePath('/en/chiangmai/activities', 'zh-CN')).toBe('/chiangmai/activities')
    expect(swapLocalePath('/en', 'zh-CN')).toBe('/')
    expect(swapLocalePath('/', 'en')).toBe('/en')
  })
})

describe('publicPath', () => {
  it('maps the prerender route and the browser URL to one public path', () => {
    expect(publicPath('/zh-CN/bac-ninh/about', 'bac-ninh')).toBe('/about')
    expect(publicPath('/en/bac-ninh/about', 'bac-ninh')).toBe('/about')
    expect(publicPath('/about', 'bac-ninh')).toBe('/about')
    expect(publicPath('/en/about', 'bac-ninh')).toBe('/about')
  })
  it('maps the location root to /', () => {
    expect(publicPath('/zh-CN/bac-ninh', 'bac-ninh')).toBe('/')
    expect(publicPath('/en/bac-ninh', 'bac-ninh')).toBe('/')
    expect(publicPath('/en', 'bac-ninh')).toBe('/')
    expect(publicPath('/', 'bac-ninh')).toBe('/')
  })
  it('leaves a path that only starts with the same letters alone', () => {
    expect(publicPath('/bac-ninh-guide', 'bac-ninh')).toBe('/bac-ninh-guide')
  })
  it('only strips the locale on a multi-location site', () => {
    expect(publicPath('/zh-CN/chiangmai/about', null)).toBe('/chiangmai/about')
  })
})
