// Helpers de presentació compartits pels llistats (SubmissionRow, comentaris...).

export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}

const units = [
  ['year', 365 * 24 * 60 * 60],
  ['month', 30 * 24 * 60 * 60],
  ['day', 24 * 60 * 60],
  ['hour', 60 * 60],
  ['minute', 60],
]

// Temps relatiu a l'estil de Hacker News: "5 minutes ago", "1 day ago".
export function timeAgo(date, now = new Date()) {
  const seconds = Math.floor((now - new Date(date)) / 1000)

  for (const [unit, size] of units) {
    if (seconds >= size) return `${pluralize(Math.floor(seconds / size), unit)} ago`
  }
  return 'just now'
}

export function commentsLabel(count) {
  return count === 0 ? 'discuss' : pluralize(count, 'comment')
}