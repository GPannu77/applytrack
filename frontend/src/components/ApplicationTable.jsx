import { formatDate } from '../utils/dates.js'
import StatusBadge from './StatusBadge.jsx'

function displayValue(value) {
  return value ? value : '—'
}

function ApplicationTable({ applications }) {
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
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => {
            const safeJobUrl = /^https?:\/\//.test(application.job_url || '')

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
                <td><StatusBadge status={application.status} /></td>
                <td>{formatDate(application.follow_up_date)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default ApplicationTable
