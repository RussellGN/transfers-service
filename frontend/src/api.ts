export const transferStatuses = ['PENDING', 'PAID', 'FAILED', 'CANCELLED'] as const
export type TransferStatus = (typeof transferStatuses)[number]

export const statusLabels: Record<TransferStatus, string> = {
  PENDING: 'Pending',
  PAID: 'Paid',
  FAILED: 'Failed',
  CANCELLED: 'Cancelled',
}

export type Customer = {
  id: number
  name: string
}

export type Recipient = Customer & {
  customerId: number
}

export type TransferInput = {
  customerId: number
  recipientId: number
  amount: string
}

export type Transfer = TransferInput & {
  id: number
  fee: string
  total: string
  status: TransferStatus
  createdAt: string
}

const baseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${baseUrl}${path}`, options)
  } catch (error) {
    if (options?.signal?.aborted) throw error
    throw new Error('Could not reach the transfers API.', { cause: error })
  }

  if (!response.ok) {
    const body: { detail?: unknown } | null = await response.json().catch(() => null)
    const message = typeof body?.detail === 'string'
      ? body.detail
      : `The API request failed (HTTP ${response.status}).`
    throw new ApiError(response.status, message)
  }

  return response.json() as Promise<T>
}

export const api = {
  health: (signal: AbortSignal) => request<{ status: 'ok' }>('/health', {
    signal: AbortSignal.any([signal, AbortSignal.timeout(5_000)]),
  }),
  customers: (signal: AbortSignal) => request<Customer[]>('/customers', { signal }),
  recipients: (customerId: number, signal: AbortSignal) =>
    request<Recipient[]>(`/customers/${customerId}/recipients`, { signal }),
  transfers: (customerId: number, status: TransferStatus | '', signal: AbortSignal) =>
    request<Transfer[]>(`/customers/${customerId}/transfers${status ? `?status=${status}` : ''}`, { signal }),
  transfer: (id: number, signal: AbortSignal) => request<Transfer>(`/transfers/${id}`, { signal }),
  createTransfer: (input: TransferInput) => request<Transfer>('/transfers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }),
  cancelTransfer: (id: number) => request<Transfer>(`/transfers/${id}/cancel`, { method: 'PATCH' }),
}
