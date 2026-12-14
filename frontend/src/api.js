// Keep backend requests here so the rest of the UI does not need to know its URL.
export async function getHealth() {
  const response = await fetch('/api/health')
  // Parse JSON for both successful responses and API errors such as HTTP 503.
  const data = await response.json()

  return { ok: response.ok, data }
}
