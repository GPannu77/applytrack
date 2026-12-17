import StatusBreakdownBar from './StatusBreakdownBar.jsx'

const statCards = [
  { label: 'Total applications', key: 'total', accent: 'total' },
  { label: 'Interviews', key: 'Interview', accent: 'interview' },
  { label: 'Offers', key: 'Offer', accent: 'offer' },
  { label: 'Rejections', key: 'Rejected', accent: 'rejected' },
]

function DashboardCards({ stats, error, onRetry }) {
  const showValues = Boolean(stats) && !error

  return (
    <section className="dashboard-section" aria-labelledby="dashboard-title">
      <h2 id="dashboard-title">Dashboard</h2>
      <div className="stat-card-grid">
        {statCards.map((card) => {
          const value = card.key === 'total'
            ? stats?.total
            : stats?.by_status?.[card.key]
          return (
            <article key={card.key} className={`stat-card stat-card-${card.accent}`}>
              <p className="stat-label">{card.label}</p>
              <p className="stat-value">{showValues ? value : '—'}</p>
            </article>
          )
        })}
      </div>

      {error ? (
        <div className="dashboard-error" role="alert">
          <span>{error}</span>
          <button className="btn btn-secondary btn-small" type="button" onClick={onRetry}>
            Retry
          </button>
        </div>
      ) : stats ? (
        <StatusBreakdownBar counts={stats.by_status} total={stats.total} />
      ) : (
        <p className="dashboard-loading" role="status">Loading...</p>
      )}
    </section>
  )
}

export default DashboardCards
