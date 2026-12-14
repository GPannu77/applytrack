import { useEffect, useState } from 'react'
import { getHealth } from './api.js'

function App() {
  const [health, setHealth] = useState({ state: 'loading' })

  // Start the first check without changing the initial loading state.
  useEffect(() => {
    let ignore = false

    // Only update this component if this effect instance is still active.
    getHealth()
      .then((result) => {
        if (!ignore) {
          setHealth({ state: result.ok ? 'success' : 'unavailable' })
        }
      })
      .catch(() => {
        if (!ignore) {
          setHealth({ state: 'offline' })
        }
      })

    // Ignore results from an old effect, including StrictMode's first dev run.
    return () => {
      ignore = true
    }
  }, [])

  async function checkAgain() {
    setHealth({ state: 'loading' })

    try {
      const result = await getHealth()
      setHealth({ state: result.ok ? 'success' : 'unavailable' })
    } catch {
      setHealth({ state: 'offline' })
    }
  }

  return (
    <main className="container">
      <header className="page-header">
        <h1>ApplyTrack</h1>
        <p className="muted">Job application tracker</p>
      </header>

      <section className="card" aria-labelledby="system-status-title">
        <h2 id="system-status-title">System status</h2>
        {health.state === 'loading' && (
          <p className="message" role="status">Checking connection...</p>
        )}
        {health.state === 'success' && (
          <p className="message message-success" role="status">
            API connected. Database connected.
          </p>
        )}
        {health.state === 'unavailable' && (
          <p className="message message-error" role="alert">
            API is running, but the database is unavailable.
          </p>
        )}
        {health.state === 'offline' && (
          <p className="message message-error" role="alert">
            Cannot reach the API. Is the Flask server running?
          </p>
        )}
        <button type="button" onClick={checkAgain} disabled={health.state === 'loading'}>
          Check again
        </button>
      </section>
    </main>
  )
}

export default App
