import type { ReactNode } from 'react'
import Script from 'next/script'
import localFont from 'next/font/local'
import '../../../styles/tokens.css'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { GOOGLE_ANALYTICS_ID } from '@/lib/site-config'

// Noto Sans and Noto Serif are self-hosted (src/fonts), each as three files:
// Google's "vietnamese", "latin-ext" and "latin" subsets of the variable font.
// next/font/google would emit one @font-face per subset under a single family,
// "vietnamese" before "latin-ext". Their ranges overlap on ă đ ĩ ũ ơ ư and the
// later rule wins, so a single Đ in an address fetched the latin-ext file
// (164 KB sans, 182 KB serif) although the 14 KB vietnamese file has the same
// letters. That loader cannot drop or reorder subsets (`subsets` only picks
// what to preload), so each file is its own family here and tokens.css orders
// the stack: vietnamese, latin-ext, latin. latin-ext is still there for
// characters only it has (pinyin tone marks, say), fetched when one appears.
//
// Only the latin file gets a metric-adjusted fallback face: it is the one with
// a–z, which next/font needs to size it, and a fallback on the other two would
// sit ahead of the next family in the stack and catch its characters.
//
// The vietnamese and latin files are preloaded, as this page's own text needs
// both; tokens.css maps --font-sans / --font-serif to the stack on :lang(vi).
const notoSansVi = localFont({
  src: '../../../fonts/noto-sans-vietnamese.woff2',
  weight: '100 900',
  declarations: [
    {
      prop: 'unicode-range',
      value: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB',
    },
  ],
  preload: true,
  adjustFontFallback: false,
  variable: '--font-noto-sans-vi',
  display: 'swap',
})

const notoSansExt = localFont({
  src: '../../../fonts/noto-sans-latin-ext.woff2',
  weight: '100 900',
  declarations: [
    {
      prop: 'unicode-range',
      value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF',
    },
  ],
  preload: false,
  adjustFontFallback: false,
  variable: '--font-noto-sans-ext',
  display: 'swap',
})

const notoSansLatin = localFont({
  src: '../../../fonts/noto-sans-latin.woff2',
  weight: '100 900',
  declarations: [
    {
      prop: 'unicode-range',
      value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
    },
  ],
  preload: true,
  adjustFontFallback: 'Arial',
  variable: '--font-noto-sans-latin',
  display: 'swap',
})

const notoSerifVi = localFont({
  src: '../../../fonts/noto-serif-vietnamese.woff2',
  weight: '100 900',
  declarations: [
    {
      prop: 'unicode-range',
      value: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB',
    },
  ],
  preload: true,
  adjustFontFallback: false,
  variable: '--font-noto-serif-vi',
  display: 'swap',
})

const notoSerifExt = localFont({
  src: '../../../fonts/noto-serif-latin-ext.woff2',
  weight: '100 900',
  declarations: [
    {
      prop: 'unicode-range',
      value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF',
    },
  ],
  preload: false,
  adjustFontFallback: false,
  variable: '--font-noto-serif-ext',
  display: 'swap',
})

const notoSerifLatin = localFont({
  src: '../../../fonts/noto-serif-latin.woff2',
  weight: '100 900',
  declarations: [
    {
      prop: 'unicode-range',
      value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
    },
  ],
  preload: true,
  adjustFontFallback: 'Times New Roman',
  variable: '--font-noto-serif-latin',
  display: 'swap',
})

export default function VietnameseLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={`${notoSansVi.variable} ${notoSansExt.variable} ${notoSansLatin.variable} ${notoSerifVi.variable} ${notoSerifExt.variable} ${notoSerifLatin.variable}`}>
      <body>
        {GOOGLE_ANALYTICS_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics-vi" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GOOGLE_ANALYTICS_ID}');
              `}
            </Script>
          </>
        )}
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
