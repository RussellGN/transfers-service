import { queryOptions } from '@tanstack/react-query'
import { api } from './api'
import type { TransferStatus } from './api'

export const customersQuery = queryOptions({
  queryKey: ['customers'],
  queryFn: ({ signal }) => api.customers(signal),
})

export const recipientsQuery = (customerId: number) => queryOptions({
  queryKey: ['recipients', customerId],
  queryFn: ({ signal }) => api.recipients(customerId, signal),
  enabled: customerId > 0,
})

export const transferListKey = (customerId: number) => ['transfers', customerId]

export const transfersQuery = (customerId: number, status: TransferStatus | '') => queryOptions({
  queryKey: [...transferListKey(customerId), status],
  queryFn: ({ signal }) => api.transfers(customerId, status, signal),
  enabled: customerId > 0,
})

export const transferQuery = (id: number) => queryOptions({
  queryKey: ['transfer', id],
  queryFn: ({ signal }) => api.transfer(id, signal),
})
