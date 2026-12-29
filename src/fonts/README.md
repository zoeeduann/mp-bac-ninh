# Self-hosted Latin fonts

Noto Sans and Noto Serif, version 2.015, variable weight (100–900). Each family
is here as three of Google Fonts' subset files, unchanged:

| File | Subset | Size |
|---|---|---|
| `noto-sans-vietnamese.woff2` | vietnamese | 14 KB |
| `noto-sans-latin-ext.woff2` | latin-ext | 164 KB |
| `noto-sans-latin.woff2` | latin | 35 KB |
| `noto-serif-vietnamese.woff2` | vietnamese | 14 KB |
| `noto-serif-latin-ext.woff2` | latin-ext | 182 KB |
| `noto-serif-latin.woff2` | latin | 36 KB |

They are the files `next/font/google` used to fetch at build time, byte for
byte. The two layouts load them with `next/font/local`, and `tokens.css` puts
them in a stack with vietnamese ahead of latin-ext. The comment above the
`localFont()` calls in either layout explains why; `src/tests/latin-fonts.test.ts`
keeps the two layouts and the stylesheet in step.

Each `unicode-range` in the layouts is the one Google Fonts publishes for that
subset. To update the fonts, replace a file with the same subset from Google
Fonts and copy its `unicode-range` from the CSS at
`https://fonts.googleapis.com/css2?family=Noto+Sans:wght@100..900`.

## License

Copyright 2022 The Noto Project Authors
(https://github.com/notofonts/latin-greek-cyrillic).

Licensed under the SIL Open Font License, Version 1.1:
https://openfontlicense.org. The copyright notice and the license URL are also
embedded in each font file.
