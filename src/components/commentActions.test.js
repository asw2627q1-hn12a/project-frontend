import assert from 'node:assert/strict'
import { test } from 'node:test'
import { closeAction } from './commentActions.js'

test('tanca l’acció que ha acabat si encara és l’oberta', () => {
  assert.equal(closeAction({ id: 5, action: 'edit' }, 5, 'edit'), null)
})

test('no tanca una altra acció oberta mentre la petició esperava', () => {
  const other = { id: 8, action: 'edit' }

  assert.equal(closeAction(other, 5, 'edit'), other)
  assert.equal(closeAction({ id: 5, action: 'reply' }, 5, 'delete').action, 'reply')
})

test('si no hi ha cap acció oberta, continua sense haver-n’hi', () => {
  assert.equal(closeAction(null, 5, 'delete'), null)
})
