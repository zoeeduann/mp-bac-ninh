import { describe, expect, it } from 'vitest'
import { isWeakAlt, mediaAlt } from '@/lib/media-alt'
import type { Media } from '@/payload-types'

const media = (alt: string | null) => ({ id: 1, alt }) as unknown as Media

describe('mediaAlt', () => {
  it('keeps a real description', () => {
    const alt = '学员在庭院中练习静坐'
    expect(mediaAlt(media(alt), '安心禅茶', 'zh-CN')).toBe(alt)
    expect(mediaAlt(media('Students sitting in the courtyard'), 'Tea', 'en')).toBe(
      'Students sitting in the courtyard',
    )
  })

  it('uses the fallback for labels, numbers and placeholders', () => {
    for (const alt of ['', '  ', '11', '7788', '咖啡2', '一楼', '活动横版封面', '普吉学堂主视觉']) {
      expect(mediaAlt(media(alt), '普吉和光静心小院', 'zh-CN')).toBe('普吉和光静心小院')
    }
    expect(mediaAlt(media('Phuket Academy hero image'), 'Heguang Mindful Peace Yard', 'en')).toBe(
      'Heguang Mindful Peace Yard',
    )
    expect(mediaAlt(media(null), '曼谷如如静心学堂')).toBe('曼谷如如静心学堂')
  })

  it('does not show a Chinese description on an English page', () => {
    const zh = '学员在庭院中练习静坐'
    expect(mediaAlt(media(zh), 'Sitting Meditation', 'en')).toBe('Sitting Meditation')
    expect(mediaAlt(media(zh), '静坐', 'zh-CN')).toBe(zh)
  })

  it('does not show a Chinese description on the Vietnamese page', () => {
    expect(mediaAlt(media('学员在庭院中练习静坐'), 'Thiền trà', 'vi')).toBe('Thiền trà')
    const vi = 'Học viên ngồi thiền trong sân'
    expect(mediaAlt(media(vi), 'Thiền trà', 'vi')).toBe(vi)
  })

  it('keeps a weak description when there is nothing better', () => {
    expect(mediaAlt(media('咖啡'), '', 'zh-CN')).toBe('咖啡')
    expect(mediaAlt(media('咖啡'), '   ')).toBe('咖啡')
  })

  it('returns the fallback for a missing or unpopulated image', () => {
    expect(mediaAlt(null, '清迈心灯静心学堂')).toBe('清迈心灯静心学堂')
    expect(mediaAlt(42, '清迈心灯静心学堂')).toBe('清迈心灯静心学堂')
    expect(mediaAlt(undefined)).toBe('')
  })
})

describe('isWeakAlt', () => {
  it('accepts five characters or more of real text', () => {
    expect(isWeakAlt('禅茶读书会')).toBe(false)
    expect(isWeakAlt('Lotus')).toBe(false)
    expect(isWeakAlt('读书会')).toBe(true)
  })
})
