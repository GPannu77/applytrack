import { useState } from 'react'
import { STATUSES } from '../constants.js'

const statusClassNames = {
  Applied: 'status-select-applied',
  Interview: 'status-select-interview',
  Offer: 'status-select-offer',
  Rejected: 'status-select-rejected',
}

function StatusSelect({ application, onChange }) {
  const [pendingStatus, setPendingStatus] = useState(null)
  const className = statusClassNames[application.status] || 'status-select-unknown'

  async function handleChange(event) {
    const newStatus = event.target.value
    if (newStatus === application.status) return

    setPendingStatus(newStatus)
    try {
      // The parent handles API errors and reports them without throwing back to this control.
      await onChange(application, newStatus)
    } finally {
      setPendingStatus(null)
    }
  }

  return (
    <select
      className={`status-select ${className}`}
      aria-label={`Status for ${application.company_name}, ${application.job_title}`}
      value={pendingStatus ?? application.status}
      onChange={handleChange}
      disabled={pendingStatus !== null}
    >
      {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
    </select>
  )
}

export default StatusSelect
