import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { api, ApiError } from './api'
import { formatDate, formatUsd } from './format'
import Modal from './Modal'
import { customersQuery, recipientsQuery, transferListKey, transferQuery } from './queries'
import StatusBadge from './StatusBadge'

type Props = {
  id: number
  onDismiss: () => void
  onCancelled: (id: number) => void
}

export default function TransferDetails({ id, onDismiss, onCancelled }: Props) {
  const [confirming, setConfirming] = useState(false)
  const queryClient = useQueryClient()
  const detail = useQuery(transferQuery(id))
  const transfer = detail.data
  const customers = useQuery(customersQuery)
  const recipients = useQuery(recipientsQuery(transfer?.customerId ?? 0))
  const cancel = useMutation({
    mutationFn: api.cancelTransfer,
    onSuccess: (updated) => {
      queryClient.setQueryData(transferQuery(id).queryKey, updated)
      void queryClient.invalidateQueries({ queryKey: transferListKey(updated.customerId) })
      setConfirming(false)
      onCancelled(id)
    },
    onError: (error) => {
      if (error instanceof ApiError && [404, 409].includes(error.status)) {
        void queryClient.invalidateQueries({ queryKey: transferQuery(id).queryKey })
        if (transfer) void queryClient.invalidateQueries({ queryKey: transferListKey(transfer.customerId) })
      }
    },
  })

  function dismiss() {
    if (confirming) {
      setConfirming(false)
      cancel.reset()
    } else {
      onDismiss()
    }
  }

  const fields = transfer && [
    ['Customer', customers.data?.find((customer) => customer.id === transfer.customerId)?.name ?? `Customer #${transfer.customerId}`],
    ['Recipient', recipients.data?.find((recipient) => recipient.id === transfer.recipientId)?.name ?? `Recipient #${transfer.recipientId}`],
    ['Created', formatDate(transfer.createdAt)],
    ['Amount (USD)', formatUsd(transfer.amount)],
    ['Fee (USD)', formatUsd(transfer.fee)],
    ['Total (USD)', formatUsd(transfer.total)],
  ]

  return (
    <Modal title={confirming ? 'Cancel transfer?' : `Transfer #${id}`} onDismiss={dismiss} busy={cancel.isPending}>
      {confirming ? (
        <>
          <div className="space-y-3 p-5 text-sm sm:px-6">
            <p>This will cancel transfer #{id}. The transfer will remain in the customer’s history.</p>
            {cancel.isError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{cancel.error.message}</p>}
          </div>
          <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-4 sm:px-6">
            <button type="button" className="button button-secondary" onClick={dismiss} disabled={cancel.isPending}>Back</button>
            <button
              type="button"
              className="button button-danger"
              disabled={cancel.isPending || detail.isError || transfer?.status !== 'PENDING'}
              onClick={() => cancel.mutate(id)}
            >
              {cancel.isPending ? 'Cancelling…' : 'Confirm cancellation'}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="p-5 text-sm sm:px-6">
            {detail.isPending && <p role="status" className="text-muted">Loading transfer…</p>}
            {detail.isError && (
              <p role="alert" className="text-red-800">
                Could not load transfer. {detail.error.message}{' '}
                <button type="button" className="font-semibold underline" onClick={() => void detail.refetch()}>Retry</button>
              </p>
            )}
            {transfer && fields && (
              <>
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-medium text-muted">Status</span>
                  <StatusBadge status={transfer.status} />
                </div>
                <dl className="divide-y divide-line rounded-lg border border-line px-4">
                  {fields.map(([label, value]) => (
                    <div key={label} className="flex items-baseline justify-between gap-4 py-3">
                      <dt className="text-muted">{label}</dt>
                      <dd className="min-w-0 text-right font-semibold break-words tabular-nums">{value}</dd>
                    </div>
                  ))}
                </dl>
                {cancel.isSuccess && <p role="status" className="mt-3 font-medium text-accent">Transfer cancelled.</p>}
              </>
            )}
          </div>
          <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-4 sm:px-6">
            <button type="button" className="button button-secondary" onClick={onDismiss}>Close</button>
            {!detail.isError && transfer?.status === 'PENDING' && (
              <button type="button" className="button button-danger" onClick={() => setConfirming(true)}>Cancel transfer</button>
            )}
          </div>
        </>
      )}
    </Modal>
  )
}
