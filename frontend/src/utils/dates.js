import { DUE_SOON_DAYS, FOLLOW_UP_STATUSES } from '../constants.js'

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

export function daysUntil(isoDate, today = new Date()) {
  if (typeof isoDate !== 'string' || isoDate.length !== 10) return null
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
  if (!parts) return null

  const [, yearText, monthText, dayText] = parts
  const [year, month, day] = [yearText, monthText, dayText].map(Number)
  const target = new Date(Date.UTC(year, month - 1, day))
  // Date.UTC treats years 0 through 99 as 1900 through 1999.
  if (year < 100) target.setUTCFullYear(year, month - 1, day)
  if (target.getUTCFullYear() !== year || target.getUTCMonth() !== month - 1 || target.getUTCDate() !== day) {
    return null
  }

  // Local midnights can be 23 or 25 hours apart when clocks change. Using UTC
  // for the local calendar parts gives each calendar day the same length.
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.round((target.getTime() - todayUtc) / 86400000)
}

export function getFollowUpState(application, today = new Date()) {
  if (!FOLLOW_UP_STATUSES.includes(application.status)) return null
  const days = daysUntil(application.follow_up_date, today)
  if (days === null || days > DUE_SOON_DAYS) return null
  return { state: days < 0 ? 'overdue' : 'soon', days }
}
