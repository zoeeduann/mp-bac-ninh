import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

// Why this file exists. Google Fonts ships Noto Sans / Noto Serif as one
// @font-face per subset, "vietnamese" before "latin-ext", and the two ranges
// overlap on ă đ ĩ ũ ơ ư. The later rule wins, so one Đ in an address fetched
// the latin-ext file (164 KB sans, 182 KB serif) although the 14 KB vietnamese
// file holds the same letters. next/font/google cannot drop or reorder those
// rules, so the Latin faces are self-hosted as three families whose order in
// the font stack puts vietnamese first.

const SRC = path.resolve(__dirname, '..')
const LAYOUTS = ['app/(frontend)/[locale]/layout.tsx', 'app/(vietnamese)/vi/layout.tsx']

const RANGE = {
  vietnamese:
    'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB',
  latinExt:
    'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF',
  latin:
    'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
}

// variable → [font file, unicode-range, adjustFontFallback as written]
const EXPECTED: Record<string, [string, string, string]> = {
  '--font-noto-sans-vi': ['noto-sans-vietnamese.woff2', RANGE.vietnamese, 'false'],
  '--font-noto-sans-ext': ['noto-sans-latin-ext.woff2', RANGE.latinExt, 'false'],
  '--font-noto-sans-latin': ['noto-sans-latin.woff2', RANGE.latin, "'Arial'"],
  '--font-noto-serif-vi': ['noto-serif-vietnamese.woff2', RANGE.vietnamese, 'false'],
  '--font-noto-serif-ext': ['noto-serif-latin-ext.woff2', RANGE.latinExt, 'false'],
  '--font-noto-serif-latin': ['noto-serif-latin.woff2', RANGE.latin, "'Times New Roman'"],
}

function localFonts(source: string) {
  const fonts: Record<string, { file: string; range: string; fallback: string; abs: string }> = {}
  for (const [, body] of source.matchAll(/localFont\(\{([\s\S]*?)\n\}\)/g)) {
    const variable = /variable:\s*'([^']+)'/.exec(body)?.[1]
    const src = /src:\s*'([^']+)'/.exec(body)?.[1]
    if (!variable || !src) continue
    fonts[variable] = {
      file: path.basename(src),
      range: /prop:\s*'unicode-range',\s*value:\s*'([^']+)'/.exec(body)?.[1] ?? '',
      fallback: /adjustFontFallback:\s*([^,\n]+)/.exec(body)?.[1]?.trim() ?? '',
      abs: src,
    }
  }
  return fonts
}

function inRange(range: string, char: string): boolean {
  const code = char.codePointAt(0) as number
  return range.split(',').some((part) => {
    const [from, to] = part.trim().replace('U+', '').split('-')
    return code >= parseInt(from, 16) && code <= parseInt(to ?? from, 16)
  })
}

describe.each(LAYOUTS)('Latin fonts in %s', (layout) => {
  const file = path.join(SRC, layout)
  const source = readFileSync(file, 'utf8')
  const fonts = localFonts(source)

  it('does not take Noto Sans or Noto Serif from next/font/google', () => {
    // Noto_Serif_SC (the Chinese face) is fine; these two are not.
    expect(source).not.toMatch(/\bNoto_Sans\(/)
    expect(source).not.toMatch(/\bNoto_Serif\(/)
  })

  it.each(Object.entries(EXPECTED))('declares %s', (variable, [fontFile, range, fallback]) => {
    expect(fonts[variable]).toBeDefined()
    expect(fonts[variable].file).toBe(fontFile)
    expect(fonts[variable].range).toBe(range)
    expect(existsSync(path.resolve(path.dirname(file), fonts[variable].abs))).toBe(true)
    // Only the basic-Latin file has a–z, which next/font needs to size its
    // fallback face. A fallback on the other two would also sit ahead of the
    // next family in the stack and catch its characters with Arial.
    expect(fonts[variable].fallback).toBe(fallback)
  })
})

describe('Latin font stack in tokens.css', () => {
  const css = readFileSync(path.join(SRC, 'styles/tokens.css'), 'utf8')

  it.each(['sans', 'serif'])('puts vietnamese ahead of latin-ext for %s', (kind) => {
    const stack = new RegExp(`--font-latin-${kind}:\\s*([^;]+);`).exec(css)?.[1]
    expect(stack?.replace(/\s+/g, ' ').trim()).toBe(
      `var(--font-noto-${kind}-vi), var(--font-noto-${kind}-ext), var(--font-noto-${kind}-latin)`,
    )
  })

  it('gives the Vietnamese page the same stack', () => {
    expect(css).toMatch(/html:lang\(vi\)\s*\{[^}]*--font-sans:\s*var\(--font-latin-sans\)/)
    expect(css).toMatch(/html:lang\(vi\)\s*\{[^}]*--font-serif:\s*var\(--font-latin-serif\)/)
  })
})

describe('the overlap this order resolves', () => {
  it.each([...'ăđĩũơưĂĐĨŨƠƯ'])('%s is in both the vietnamese and latin-ext ranges', (char) => {
    expect(inRange(RANGE.vietnamese, char)).toBe(true)
    expect(inRange(RANGE.latinExt, char)).toBe(true)
  })

  it('leaves pinyin tone marks to latin-ext alone', () => {
    for (const char of 'āēīōūǎěǐǒǔ') {
      expect(inRange(RANGE.latinExt, char)).toBe(true)
      expect(inRange(RANGE.vietnamese, char)).toBe(false)
    }
  })
})
