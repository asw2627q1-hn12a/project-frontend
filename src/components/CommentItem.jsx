import { Children, useState } from 'react'
import { Link } from 'react-router'
import { pluralize, timeAgo } from '../utils/format.js'
import VoteButton from './VoteButton.jsx'
import FavoriteButton from './FavoriteButton.jsx'
import './CommentTree.css'

/*
 * Un comentari tal com el retorna l'API (esquema Comment), sense les respostes.
 * Ús: <CommentItem comment={c} />. Per mostrar un comentari amb les respostes, CommentTree.
 * Inclou el vot (#105): l'estat del vot es copia de les props només en muntar el component,
 * com a VotableSubmissionRow.
 * Un comentari eliminat manté el seu lloc: mostra "[deleted]" i el temps, sense text, autor ni vot.
 * Espais per a altres H.U, sense haver de modificar el component:
 *  - favorite: estrella a la línia de detalls (#130).
 *  - actions: enllaços extra a la línia de detalls (reply, edit, delete...), separats amb "|".
 *  - content: si té valor, es mostra en lloc del text (p. ex. el formulari d'edició de la #112).
 */
export default function CommentItem({ comment, favorite, actions, content }) {
  const { id, body, deleted, author, created_at: createdAt } = comment
  const [voteState, setVoteState] = useState({ voted: comment.voted, points: comment.points })
  const [favorited, setFavorited] = useState(Boolean(comment.favorited))
  const favoriteControl = favorite ?? <FavoriteButton resource={{ ...comment, favorited }} resourceType="comment" onFavoriteChange={setFavorited} />
  const time = (
    <Link to={`/comments/${id}`}>
      <time dateTime={createdAt} title={new Date(createdAt).toLocaleString()}>{timeAgo(createdAt)}</time>
    </Link>
  )

  if (deleted) {
    return (
      <article className="comment comment-deleted">
        <div className="comment-vote" />
        <p className="comment-meta">[deleted] {time}{favoriteControl}</p>
      </article>
    )
  }

  return (
    <VoteButton
      resourceType="comment"
      resourceId={id}
      voted={voteState.voted}
      points={voteState.points}
      author={author}
      onVoteStateChange={setVoteState}
      renderControls={({ vote, unvote }) => (
        <article className="comment">
          <div className="comment-vote">{vote}</div>
          <div className="comment-content">
            <p className="comment-meta">
              <span>{pluralize(voteState.points, 'point')}</span>
              {' by '}
              <Link to={`/users/${author.id}`}>{author.username}</Link>
              {' '}
              {time}
              {unvote && (
                <span>
                  <span className="comment-separator" aria-hidden="true">|</span>
                  {unvote}
                </span>
              )}
              {favoriteControl}
              {Children.toArray(actions).map((action) => (
                <span key={action.key}>
                  <span className="comment-separator" aria-hidden="true">|</span>
                  {action}
                </span>
              ))}
            </p>
            {content || <p className="comment-text">{body}</p>}
          </div>
        </article>
      )}
    />
  )
}
