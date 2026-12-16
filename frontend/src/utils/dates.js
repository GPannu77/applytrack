// Format calendar dates from local parts so they do not shift across time zones.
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

// Avoid toISOString here because its UTC date can be tomorrow in North America.
export function todayIso() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
