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
 * GET /api/threads no fa començar cap fil amb un comentari propi esborrat, així que si s'esborra
 * el comentari que encapçala un fil, es treu el fil sencer. Si s'esborra una resposta, es fa com a
 * removeComment, mantenint sempre el comentari de cada fil.
 * (En recarregar, una resposta pròpia d'aquell fil passaria a encapçalar-ne un de nou.)
 */
export function removeFromThreads(threads, id) {
  return threads.some((thread) => thread.id === id)
    ? threads.filter((thread) => thread.id !== id)
    : removeComment(threads, id, { keepRoots: true })
}
