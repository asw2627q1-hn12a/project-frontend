import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addComment } from './commentTree.js'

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
