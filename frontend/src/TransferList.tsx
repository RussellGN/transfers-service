import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight, Inbox } from 'lucide-react'
import type { TransferStatus } from './api'
import { formatDate, formatUsd } from './format'
import { recipientsQuery, transfersQuery } from './queries'
import StatusBadge from './StatusBadge'

type Props = {
  customerId: number
  status: TransferStatus | ''
  onOpen: (id: number) => void
}

export default function TransferList({ customerId, status, onOpen }: Props) {
  const transfers = useQuery(transfersQuery(customerId, status))
  const recipients = useQuery(recipientsQuery(customerId))
  const recipientNames = new Map(recipients.data?.map(({ id, name }) => [id, name]))

  if (transfers.isPending) {
    return <p className="p-8 text-center text-sm text-muted" role="status">Loading transfers…</p>
  }

  if (transfers.isError) {
    return (
      <div role="alert" className="p-6 text-sm text-red-800">
        Could not load transfers. {transfers.error.message}{' '}
        <button type="button" className="font-semibold underline" onClick={() => void transfers.refetch()}>Retry</button>
      </div>
    )
  }

  if (!transfers.data.length) {
    return (
      <div role="status" className="grid justify-items-center gap-2 px-5 py-12 text-center">
        <Inbox size={24} aria-hidden="true" className="mb-1 text-muted" />
        <p className="font-semibold">No transfers found</p>
        <p className="text-sm text-muted">{status ? 'Choose another status to see more transfers.' : 'This customer has no transfers yet.'}</p>
      </div>
    )
  }

  return (
    <>
      <div className="overflow-x-auto" role="region" aria-label="Transfers table" tabIndex={0}>
        <table className="w-full min-w-[20rem] border-collapse text-left text-sm">
          <thead className="border-b border-line bg-slate-50 text-xs font-semibold text-muted">
            <tr>
              <th scope="col" className="px-3 py-3 sm:px-6">Transfer</th>
              <th scope="col" className="px-2 py-3 sm:px-4">Recipient</th>
              <th scope="col" className="px-2 py-3 text-right whitespace-nowrap sm:px-4">Amount (USD)</th>
              <th scope="col" className="px-2 py-3 sm:px-4">Status</th>
              <th scope="col" className="hidden px-4 py-3 md:table-cell">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {transfers.data.map((transfer) => (
              <tr key={transfer.id} className="hover:bg-mint/40">
                <td className="px-3 py-4 sm:px-6">
                  <button
                    type="button"
                    className="inline-flex min-h-7 items-center gap-1 rounded font-semibold text-accent tabular-nums hover:underline"
                    onClick={() => onOpen(transfer.id)}
                    aria-label={`View transfer #${transfer.id}`}
                  >
                    #{transfer.id}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </button>
                </td>
                <td className="px-2 py-4 sm:px-4">{recipientNames.get(transfer.recipientId) ?? `Recipient #${transfer.recipientId}`}</td>
                <td className="px-2 py-4 text-right font-medium tabular-nums sm:px-4">{formatUsd(transfer.amount)}</td>
                <td className="px-2 py-4 sm:px-4"><StatusBadge status={transfer.status} /></td>
                <td className="hidden px-4 py-4 whitespace-nowrap text-muted md:table-cell">
                  <time dateTime={transfer.createdAt}>{formatDate(transfer.createdAt)}</time>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {recipients.isError && (
        <p role="alert" className="border-t border-line px-5 py-3 text-sm text-red-800 sm:px-6">
          Could not load recipient names.{' '}
          <button type="button" className="font-semibold underline" onClick={() => void recipients.refetch()}>Retry</button>
        </p>
      )}
      <p className="border-t border-line px-5 py-3 text-xs text-muted sm:px-6" role="status">
        {transfers.data.length} {transfers.data.length === 1 ? 'transfer' : 'transfers'}
      </p>
    </>
  )
}
