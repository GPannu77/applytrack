// Keep all HTTP details in one place so components only work with application data.
async function request(path, { method = 'GET', body } = {}) {
  const options = { method, headers: {} }
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(path, options)
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?')
  }

  if (response.status === 204) return null

  // Proxy failures may be plain text, so parse defensively and use a safe fallback.
  let data = null
  try {
    data = await response.json()
  } catch {
    if (response.ok) throw new Error('The server returned an invalid response.')
  }

  if (!response.ok) {
    const error = new Error(data?.error || `Something went wrong (status ${response.status})`)
    error.status = response.status
    error.fields = data?.fields && typeof data.fields === 'object' ? data.fields : null
    throw error
  }

  return data
}

export function getApplications() {
  return request('/api/applications')
}

export function getApplication(id) {
  return request(`/api/applications/${id}`)
}

export function createApplication(data) {
  return request('/api/applications', { method: 'POST', body: data })
}

export function updateApplication(id, data) {
  return request(`/api/applications/${id}`, { method: 'PUT', body: data })
}

export function deleteApplication(id) {
  return request(`/api/applications/${id}`, { method: 'DELETE' })
}
