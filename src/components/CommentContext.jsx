import { Link, useLocation } from 'react-router'
import './CommentContext.css'

/*
 * Enllaços de context d'un comentari: "View post" (la seva submission) i, si és una resposta,
 * "Parent comment". Es mostra sobre el comentari al detall de comentari (#109) i a cada fil de
 * /threads (#123).
 * Ús: <CommentContext comment={comment} />
 */
export default function CommentContext({ comment }) {
  const location = useLocation()
  const from = `${location.pathname}${location.search}${location.hash}`

  return (
    <nav className="comment-context" aria-label="Comment context">
      <Link to={`/submissions/${comment.submission_id}`} state={{ from }}>View post</Link>
      {comment.parent_id && (
        <span>
          <span className="comment-separator" aria-hidden="true">|</span>
          <Link to={`/comments/${comment.parent_id}`}>Parent comment</Link>
        </span>
      )}
    </nav>
  )
}
