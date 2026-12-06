import assert from 'node:assert/strict'
import { test } from 'node:test'
import { commentsLabel, pluralize, timeAgo } from './format.js'

const now = new Date('2026-12-06T12:00:00Z')
const ago = (seconds) => new Date(now - seconds * 1000).toISOString()

test('pluralize fa servir el singular només per a 1', () => {
  assert.equal(pluralize(0, 'point'), '0 points')
  assert.equal(pluralize(1, 'point'), '1 point')
  assert.equal(pluralize(12, 'point'), '12 points')
})

test('timeAgo tria la unitat més gran i arrodoneix cap avall', () => {
  assert.equal(timeAgo(ago(20), now), 'just now')
  assert.equal(timeAgo(ago(60), now), '1 minute ago')
  assert.equal(timeAgo(ago(59 * 60), now), '59 minutes ago')
  assert.equal(timeAgo(ago(2 * 3600 + 50 * 60), now), '2 hours ago')
  assert.equal(timeAgo(ago(86400), now), '1 day ago')
  assert.equal(timeAgo(ago(40 * 86400), now), '1 month ago')
  assert.equal(timeAgo(ago(800 * 86400), now), '2 years ago')
})

test('timeAgo no mostra temps negatius si el rellotge del client va endarrerit', () => {
  assert.equal(timeAgo(ago(-30), now), 'just now')
})

test('commentsLabel mostra discuss sense comentaris', () => {
  assert.equal(commentsLabel(0), 'discuss')
  assert.equal(commentsLabel(1), '1 comment')
  assert.equal(commentsLabel(3), '3 comments')
})