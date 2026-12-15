// Build a local date from its parts because parsing an ISO string as UTC can
// display the previous calendar day in North American time zones.
export function formatDate(isoDate) {
  if (!isoDate) return '—'

  const [year, month, day] = isoDate.split('-').map(Number)
  const localDate = new Date(year, month - 1, day)
  return localDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
