import { useEffect, useState } from 'react'
import { createApplication, deleteApplication, getApplications, updateApplication } from './api.js'
import ApplicationForm from './components/ApplicationForm.jsx'
import ApplicationTable from './components/ApplicationTable.jsx'
import ConfirmDeleteDialog from './components/ConfirmDeleteDialog.jsx'
import Modal from './components/Modal.jsx'

function App() {
  const [applications, setApplications] = useState([])
  const [status, setStatus] = useState('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [modal, setModal] = useState(null)
  const [modalBusy, setModalBusy] = useState(false)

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

  // Quiet refresh keeps the current table visible while the server returns new rows.
  async function refreshApplications() {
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

  async function handleSave(data) {
    const editing = modal?.mode === 'edit'
    try {
      if (editing) {
        await updateApplication(modal.application.id, data)
      } else {
        await createApplication(data)
      }
    } catch (error) {
      if (editing && error.status === 404) void refreshApplications()
      throw error
    }

    setModal(null)
    setModalBusy(false)
    await refreshApplications()
  }

  async function handleDelete(application) {
    try {
      await deleteApplication(application.id)
    } catch (error) {
      // A 404 means it was already deleted, which is the outcome we wanted.
      if (error.status !== 404) throw error
    }

    setModal(null)
    await refreshApplications()
  }

  const countLabel = applications.length === 1
    ? '1 application'
    : `${applications.length} applications`
  const modalTitle = modal?.mode === 'edit' ? 'Edit application' : 'Add application'
  const modalKey = modal?.mode === 'edit' ? `edit-${modal.application.id}` : 'add'

  return (
    <main className="container">
      <header className="page-header">
        <h1>ApplyTrack</h1>
        <p className="muted">Job application tracker</p>
      </header>

      <section className="card" aria-labelledby="applications-title">
        <div className="section-heading">
          <div className="section-title-group">
            <h2 id="applications-title">Applications</h2>
            {status === 'success' && <p className="muted count">{countLabel}</p>}
          </div>
          <button className="btn btn-primary" type="button"
            onClick={() => { setModalBusy(false); setModal({ mode: 'add' }) }}>
            Add application
          </button>
        </div>
        {status === 'loading' && <p className="message" role="status">Loading applications...</p>}
        {status === 'error' && (
          <div>
            <p className="message message-error" role="alert">{errorMessage}</p>
            <button className="btn btn-primary" type="button" onClick={tryAgain}>Try again</button>
          </div>
        )}
        {status === 'success' && applications.length === 0 && (
          <p className="message">No applications yet.</p>
        )}
        {status === 'success' && applications.length > 0 && (
          <ApplicationTable applications={applications}
            onEdit={(application) => { setModalBusy(false); setModal({ mode: 'edit', application }) }}
            onDelete={(application) => setModal({ mode: 'delete', application })} />
        )}
      </section>

      {modal?.mode === 'delete' && (
        <ConfirmDeleteDialog key={`delete-${modal.application.id}`}
          application={modal.application}
          onConfirm={() => handleDelete(modal.application)}
          onCancel={() => setModal(null)} />
      )}
      {(modal?.mode === 'add' || modal?.mode === 'edit') && (
        <Modal key={modalKey} title={modalTitle} busy={modalBusy}
          onClose={() => { if (!modalBusy) { setModal(null); setModalBusy(false) } }}>
          <ApplicationForm application={modal.mode === 'edit' ? modal.application : null}
            onSubmit={handleSave}
            onCancel={() => { setModal(null); setModalBusy(false) }}
            onBusyChange={setModalBusy} />
        </Modal>
      )}
    </main>
  )
}

export default App
