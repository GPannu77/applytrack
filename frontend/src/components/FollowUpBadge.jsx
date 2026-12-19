import { formatDate, getFollowUpState } from '../utils/dates.js'

function FollowUpBadge({ application, today }) {
  const followUp = getFollowUpState(application, today)
  if (!followUp) return null

  const { state, days } = followUp
  const overdue = state === 'overdue'
  const dayCount = Math.abs(days)
  let detail
  if (overdue) {
    detail = `${dayCount} ${dayCount === 1 ? 'day' : 'days'} ago`
  } else if (days === 0) {
    detail = 'Today'
  } else if (days === 1) {
    detail = 'Tomorrow'
  } else {
    detail = `In ${days} days`
  }

  const title = `Follow-up ${overdue ? 'was due' : 'due'} ${formatDate(application.follow_up_date)}`
  return (
    <span className="followup-indicator" title={title}>
      <span className={`followup-badge followup-${state}`}>{overdue ? 'Overdue' : 'Due soon'}</span>
      <span className="followup-detail">{detail}</span>
    </span>
  )
}

export default FollowUpBadge
