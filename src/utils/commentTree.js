// Helpers per actualitzar un arbre de comentaris (esquema CommentTree) sense tornar-lo a carregar.

/*
 * Retorna un arbre nou amb el comentari afegit al final del seu nivell, com el retornaria l'API
 * (els més antics primer): a l'arrel si parent_id és null o, si no, a les respostes del pare.
 * Si el pare no és a l'arbre, el retorna sense canvis.
 */
export function addComment(comments, comment) {
  const created = { ...comment, replies: comment.replies ?? [] }

  if (comment.parent_id == null) return [...comments, created]

  return comments.map((current) => {
    if (current.id === comment.parent_id) return { ...current, replies: [...current.replies, created] }
    if (current.replies.length === 0) return current
    return { ...current, replies: addComment(current.replies, comment) }
  })
}
