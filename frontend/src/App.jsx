import { useEffect, useState } from 'react'
import {
  createApplication,
  deleteApplication,
  getDashboard,
  getApplications,
  updateApplication,
  updateApplicationStatus,
} from './api.js'
import ApplicationForm from './components/ApplicationForm.jsx'
import ApplicationTable from './components/ApplicationTable.jsx'
import ConfirmDeleteDialog from './components/ConfirmDeleteDialog.jsx'
import DashboardCards from './components/DashboardCards.jsx'
import Filters from './components/Filters.jsx'
import Logo from './components/Logo.jsx'
import Modal from './components/Modal.jsx'

function App() {
  const [applications, setApplications] = useState([])
  const [status, setStatus] = useState('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [modal, setModal] = useState(null)
  const [modalBusy, setModalBusy] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [sort, setSort] = useState('newest')
  const [reloadKey, setReloadKey] = useState(0)
  const [notice, setNotice] = useState('')
  const [stats, setStats] = useState(null)
  const [statsError, setStatsError] = useState('')

  useEffect(() => {
    const timeoutId = setTimeout(() => setSearch(searchText.trim()), 300)
    return () => clearTimeout(timeoutId)
  }, [searchText])

  useEffect(() => {
    let ignore = false

    getApplications({ search, status: statusFilter, sort })
      .then((records) => {
        // Ignore older responses so slower requests cannot replace results for current controls.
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
  }, [search, statusFilter, sort, reloadKey])

  useEffect(() => {
    let ignore = false

    getDashboard()
      .then((data) => {
        if (!ignore) {
          setStats(data)
          setStatsError('')
        }
      })
      .catch((error) => {
        if (!ignore) {
          setStats(null)
          setStatsError(error.message)
        }
      })

    return () => {
      ignore = true
    }
  }, [reloadKey])

  function refreshList() {
    setReloadKey((key) => key + 1)
  }

  function tryAgain() {
    setStatus('loading')
    refreshList()
  }

  async function handleSave(data) {
    const adding = modal?.mode === 'add'
    try {
      if (adding) {
        await createApplication(data)
      } else {
        await updateApplication(modal.application.id, data)
      }
    } catch (error) {
      if (!adding && error.status === 404) refreshList()
      throw error
    }

    setModal(null)
    setModalBusy(false)
    setNotice('')
    if (adding) {
      setSearchText('')
      setSearch('')
      setStatusFilter('')
    }
    refreshList()
  }

  async function handleDelete(application) {
    try {
      await deleteApplication(application.id)
    } catch (error) {
      // Treat 404 as success because the row is already gone from the server.
      if (error.status !== 404) throw error
    }

    setModal(null)
    setNotice('')
    refreshList()
  }

  async function handleStatusChange(application, newStatus) {
    try {
      const updated = await updateApplicationStatus(application.id, newStatus)
      setApplications((current) => current.map((row) => row.id === updated.id ? updated : row))
      setNotice('')
      refreshList()
    } catch (error) {
      if (error.status === 404) {
        setNotice(`"${application.company_name}" no longer exists. The list has been refreshed.`)
        refreshList()
      } else {
        setNotice(`Could not update the status for ${application.company_name}: ${error.message}`)
      }
    }
  }

  function clearFilters() {
    setSearchText('')
    setSearch('')
    setStatusFilter('')
  }

  const filtersActive = search !== '' || statusFilter !== ''
  const canClear = searchText.trim() !== '' || statusFilter !== ''
  const countLabel = applications.length === 1 ? '1' : applications.length
  const countText = filtersActive
    ? `${countLabel} matching ${applications.length === 1 ? 'application' : 'applications'}`
    : `${countLabel} ${applications.length === 1 ? 'application' : 'applications'}`
  const modalTitle = modal?.mode === 'edit' ? 'Edit application' : 'Add application'
  const modalKey = modal?.mode === 'edit' ? `edit-${modal.application.id}` : 'add'

  return (
    <>
      <header className="app-header">
        <div className="container app-header-inner">
          <Logo />
          <h1>ApplyTrack</h1>
          <span className="app-tagline">Job application tracker</span>
        </div>
      </header>
      <main className="container">

      <DashboardCards stats={stats} error={statsError} onRetry={refreshList} />

      <section className="card" aria-labelledby="applications-title">
        <div className="section-heading">
          <div className="section-title-group">
            <h2 id="applications-title">Applications</h2>
            {status === 'success' && <p className="muted count" role="status">{countText}</p>}
          </div>
          <button className="btn btn-primary" type="button"
            onClick={() => { setModalBusy(false); setModal({ mode: 'add' }) }}>
            Add application
          </button>
        </div>

        <Filters
          searchText={searchText}
          onSearchTextChange={setSearchText}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          sort={sort}
          onSortChange={setSort}
          canClear={canClear}
          onClear={clearFilters}
        />

        {notice && (
          <div className="notice" role="alert">
            <span>{notice}</span>
            <button className="btn btn-danger-quiet btn-small" type="button" onClick={() => setNotice('')}>
              Dismiss
            </button>
          </div>
        )}

        {status === 'loading' && <p className="message" role="status">Loading applications...</p>}
        {status === 'error' && (
          <div>
            <p className="message message-error" role="alert">{errorMessage}</p>
            <button className="btn btn-primary" type="button" onClick={tryAgain}>Try again</button>
          </div>
        )}
        {status === 'success' && applications.length === 0 && (
          filtersActive ? (
            <div className="empty-state">
              <p>No applications match your search or filter.</p>
              <button className="btn btn-secondary btn-small" type="button" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          ) : <p className="message">No applications yet.</p>
        )}
        {status === 'success' && applications.length > 0 && (
          <ApplicationTable applications={applications}
            onEdit={(application) => { setModalBusy(false); setModal({ mode: 'edit', application }) }}
            onDelete={(application) => setModal({ mode: 'delete', application })}
            onStatusChange={handleStatusChange} />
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
    </>
  )
}

export default App
