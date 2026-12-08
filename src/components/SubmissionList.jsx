import SubmissionRow from './SubmissionRow.jsx'
import FavoriteButton from './FavoriteButton.jsx'

/*
 * Llista numerada de submissions (portada, newest, ask, cerca...).
 * renderVote, renderFavorite i renderActions són opcionals: reben la submission i retornen
 * el contingut dels espais vote, favorite i actions de SubmissionRow (#105, #106, #117...).
 */
export default function SubmissionList({ submissions, renderVote, renderFavorite, renderActions }) {
  return (
    <ol className="submission-list">
      {submissions.map((submission, index) => (
        <li key={submission.id}>
          <SubmissionRow
            submission={submission}
            rank={index + 1}
            vote={renderVote?.(submission)}
            favorite={renderFavorite ? renderFavorite(submission) : <FavoriteButton submission={submission} />}
            actions={renderActions?.(submission)}
          />
        </li>
      ))}
    </ol>
  )
}
