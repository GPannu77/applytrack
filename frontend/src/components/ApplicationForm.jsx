import { useEffect, useId, useRef, useState } from 'react'
import { STATUSES } from '../constants.js'
import { todayIso } from '../utils/dates.js'

const emptyApplication = () => ({
  company_name: '', job_title: '', location: '', job_url: '',
  application_date: todayIso(), status: 'Applied', follow_up_date: '', notes: '',
})

function formValues(application) {
  if (!application) return emptyApplication()
  return {
    company_name: application.company_name ?? '',
    job_title: application.job_title ?? '',
    location: application.location ?? '',
    job_url: application.job_url ?? '',
    application_date: application.application_date ?? '',
    status: application.status ?? 'Applied',
    follow_up_date: application.follow_up_date ?? '',
    notes: application.notes ?? '',
  }
}

// Keep this order in sync with the fields below for keyboard navigation.
const fieldOrder = ['company_name', 'job_title', 'location', 'job_url', 'application_date', 'follow_up_date', 'status', 'notes']

function ApplicationForm({ application, onSubmit, onCancel, onBusyChange }) {
  const [values, setValues] = useState(() => formValues(application))
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const idPrefix = useId()
  const formRef = useRef(null)
  const focusPending = useRef(false)

  useEffect(() => {
    // Wait until errors are rendered and inputs are enabled before moving focus.
    if (!focusPending.current || saving) return
    focusPending.current = false
    const firstInvalid = fieldOrder.find((name) => fieldErrors[name])
    if (firstInvalid) formRef.current?.elements.namedItem(firstInvalid)?.focus()
  }, [fieldErrors, saving])

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (saving) return

    const requiredErrors = {}
    if (!values.company_name.trim()) requiredErrors.company_name = 'Company name is required'
    if (!values.job_title.trim()) requiredErrors.job_title = 'Job title is required'
    if (!values.application_date.trim()) requiredErrors.application_date = 'Application date is required'
    focusPending.current = Object.keys(requiredErrors).length > 0
    setFieldErrors(requiredErrors)
    setFormError('')
    if (Object.keys(requiredErrors).length > 0) return

    setSaving(true)
    onBusyChange(true)
    try {
      // Send every editable field because the backend treats PUT as full replacement.
      await onSubmit({ ...values })
    } catch (error) {
      setSaving(false)
      onBusyChange(false)
      if (error.fields && typeof error.fields === 'object' && !Array.isArray(error.fields)) {
        focusPending.current = true
        setFieldErrors(error.fields)
        setFormError('Please fix the highlighted fields.')
      } else {
        setFormError(error.message)
      }
    }
  }

  function fieldProps(name) {
    const errorId = `${idPrefix}-${name}-error`
    return {
      id: `${idPrefix}-${name}`,
      name,
      value: values[name],
      onChange: updateField,
      'aria-invalid': fieldErrors[name] ? 'true' : undefined,
      'aria-describedby': fieldErrors[name] ? errorId : undefined,
    }
  }

  function fieldError(name) {
    return fieldErrors[name]
      ? <span className="field-error" id={`${idPrefix}-${name}-error`}>{fieldErrors[name]}</span>
      : null
  }

  return (
    <form ref={formRef} className="application-form" noValidate onSubmit={handleSubmit}>
      {formError && <p className="form-error" role="alert">{formError}</p>}
      <div className="form-field field-company">
        <label htmlFor={`${idPrefix}-company_name`}>Company <span aria-hidden="true">*</span></label>
        <input {...fieldProps('company_name')} type="text" maxLength={150} required autoFocus />
        {fieldError('company_name')}
      </div>
      <div className="form-field field-title">
        <label htmlFor={`${idPrefix}-job_title`}>Job title <span aria-hidden="true">*</span></label>
        <input {...fieldProps('job_title')} type="text" maxLength={150} required />
        {fieldError('job_title')}
      </div>
      <div className="form-field field-location">
        <label htmlFor={`${idPrefix}-location`}>Location</label>
        <input {...fieldProps('location')} type="text" maxLength={150} />
        {fieldError('location')}
      </div>
      <div className="form-field field-url">
        <label htmlFor={`${idPrefix}-job_url`}>Job posting URL</label>
        <input {...fieldProps('job_url')} type="text" inputMode="url" maxLength={2048} />
        {fieldError('job_url')}
      </div>
      <div className="form-field field-application-date">
        <label htmlFor={`${idPrefix}-application_date`}>Application date <span aria-hidden="true">*</span></label>
        <input {...fieldProps('application_date')} type="date" required />
        {fieldError('application_date')}
      </div>
      <div className="form-field field-follow-up-date">
        <label htmlFor={`${idPrefix}-follow_up_date`}>Follow-up date</label>
        <input {...fieldProps('follow_up_date')} type="date" />
        {fieldError('follow_up_date')}
      </div>
      <div className="form-field field-status">
        <label htmlFor={`${idPrefix}-status`}>Status</label>
        <select {...fieldProps('status')}>
          {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
        {fieldError('status')}
      </div>
      <div className="form-field field-notes">
        <label htmlFor={`${idPrefix}-notes`}>Notes</label>
        <textarea {...fieldProps('notes')} rows={4} maxLength={5000} />
        {fieldError('notes')}
      </div>
      <footer className="form-footer">
        <button className="btn btn-secondary" type="button" onClick={onCancel} disabled={saving}>Cancel</button>
        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving ? 'Saving...' : application ? 'Save changes' : 'Add application'}
        </button>
      </footer>
    </form>
  )
}

export default ApplicationForm
