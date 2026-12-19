import { useState } from 'react'
import Modal from './Modal.jsx'

function ConfirmDeleteDialog({ application, onConfirm, onCancel }) {
  const [deleting, setDeleting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleDelete() {
    if (deleting) return

    setDeleting(true)
    setErrorMessage('')
    try {
      await onConfirm()
    } catch (error) {
      setDeleting(false)
      setErrorMessage(error.message)
    }
  }

  return (
    <Modal title="Delete application?" onClose={onCancel} busy={deleting} size="sm">
      <div className="delete-content">
        <p>
          <strong>{application.company_name}</strong> — <strong>{application.job_title}</strong>
        </p>
        <p>This application will be permanently deleted. This cannot be undone.</p>
        {errorMessage && <p className="form-error" role="alert">{errorMessage}</p>}
        <footer className="delete-footer">
          <button className="btn btn-secondary" type="button" onClick={onCancel} disabled={deleting}>
            Cancel
          </button>
          <button className="btn btn-danger" type="button" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </footer>
      </div>
    </Modal>
  )
}

export default ConfirmDeleteDialog
