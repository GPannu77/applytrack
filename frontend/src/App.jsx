import { useEffect, useState } from 'react'
import { getApplications } from './api.js'
import ApplicationTable from './components/ApplicationTable.jsx'

function App() {
  const [applications, setApplications] = useState([])
  const [status, setStatus] = useState('loading')
  const [errorMessage, setErrorMessage] = useState('')

  // Keep a reusable reload function for later create, update, and delete actions.
  async function loadApplications() {
    try {
      const records = await getApplications()
      setApplications(records)
      setErrorMessage('')
      setStatus('success')
    } catch (error) {
      setErrorMessage(error.message)
      setStatus('error')
    }
  }

  useEffect(() => {
    let ignore = false

    // Keep the initial request here so a cleaned-up StrictMode run cannot update state.
    getApplications()
      .then((records) => {
        if (!ignore) {
          setApplications(records)
          setErrorMessage('')
          setStatus('success')
        }
      })
      .catch((error) => {
        if (!ignore) {
          setErrorMessage(error.message)
          setStatus('error')
        }
      })

    return () => {
      ignore = true
    }
  }, [])

  async function tryAgain() {
    setStatus('loading')
    await loadApplications()
  }

  const countLabel = applications.length === 1
    ? '1 application'
    : `${applications.length} applications`

  return (
    <main className="container">
      <header className="page-header">
        <h1>ApplyTrack</h1>
        <p className="muted">Job application tracker</p>
      </header>

      <section className="card" aria-labelledby="applications-title">
        <div className="section-heading">
          <h2 id="applications-title">Applications</h2>
          {status === 'success' && <p className="muted count">{countLabel}</p>}
        </div>
        {status === 'loading' && <p className="message" role="status">Loading applications...</p>}
        {status === 'error' && (
          <div>
            <p className="message message-error" role="alert">{errorMessage}</p>
            <button type="button" onClick={tryAgain}>Try again</button>
          </div>
        )}
        {status === 'success' && applications.length === 0 && (
          <p className="message">No applications yet.</p>
        )}
        {status === 'success' && applications.length > 0 && (
          <ApplicationTable applications={applications} />
        )}
      </section>
    </main>
  )
}

export default App
