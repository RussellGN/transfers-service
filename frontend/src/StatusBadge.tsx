import { statusLabels } from './api'
import type { TransferStatus } from './api'

const statusColors: Record<TransferStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-900',
  PAID: 'bg-mint text-green-900',
  FAILED: 'bg-red-50 text-red-800',
  CANCELLED: 'bg-slate-100 text-slate-700',
}

export default function StatusBadge({ status }: { status: TransferStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${statusColors[status]}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {statusLabels[status]}
    </span>
  )
}
