import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseId } from './routeParams.js'

test('parseId retorna l’enter d’un id vàlid', () => {
  assert.equal(parseId('1'), 1)
  assert.equal(parseId('7'), 7)
  assert.equal(parseId('120'), 120)
})

test('parseId rebutja ids que no són enters positius', () => {
  for (const value of ['0', '-1', '007', '7a', 'abc', '1.5', '1e3', ' 7', '7 ', '', undefined, null]) {
    assert.equal(parseId(value), undefined, `hauria de rebutjar ${JSON.stringify(value)}`)
  }
})

test('parseId rebutja ids massa grans per representar-los amb exactitud', () => {
  assert.equal(parseId(String(Number.MAX_SAFE_INTEGER)), Number.MAX_SAFE_INTEGER)
  assert.equal(parseId('9007199254740993'), undefined)
})
