import SubmissionRow from './SubmissionRow.jsx'

// Llista numerada de submissions (portada, newest, ask, cerca...).
export default function SubmissionList({ submissions }) {
  return (
    <ol className="submission-list">
      {submissions.map((submission, index) => (
        <li key={submission.id}>
          <SubmissionRow submission={submission} rank={index + 1} />
        </li>
      ))}
    </ol>
  )
}