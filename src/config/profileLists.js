/*
 * Llistes del perfil d'un usuari: /users/:id/:list → GET /api/users/{id}/{list}.
 * La clau és el nom de la llista a la ruta i a l'API. Per a cada llista:
 *  - label: text de l'enllaç a ProfileNav, amb noms com els de Hacker News.
 *  - title: títol de la pàgina de la llista.
 *  - kind: 'submissions' o 'comments', segons l'esquema que retorna l'API.
 *  - private: només la pot veure el propietari del perfil; als altres l'API respon 403.
 */
export const profileLists = {
  submissions: { label: 'submissions', title: 'Submissions', kind: 'submissions' },
  comments: { label: 'comments', title: 'Comments', kind: 'comments' },
  favorites: { label: 'favorites', title: 'Favorite submissions', kind: 'submissions' },
  favorite_comments: { label: 'favorite comments', title: 'Favorite comments', kind: 'comments' },
  upvoted: { label: 'upvoted', title: 'Upvoted submissions', kind: 'submissions', private: true },
  upvoted_comments: { label: 'upvoted comments', title: 'Upvoted comments', kind: 'comments', private: true },
  hidden: { label: 'hidden', title: 'Hidden submissions', kind: 'submissions', private: true },
}
