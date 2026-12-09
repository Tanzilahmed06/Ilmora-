async function request<T>(resource: string, method: 'GET' | 'PUT', body?: unknown): Promise<T> {
  const response = await fetch(`/api/${resource}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (response.status === 401) window.dispatchEvent(new Event('ilmora:session-expired'))
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: unknown } | null
    throw new Error(typeof body?.error === 'string' ? body.error : `Request failed (${response.status})`)
  }

  return response.json() as Promise<T>
}

export const listRecords = <T>(resource: string): Promise<T[]> => request<T[]>(resource, 'GET')
export const saveRecords = <T>(resource: string, records: T | T[]): Promise<T[]> => request<T[]>(resource, 'PUT', records)
