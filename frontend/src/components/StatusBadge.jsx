const statusClasses = {
  Applied: 'badge-applied',
  Interview: 'badge-interview',
  Offer: 'badge-offer',
  Rejected: 'badge-rejected',
}

function StatusBadge({ status }) {
  const className = statusClasses[status] || 'badge-unknown'

  return <span className={`badge ${className}`}>{status || '—'}</span>
}

export default StatusBadge
