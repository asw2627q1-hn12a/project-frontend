/*
 * Acció oberta en un fil de comentaris (CommentThread): { id, action } o null.
 * closeAction retorna el nou estat quan acaba l'acció action del comentari id: la tanca només si
 * encara és l'oberta. Si mentrestant se n'ha obert una altra, la deixa oberta.
 */
export function closeAction(open, id, action) {
  return open?.id === id && open.action === action ? null : open
}
