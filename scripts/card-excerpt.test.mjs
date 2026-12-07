import assert from 'node:assert/strict'
import test from 'node:test'

import { truncateCardExcerpt } from '../dist/shared/card-excerpt.js'

test('preserves empty, short and exactly 50-character excerpts without an ellipsis', () => {
  for (const excerpt of ['', 'A short card introduction.', 'a'.repeat(49), 'b'.repeat(50)]) {
    assert.equal(truncateCardExcerpt(excerpt), excerpt)
  }
})

test('renders the first 50 characters plus a single ellipsis only for longer excerpts', () => {
  assert.equal(truncateCardExcerpt('c'.repeat(51)), 'c'.repeat(50) + '…')
  assert.equal(truncateCardExcerpt('d'.repeat(500)), 'd'.repeat(50) + '…')
})

test('does not split multi-code-point emoji or combining marks at the boundary', () => {
  for (const character of ['👩🏽‍💻', 'e\u0301']) {
    assert.equal(truncateCardExcerpt(character.repeat(49)), character.repeat(49))
    assert.equal(truncateCardExcerpt(character.repeat(50)), character.repeat(50))
    assert.equal(truncateCardExcerpt(character.repeat(50) + 'z'), character.repeat(50) + '…')
  }
})
