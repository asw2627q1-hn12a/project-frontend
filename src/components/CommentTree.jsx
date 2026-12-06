import CommentItem from './CommentItem.jsx'
import './CommentTree.css'

/*
 * Arbre de comentaris tal com el retorna l'API (esquema CommentTree): cada comentari amb les seves
 * respostes a replies, recursivament i en l'ordre de l'API (els més antics primer).
 * Ús: <CommentTree comments={submission.comments} />
 * Un comentari eliminat manté el seu lloc i les seves respostes.
 * renderFavorite i renderActions són opcionals: reben el comentari i retornen el contingut dels
 * espais favorite i actions de CommentItem (#111, #112, #130...).
 * renderAfter també és opcional: el que retorna es mostra sota el comentari i abans de les seves
 * respostes (p. ex. el formulari de resposta de la #111).
 * renderContent també és opcional: si retorna alguna cosa, es mostra en lloc del text del comentari
 * (p. ex. el formulari d'edició de la #112).
 */
export default function CommentTree({ comments, renderFavorite, renderActions, renderAfter, renderContent }) {
  return (
    <ul className="comment-tree">
      {comments.map((comment) => (
        <li key={comment.id}>
          <CommentItem
            comment={comment}
            favorite={renderFavorite?.(comment)}
            actions={renderActions?.(comment)}
            content={renderContent?.(comment)}
          />
          {renderAfter?.(comment)}
          {comment.replies?.length > 0 && (
            <CommentTree
              comments={comment.replies}
              renderFavorite={renderFavorite}
              renderActions={renderActions}
              renderAfter={renderAfter}
              renderContent={renderContent}
            />
          )}
        </li>
      ))}
    </ul>
  )
}
