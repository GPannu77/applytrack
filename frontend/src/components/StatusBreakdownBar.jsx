import { STATUSES } from '../constants.js'

const statusClasses = {
  Applied: 'status-applied',
  Interview: 'status-interview',
  Offer: 'status-offer',
  Rejected: 'status-rejected',
}

function StatusBreakdownBar({ counts, total }) {
  const ariaLabel = `Applications by status: ${STATUSES.map(
    (status) => `${status} ${counts[status]}`,
  ).join(', ')}`

  return (
    <div className="status-breakdown">
      {total === 0 ? (
        <div className="breakdown-bar breakdown-bar-empty" role="img" aria-label={ariaLabel} />
      ) : (
        <div className="breakdown-bar" role="img" aria-label={ariaLabel}>
          {STATUSES.map((status) => counts[status] > 0 && (
            <span
              key={status}
              className={`breakdown-segment ${statusClasses[status]}`}
              style={{ flexGrow: counts[status] }}
            />
          ))}
        </div>
      )}
      {total === 0 && <p className="breakdown-empty-text">No applications yet.</p>}
      <ul className="breakdown-legend">
        {STATUSES.map((status) => (
          <li key={status}>
            <span className={`legend-swatch ${statusClasses[status]}`} aria-hidden="true" />
            <span>{status}</span>
            <strong>{counts[status]}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default StatusBreakdownBar
