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

test('removeFromThreads treu el fil sencer si s’esborra el comentari que l’encapçala', () => {
  const threads = [comment(1, null, [comment(2, 1)]), comment(3)]

  assert.deepEqual(removeFromThreads(threads, 1).map((c) => c.id), [3])
})

test('removeFromThreads esborra una resposta dins del fil i manté el fil', () => {
  const threads = [comment(1, null, [comment(2, 1, [comment(3, 2)]), comment(4, 1)])]

  const [thread] = removeFromThreads(threads, 2)

  assert.equal(thread.id, 1)
  assert.equal(thread.replies[0].deleted, true)
  assert.deepEqual(thread.replies[0].replies.map((c) => c.id), [3])
  assert.deepEqual(removeFromThreads(threads, 4)[0].replies.map((c) => c.id), [2])
})
