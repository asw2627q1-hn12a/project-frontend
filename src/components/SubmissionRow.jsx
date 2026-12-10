import { Children } from 'react'
import { Link, useLocation } from 'react-router'
import { commentsLabel, pluralize, timeAgo } from '../utils/format.js'
import './SubmissionRow.css'

/*
 * Fila d'una submission tal com la retorna l'API (esquema Submission).
 * Ús: <SubmissionRow submission={s} rank={index + 1} />
 * Espais per a altres H.U, sense haver de modificar el component:
 *  - vote: control de vot a l'esquerra del títol (#84).
 *  - unvote: botó per retirar el vot a la línia de detalls.
 *  - favorite: estrella al costat del títol (#117).
 *  - actions: enllaços extra a la línia de detalls (hide, edit, delete...), separats amb "|".
 */
export default function SubmissionRow({ submission, rank, vote, unvote, favorite, actions, className = '' }) {
  const { id, title, url, domain, points, comments_count: commentsCount, created_at: createdAt, author } = submission
  const detailPath = `/submissions/${id}`
  const location = useLocation()
  const from = location.pathname === detailPath ? location.state?.from : `${location.pathname}${location.search}${location.hash}`

  return (
    <article className={`submission-row ${className}`.trim()}>
      {rank !== undefined && <span className="submission-rank">{rank}.</span>}
      <div className="submission-vote">{vote}</div>

      <div className="submission-body">
        <h2 className="submission-title-line">
          {url
            ? <a className="submission-title" href={url} target="_blank" rel="noopener noreferrer">{title}</a>
            : <Link className="submission-title" to={detailPath} state={{ from }}>{title}</Link>}
          {domain && <span className="submission-domain">({domain})</span>}
          {favorite}
        </h2>

        <p className="submission-meta">
          <span>{pluralize(points, 'point')}</span>
          {' by '}
          <Link to={`/users/${author.id}`}>{author.username}</Link>
          {' '}
          <Link to={detailPath} state={{ from }}>
            <time dateTime={createdAt} title={new Date(createdAt).toLocaleString()}>{timeAgo(createdAt)}</time>
          </Link>
          {unvote && (
            <span>
              <span className="submission-separator" aria-hidden="true">|</span>
              {unvote}
            </span>
          )}
          <span>
            <span className="submission-separator" aria-hidden="true">|</span>
            <Link to={detailPath} state={{ from }}>{commentsLabel(commentsCount)}</Link>
          </span>
          {Children.toArray(actions).map((action) => (
            <span key={action.key}>
              <span className="submission-separator" aria-hidden="true">|</span>
              {action}
            </span>
          ))}
        </p>
      </div>
    </article>
  )
}
