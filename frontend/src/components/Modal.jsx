import { useEffect, useId, useRef } from 'react'

function Modal({ title, onClose, children, busy = false }) {
  const dialogRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    // StrictMode may run this effect twice, and showModal only works while closed.
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  function handleCancel(event) {
    if (busy) event.preventDefault()
    // Otherwise the native close event calls onClose after Escape closes the dialog.
  }

  function handleDialogClick(event) {
    if (event.target === event.currentTarget && !busy) onClose()
  }

  return (
    <dialog ref={dialogRef} className="modal" aria-labelledby={titleId}
      onCancel={handleCancel} onClose={onClose} onClick={handleDialogClick}>
      <div className="modal-content">
        <header className="modal-header">
          <h2 id={titleId}>{title}</h2>
          <button className="btn btn-secondary close-button" type="button" aria-label="Close"
            onClick={() => { if (!busy) onClose() }} disabled={busy}>
            ×
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

export default Modal
