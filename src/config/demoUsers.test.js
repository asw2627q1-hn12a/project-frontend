import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createDemoUsers } from './demoUsers.js'

const env = {
  VITE_DEMO_PG_ID: '11',
  VITE_DEMO_PG_KEY: 'test-pg-key',
  VITE_DEMO_DHH_ID: '22',
  VITE_DEMO_DHH_KEY: 'test-dhh-key',
  VITE_DEMO_MATZ_ID: '33',
  VITE_DEMO_MATZ_KEY: 'test-matz-key',
}

test('crea els tres usuaris amb IDs numèrics a partir de l’env rebut', () => {
  assert.deepEqual(createDemoUsers(env), [
    { id: 11, username: 'pg', apiKey: 'test-pg-key' },
    { id: 22, username: 'dhh', apiKey: 'test-dhh-key' },
    { id: 33, username: 'matz', apiKey: 'test-matz-key' },
  ])
  assert.equal(env.VITE_DEMO_PG_ID, '11')
})

test('indica totes les variables absents sense mostrar claus', () => {
  assert.throws(() => createDemoUsers(), (error) => {
    for (const name of Object.keys(env)) assert.ok(error.message.includes(name))
    return true
  })

  for (const name of Object.keys(env)) {
    for (const value of [undefined, '', '   ']) {
      assert.throws(() => createDemoUsers({ ...env, [name]: value }), (error) => {
        assert.ok(error.message.includes(name))
        for (const key of ['test-pg-key', 'test-dhh-key', 'test-matz-key']) {
          assert.ok(!error.message.includes(key))
        }
        return true
      })
    }
  }
})

test('rebutja IDs no numèrics, no positius, decimals o no segurs', () => {
  for (const id of ['pg', '0', '-1', '1.5', 'Infinity', '9007199254740992']) {
    assert.throws(() => createDemoUsers({ ...env, VITE_DEMO_PG_ID: id }), /VITE_DEMO_PG_ID/)
  }
})

test('rebutja IDs duplicats i només identifica les variables', () => {
  assert.throws(() => createDemoUsers({ ...env, VITE_DEMO_DHH_ID: '11' }), (error) => {
    assert.match(error.message, /han de ser diferents/)
    assert.ok(!error.message.includes(env.VITE_DEMO_PG_KEY))
    return true
  })
})

test('elimina espais als extrems dels valors configurats', () => {
  const users = createDemoUsers({ ...env, VITE_DEMO_PG_ID: ' 11 ', VITE_DEMO_PG_KEY: ' test-pg-key ' })
  assert.equal(users[0].id, 11)
  assert.equal(users[0].apiKey, 'test-pg-key')
})
