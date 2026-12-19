import { useEffect, useId, useRef, useState } from 'react'

function Modal({ title, onClose, children, busy = false, size = 'md' }) {
  const dialogRef = useRef(null)
  const titleId = useId()
  // Remember the opener before showModal moves focus into the dialog.
  const [previousFocus] = useState(() => document.activeElement)

  useEffect(() => {
    const dialog = dialogRef.current
    // StrictMode may run this effect twice, and showModal only works while closed.
    if (dialog && !dialog.open) dialog.showModal()
    return () => {
      // StrictMode also runs a cleanup while the dialog is still mounted. Restore
      // focus only after the real removal, when the opener is no longer inert.
      queueMicrotask(() => {
        if (dialog && !dialog.isConnected && previousFocus instanceof HTMLElement && previousFocus.isConnected) {
          previousFocus.focus()
        }
      })
    }
  }, [previousFocus])

  function handleCancel(event) {
    if (busy) event.preventDefault()
    // Otherwise the native close event calls onClose after Escape closes the dialog.
  }

  function handleDialogClick(event) {
    if (event.target === event.currentTarget && !busy) onClose()
  }

  return (
    <dialog ref={dialogRef} className={size === 'sm' ? 'modal modal-sm' : 'modal'} aria-labelledby={titleId}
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
