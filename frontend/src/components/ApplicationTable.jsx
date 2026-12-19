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
      <table>
        <thead>
          <tr>
            <th scope="col">Company</th>
            <th scope="col">Job title</th>
            <th scope="col">Location</th>
            <th scope="col">Applied</th>
            <th scope="col">Status</th>
            <th scope="col">Follow-up</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => {
            const safeJobUrl = /^https?:\/\//.test(application.job_url || '')
            const editLabel = `Edit ${application.company_name}, ${application.job_title}`
            const deleteLabel = `Delete ${application.company_name}, ${application.job_title}`

            return (
              <tr key={application.id}>
                <td>{displayValue(application.company_name)}</td>
                <td>
                  {safeJobUrl ? (
                    <a href={application.job_url} target="_blank" rel="noopener noreferrer">
                      {displayValue(application.job_title)}
                    </a>
                  ) : displayValue(application.job_title)}
                </td>
                <td>{displayValue(application.location)}</td>
                <td>{formatDate(application.application_date)}</td>
                <td><StatusSelect application={application} onChange={onStatusChange} /></td>
                <td>
                  {formatDate(application.follow_up_date)}
                  <FollowUpBadge application={application} today={today} />
                </td>
                <td className="actions-cell">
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
