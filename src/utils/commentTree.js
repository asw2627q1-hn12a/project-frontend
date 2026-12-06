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

/*
 * Retorna un arbre nou on el comentari amb el mateix id pren els camps del comentari editat que
 * retorna l'API (body, punts...), però conserva les respostes que ja hi ha a l'arbre.
 */
export function replaceComment(comments, comment) {
  return comments.map((current) => {
    if (current.id === comment.id) return { ...current, ...comment, replies: current.replies }
    if (current.replies.length === 0) return current
    return { ...current, replies: replaceComment(current.replies, comment) }
  })
}

/*
 * Retorna un arbre nou amb el comentari esborrat com el retornaria l'API: sense text ni autor i amb
 * deleted true. Com fa l'API, un comentari esborrat només es manté si té alguna resposta visible;
 * si no, es treu de l'arbre (i també els pares esborrats que es queden sense respostes).
 * Amb keepRoots, els comentaris del primer nivell es mantenen sempre: GET /api/comments/{id}
 * retorna el comentari demanat encara que estigui esborrat i no tingui respostes.
 */
export function removeComment(comments, id, { keepRoots = false } = {}) {
  return comments
    .map((current) => {
      const replies = removeComment(current.replies, id)
      if (current.id === id) return { ...current, body: null, author: null, deleted: true, replies }
      // Si les respostes no han canviat, es conserva el mateix objecte.
      return sameComments(replies, current.replies) ? current : { ...current, replies }
    })
    .filter((current) => keepRoots || !current.deleted || current.replies.length > 0)
}

function sameComments(a, b) {
  return a.length === b.length && a.every((comment, index) => comment === b[index])
}

/*
 * removeComment per a /threads, on cada element és un fil que comença amb un comentari propi.
 * Fa el mateix que GET /api/threads en recarregar: un fil comença amb un comentari propi no esborrat
 * que no té cap altre comentari propi no esborrat per sobre.
 *  - Si s'esborra el comentari que encapçala un fil, el fil es treu i les respostes pròpies que hi
 *    havia a dins (les que no estan dins d'una altra resposta pròpia) passen a encapçalar un fil
 *    nou, amb les seves respostes, ordenat per data com la resta (els més nous primer).
 *  - Si s'esborra una resposta, es fa com a removeComment, mantenint sempre el comentari de cada fil.
 */
export function removeFromThreads(threads, id, currentUserId) {
  const removed = threads.find((thread) => thread.id === id)
  if (!removed) return removeComment(threads, id, { keepRoots: true })

  return [...threads.filter((thread) => thread.id !== id), ...ownThreadRoots(removed.replies, currentUserId)]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
}

// Comentaris propis no esborrats d'aquestes respostes que no tenen cap altre comentari propi per sobre.
function ownThreadRoots(comments, currentUserId) {
  return comments.flatMap((comment) => (
    comment.author?.id === currentUserId && !comment.deleted
      ? [comment]
      : ownThreadRoots(comment.replies, currentUserId)
  ))
}
