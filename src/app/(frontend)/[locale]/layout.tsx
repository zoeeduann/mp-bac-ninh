import React from 'react'
import Script from 'next/script'
import { Noto_Serif_SC } from 'next/font/google'
import localFont from 'next/font/local'
import '../../../styles/tokens.css'
import { getLocale } from '@/lib/route-locale'
import { LOCALES } from '@/lib/i18n'
import { getAllLocations, isThailandNetworkLocation } from '@/lib/current-location'
import Header from '@/components/layout/Header'
import { getZhOnlyDetailPaths } from '@/lib/untranslated-paths'
import Footer from '@/components/layout/Footer'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import {
  GOOGLE_ANALYTICS_ID,
  SITE_BASE,
  SITE_LOCATION_SLUG,
} from '@/lib/site-config'

// VI A-15 specifies HarmonyOS Sans SC ("端庄") for body / formal sans. That face is
// not on Google Fonts, and we no longer ship a CJK sans webfont: Noto Sans SC
// alone cost ~18 unicode-range files (~1 MB) per Chinese page on mobile. With
// --font-sans unset here, tokens.css falls back to HarmonyOS Sans SC if
// installed, else the OS Chinese sans (PingFang SC / Noto Sans CJK on Android /
// Microsoft YaHei). The serif below stays: no OS ships it reliably.
const notoSerifSC = Noto_Serif_SC({
  // next/font 15 does not expose 'chinese-simplified' in the type union;
  // omitting subsets + preload:false is the correct pattern for CJK fonts.
  preload: false,
  weight: ['400', '500', '700'],
  // Not --font-serif directly: the webfont is switched on after page load
  // (see DEFER_SERIF_WEBFONT below and tokens.css).
  variable: '--font-serif-web',
  display: 'swap',
})

// A Chinese page needs ~19 unicode-range slices of Noto Serif SC (~1.4 MB).
// Downloaded at first paint they share bandwidth with the hero image, which
// on a slow phone connection doubled its load time. So the serif stack starts
// on the OS serif and the webfont is enabled only once the page has loaded.
// After one visit the slices are likely in the HTTP cache, so later visits
// enable it right away instead of swapping fonts every time.
const DEFER_SERIF_WEBFONT = `(function(){var d=document.documentElement,k='mp-webfonts';function on(){d.setAttribute('data-webfonts','');try{localStorage.setItem(k,'1')}catch(e){}}try{if(localStorage.getItem(k)){on();return}}catch(e){}if(document.readyState==='complete')on();else addEventListener('load',on)})()`

// Latin faces placed ahead of the CJK faces on English pages (tokens.css).
//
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
// preload is off: only English pages use these faces, and preloading them made
// every Chinese page fetch font files ahead of the hero image.
const notoSansVi = localFont({
  src: '../../../fonts/noto-sans-vietnamese.woff2',
  weight: '100 900',
  declarations: [
    {
      prop: 'unicode-range',
      value: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB',
    },
  ],
  preload: false,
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
  preload: false,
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
  preload: false,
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
  preload: false,
  adjustFontFallback: 'Times New Roman',
  variable: '--font-noto-serif-latin',
  display: 'swap',
})

export const metadata = {
  metadataBase: new URL(SITE_BASE),
  description: '越南北宁善明静心小院的禅修、禅茶与正念活动。Meditation, tea and mindfulness in Bac Ninh, Vietnam.',
  title: '越南北宁善明静心小院｜Bac Ninh, Vietnam',
}

// Pre-render both languages so rewritten Chinese URLs also resolve to an
// existing ISR entry. Keep each language's HTML separate and refresh it every
// five minutes (or immediately when a CMS write revalidates the public pages).
export const revalidate = 300
export function generateStaticParams(): { locale: string }[] {
  return LOCALES.map((locale) => ({ locale }))
}

export default async function RootLayout(props: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { children, params } = props

  const locale = await getLocale(params)
  // Header/Footer derive `currentLocation` client-side from usePathname()
  // (so client navigation refreshes their state). Layout only needs to
  // fetch the full list of academies once.
  const [allLocations, zhOnlyPaths] = await Promise.all([
    getAllLocations(locale),
    // Only Chinese pages link to an English counterpart that may not exist.
    locale === 'zh-CN' ? getZhOnlyDetailPaths() : Promise.resolve([]),
  ])

  type SocialInput = { label?: unknown; url?: unknown }

  // Normalize location docs to the shape Header/Footer expect
  function normalize(doc: any) {
    const logoDoc = typeof doc.logo === 'object' && doc.logo ? doc.logo : null
    const logoSized = logoDoc?.sizes?.card?.url ?? logoDoc?.url ?? null
    return {
      slug: doc.slug,
      name: typeof doc.name === 'string' ? doc.name : (doc.name?.['zh-CN'] ?? doc.slug),
      city: typeof doc.city === 'string' ? doc.city : (doc.city?.['zh-CN'] ?? ''),
      tagline: typeof doc.tagline === 'string' ? doc.tagline : null,
      isThailandNetwork: isThailandNetworkLocation(doc),
      email: doc.email ?? null,
      phone: doc.phone ?? null,
      wechatId: doc.wechatId ?? null,
      whatsapp: doc.whatsapp ?? null,
      social: Array.isArray(doc.social)
        ? doc.social
            .filter((item: SocialInput) => typeof item?.url === 'string' && item.url.trim())
            .map((item: SocialInput) => ({
              label: typeof item.label === 'string' ? item.label : null,
              url: (item.url as string).trim(),
            }))
        : [],
      logo: logoSized
        ? {
            url: logoSized as string,
            width: (logoDoc?.sizes?.card?.width ?? logoDoc?.width ?? 0) as number,
            height: (logoDoc?.sizes?.card?.height ?? logoDoc?.height ?? 0) as number,
            alt: (logoDoc?.alt ?? '') as string,
          }
        : null,
    }
  }

  // The database is shared with the Thailand academies. A dedicated
  // deployment only ships its own academy's details to the browser.
  const siteLocations = SITE_LOCATION_SLUG
    ? (allLocations as any[]).filter((doc) => doc.slug === SITE_LOCATION_SLUG)
    : (allLocations as any[])
  const normalizedAll = siteLocations.map(normalize)

  return (
    <html
      lang={locale}
      className={`${notoSerifSC.variable} ${notoSansVi.variable} ${notoSansExt.variable} ${notoSansLatin.variable} ${notoSerifVi.variable} ${notoSerifExt.variable} ${notoSerifLatin.variable}`}
      // data-webfonts is set by DEFER_SERIF_WEBFONT before hydration.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: DEFER_SERIF_WEBFONT }} />
      </head>
      <body>
        {GOOGLE_ANALYTICS_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GOOGLE_ANALYTICS_ID}');
              `}
            </Script>
          </>
        )}
        <Header
          locale={locale}
          allLocations={normalizedAll}
          siteLocationSlug={SITE_LOCATION_SLUG}
          zhOnlyPaths={zhOnlyPaths}
        />
        <main>{children}</main>
        <Footer
          locale={locale}
          allLocations={normalizedAll}
          siteLocationSlug={SITE_LOCATION_SLUG}
        />
        {/* Vercel Analytics (page views, referrers, geo) + Speed Insights
            (Core Web Vitals). Both honor Do Not Track and use no cookies.
            Scoped to the (frontend) route group only — the admin layout
            doesn't include them. */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
