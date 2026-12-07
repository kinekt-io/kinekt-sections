const excerptSegmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

export const truncateCardExcerpt = (excerpt: string): string => {
  if (excerpt.length <= 50) return excerpt
  let length = 0
  for (const { index } of excerptSegmenter.segment(excerpt)) {
    if (length === 50) return `${excerpt.slice(0, index)}…`
    length += 1
  }
  return excerpt
}
