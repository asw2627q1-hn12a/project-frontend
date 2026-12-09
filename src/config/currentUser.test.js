import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findUserById, getInitialUser } from './currentUser.js'

const users = [
  { id: 11, username: 'pg', apiKey: 'test-pg-key' },
  { id: 22, username: 'dhh', apiKey: 'test-dhh-key' },
  { id: 33, username: 'matz', apiKey: 'test-matz-key' },
]

test('converteix el valor string del selector a un ID numèric', () => {
  assert.equal(findUserById(users, '22'), users[1])
  assert.equal(findUserById(users, 22), users[1])
  assert.equal(typeof findUserById(users, '22').id, 'number')
})

test('ignora IDs antics, desconeguts o invàlids', () => {
  for (const id of ['pg', '999', '', ' ', null, undefined, '0', '-1', '22.5', 'Infinity', '9007199254740992']) {
    assert.equal(findUserById(users, id), undefined)
  }
})

test('recupera un ID desat com a string i retorna l’usuari amb ID numèric', () => {
  const user = getInitialUser(users, () => '33')
  assert.equal(user, users[2])
  assert.equal(user.id, 33)
})

test('fa servir el primer usuari si no hi ha selecció vàlida', () => {
  for (const savedId of [null, '', 'pg', '999', 'NaN', '-1', '22.5']) {
    assert.equal(getInitialUser(users, () => savedId), users[0])
  }
})

test('fa servir el primer usuari si localStorage no es pot llegir', () => {
  assert.equal(getInitialUser(users, () => {
    throw new Error('Storage no disponible')
  }), users[0])
})
