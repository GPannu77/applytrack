import { formatDate } from '../utils/dates.js'
import FollowUpBadge from './FollowUpBadge.jsx'
import StatusSelect from './StatusSelect.jsx'

function displayValue(value) {
  return value ? value : '—'
}

function currentLocalDate() {
  return new Date()
}

function ApplicationTable({ applications, onEdit, onDelete, onStatusChange }) {
  // Every row should use the same local date, even if midnight occurs during rendering.
  const today = currentLocalDate()

  return (
    <div className="table-scroll">
      {/* Phone styles change table display values, so explicit roles preserve table semantics. */}
      <table role="table">
        <caption className="visually-hidden">Job applications</caption>
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">Company</th>
            <th scope="col" role="columnheader">Job title</th>
            <th scope="col" role="columnheader">Location</th>
            <th scope="col" role="columnheader">Applied</th>
            <th scope="col" role="columnheader">Status</th>
            <th scope="col" role="columnheader">Follow-up</th>
            <th scope="col" role="columnheader">Actions</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {applications.map((application) => {
            const safeJobUrl = /^https?:\/\//i.test(application.job_url || '')
            const editLabel = `Edit ${application.company_name}, ${application.job_title}`
            const deleteLabel = `Delete ${application.company_name}, ${application.job_title}`

            return (
              <tr key={application.id} role="row">
                <td className="cell-company" role="cell">{displayValue(application.company_name)}</td>
                <td className="cell-title" role="cell">
                  {safeJobUrl ? (
                    <a href={application.job_url} target="_blank" rel="noopener noreferrer">
                      {displayValue(application.job_title)}
                    </a>
                  ) : displayValue(application.job_title)}
                </td>
                <td data-label="Location" role="cell"><span className="cell-value">{displayValue(application.location)}</span></td>
                <td data-label="Applied" role="cell"><span className="cell-value">{formatDate(application.application_date)}</span></td>
                <td data-label="Status" role="cell"><span className="cell-value"><StatusSelect application={application} onChange={onStatusChange} /></span></td>
                <td data-label="Follow-up" role="cell">
                  <span className="cell-value">
                    {formatDate(application.follow_up_date)}
                    <FollowUpBadge application={application} today={today} />
                  </span>
                </td>
                <td className="cell-actions" role="cell">
                  <div className="row-actions">
                    <button className="btn btn-secondary btn-small" type="button"
                      aria-label={editLabel} onClick={() => onEdit(application)}>
                      Edit
                    </button>
                    <button className="btn btn-danger-quiet btn-small" type="button"
                      aria-label={deleteLabel} onClick={() => onDelete(application)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default ApplicationTable
