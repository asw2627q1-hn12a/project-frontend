import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addComment, removeComment, removeFromThreads, replaceComment } from './commentTree.js'

const comment = (id, parentId = null, replies = []) => ({ id, parent_id: parentId, body: `Comentari ${id}`, replies })

test('un comentari arrel s’afegeix al final', () => {
  const tree = [comment(1), comment(2)]

  assert.deepEqual(addComment(tree, comment(3)).map((c) => c.id), [1, 2, 3])
})

test('una resposta s’afegeix al final de les respostes del pare, a qualsevol nivell', () => {
  const tree = [comment(1, null, [comment(2, 1, [comment(3, 2)])]), comment(4)]

  const result = addComment(tree, comment(5, 3))

  assert.deepEqual(result[0].replies[0].replies[0].replies.map((c) => c.id), [5])
  assert.deepEqual(addComment(tree, comment(6, 1))[0].replies.map((c) => c.id), [2, 6])
})

test('no modifica l’arbre original i manté els comentaris que no canvien', () => {
  const untouched = comment(4)
  const tree = [comment(1, null, [comment(2, 1)]), untouched]

  const result = addComment(tree, comment(5, 2))

  assert.equal(tree[0].replies[0].replies.length, 0)
  assert.equal(result[1], untouched)
})

test('un comentari sense replies en rep una llista buida', () => {
  const { replies, ...withoutReplies } = comment(3)

  assert.deepEqual(replies, [])
  assert.deepEqual(addComment([], withoutReplies)[0].replies, [])
})

test('si el pare no existeix, l’arbre queda igual', () => {
  const tree = [comment(1, null, [comment(2, 1)])]

  assert.deepEqual(addComment(tree, comment(9, 99)), tree)
})

test('replaceComment actualitza el comentari editat i en conserva les respostes', () => {
  const tree = [comment(1, null, [comment(2, 1, [comment(3, 2)])]), comment(4)]

  const result = replaceComment(tree, { ...comment(2, 1), body: 'Editat', replies: [] })

  assert.equal(result[0].replies[0].body, 'Editat')
  assert.deepEqual(result[0].replies[0].replies.map((c) => c.id), [3])
  assert.equal(result[1], tree[1])
  assert.equal(tree[0].replies[0].body, 'Comentari 2')
})

test('removeComment marca com a esborrat un comentari amb respostes i les conserva', () => {
  const tree = [comment(1, null, [comment(2, 1)]), comment(3)]

  const [removed, untouched] = removeComment(tree, 1)

  assert.equal(removed.deleted, true)
  assert.equal(removed.body, null)
  assert.equal(removed.author, null)
  assert.deepEqual(removed.replies.map((c) => c.id), [2])
  assert.equal(untouched, tree[1])
})

test('removeComment treu un comentari esborrat sense respostes, a qualsevol nivell', () => {
  const tree = [comment(1, null, [comment(2, 1), comment(3, 1)]), comment(4)]

  assert.deepEqual(removeComment(tree, 4).map((c) => c.id), [1])
  assert.deepEqual(removeComment(tree, 2)[0].replies.map((c) => c.id), [3])
})

test('removeComment també treu els pares esborrats que es queden sense respostes', () => {
  const deletedParent = { ...comment(1, null, [comment(2, 1)]), body: null, author: null, deleted: true }

  assert.deepEqual(removeComment([deletedParent, comment(3)], 2).map((c) => c.id), [3])
})

test('removeComment amb keepRoots manté el comentari del primer nivell encara que no tingui respostes', () => {
  const [root] = removeComment([comment(1)], 1, { keepRoots: true })

  assert.equal(root.deleted, true)
  assert.deepEqual(root.replies, [])
})

// Comentaris amb autor i data per a /threads: l'usuari del selector és 11.
const me = { id: 11, username: 'pg' }
const other = { id: 22, username: 'dhh' }
const threadComment = (id, parentId, author, minutesAgo, replies = []) => ({
  ...comment(id, parentId, replies),
  author,
  deleted: false,
  created_at: new Date(Date.UTC(2026, 11, 6, 12, 0) - minutesAgo * 60 * 1000).toISOString(),
})

test('removeFromThreads treu el fil sencer si el comentari que l’encapçala no té respostes pròpies', () => {
  const threads = [threadComment(1, null, me, 1, [threadComment(2, 1, other, 0)]), threadComment(3, null, me, 5)]

  assert.deepEqual(removeFromThreads(threads, 1, me.id).map((c) => c.id), [3])
})

test('removeFromThreads converteix en fils les respostes pròpies del fil esborrat, ordenats per data', () => {
  // Fil 1 (fa 10 min): resposta d'un altre (2) amb una resposta pròpia (3, fa 2 min) que en té una altra de pròpia (4),
  // i una resposta pròpia directa (5, fa 8 min). Fil 6 (fa 5 min).
  const threads = [
    threadComment(6, null, me, 5),
    threadComment(1, null, me, 10, [
      threadComment(2, 1, other, 9, [threadComment(3, 2, me, 2, [threadComment(4, 3, me, 1)])]),
      threadComment(5, 1, me, 8),
    ]),
  ]

  const result = removeFromThreads(threads, 1, me.id)

  assert.deepEqual(result.map((c) => c.id), [3, 6, 5])
  assert.deepEqual(result[0].replies.map((c) => c.id), [4])
  assert.equal(result[0].parent_id, 2)
})

test('removeFromThreads no converteix en fil una resposta pròpia esborrada, però sí les seves respostes pròpies', () => {
  const deletedReply = { ...threadComment(2, 1, me, 5, [threadComment(3, 2, me, 4)]), body: null, author: null, deleted: true }

  const result = removeFromThreads([threadComment(1, null, me, 10, [deletedReply])], 1, me.id)

  assert.deepEqual(result.map((c) => c.id), [3])
})

test('removeFromThreads esborra una resposta dins del fil i manté el fil', () => {
  const threads = [threadComment(1, null, me, 10, [threadComment(2, 1, me, 5, [threadComment(3, 2, other, 4)]), threadComment(4, 1, me, 3)])]

  const [thread] = removeFromThreads(threads, 2, me.id)

  assert.equal(thread.id, 1)
  assert.equal(thread.replies[0].deleted, true)
  assert.deepEqual(thread.replies[0].replies.map((c) => c.id), [3])
  assert.deepEqual(removeFromThreads(threads, 4, me.id)[0].replies.map((c) => c.id), [2])
})
