import { useQuery } from '@tanstack/react-query'
import { ArrowLeftRight, CheckCircle2, ChevronDown, ListFilter, Plus, Users, X } from 'lucide-react'
import { useState } from 'react'
import { api, statusLabels, transferStatuses } from './api'
import type { Transfer, TransferStatus } from './api'
import CreateTransfer from './CreateTransfer'
import { formatUsd } from './format'
import { customersQuery } from './queries'
import TransferDetails from './TransferDetails'
import TransferList from './TransferList'

function ApiStatus() {
  const health = useQuery({
    queryKey: ['health'],
    queryFn: ({ signal }) => api.health(signal),
    retry: false,
    refetchInterval: 15_000,
  })
  const online = health.isSuccess && health.data.status === 'ok'

  return (
    <button
      type="button"
      className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-xs font-medium hover:bg-white/10"
      onClick={() => void health.refetch()}
      aria-label={`${health.isPending ? 'Checking API' : online ? 'API online' : 'API unavailable'}. Check again`}
    >
      <span className={`size-2 rounded-full ${health.isPending ? 'bg-amber-300' : online ? 'bg-bright' : 'bg-red-400'}`} />
      <span role="status">{health.isPending ? 'Checking API' : online ? 'API online' : 'API unavailable'}</span>
    </button>
  )
}

export default function App() {
  const customers = useQuery(customersQuery)
  const [customerId, setCustomerId] = useState(0)
  const [status, setStatus] = useState<TransferStatus | ''>('')
  const [creating, setCreating] = useState(false)
  const [transferId, setTransferId] = useState<number | null>(null)
  const [notice, setNotice] = useState('')
  const customer = customers.data?.find(({ id }) => id === customerId) ?? customers.data?.[0]

  function handleCreated(transfer: Transfer) {
    setCreating(false)
    setCustomerId(transfer.customerId)
    setStatus('')
    setNotice(`Transfer #${transfer.id} created. Total to pay is ${formatUsd(transfer.total)} USD.`)
  }

  return (
    <>
      <header className="border-b-2 border-bright bg-ink text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
          <div className="flex items-center gap-3 text-lg font-semibold tracking-tight">
            <span className="grid size-9 place-items-center rounded-lg bg-bright text-ink">
              <ArrowLeftRight size={20} aria-hidden="true" />
            </span>
            Transfer Desk
          </div>
          <ApiStatus />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-9">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Transfers</h1>
            <p className="mt-2 text-sm text-muted">Review transfer history and send USD to customer recipients.</p>
          </div>
          <button
            type="button"
            className="button button-primary w-full sm:w-auto"
            disabled={!customer}
            onClick={() => setCreating(true)}
          >
            <Plus size={18} aria-hidden="true" />
            New transfer
          </button>
        </div>

        {notice && (
          <div className="mb-5 flex items-center gap-3 rounded-lg border border-accent/20 bg-mint px-4 py-3 text-sm">
            <CheckCircle2 size={18} aria-hidden="true" className="shrink-0 text-accent" />
            <p role="status" className="flex-1">{notice}</p>
            <button type="button" aria-label="Dismiss message" className="rounded p-1 hover:bg-accent/10" onClick={() => setNotice('')}>
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        <section aria-labelledby="history-heading" className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line p-5 sm:px-6">
            <h2 id="history-heading" tabIndex={-1} className="text-lg font-semibold">Transfer history</h2>
            <div className="grid w-full gap-3 min-[420px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] sm:flex sm:w-auto">
              <label className="grid w-full gap-1.5 text-xs font-semibold text-muted sm:w-64">
                Customer
                <span className="relative">
                  <Users size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
                  <select
                    className="field appearance-none pr-9 pl-9"
                    value={customer?.id ?? ''}
                    onChange={(event) => setCustomerId(Number(event.target.value))}
                    disabled={!customers.data?.length}
                  >
                    {!customers.data?.length && (
                      <option value="">{customers.isPending ? 'Loading customers…' : 'No customers available'}</option>
                    )}
                    {customers.data?.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                  </select>
                  <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2" />
                </span>
              </label>
              <label className="grid w-full gap-1.5 text-xs font-semibold text-muted sm:w-40">
                Status
                <span className="relative">
                  <ListFilter size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
                  <select
                    className="field appearance-none pr-9 pl-9"
                    value={status}
                    onChange={(event) => setStatus(event.target.value as TransferStatus | '')}
                    disabled={!customer}
                  >
                    <option value="">All statuses</option>
                    {transferStatuses.map((value) => <option key={value} value={value}>{statusLabels[value]}</option>)}
                  </select>
                  <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2" />
                </span>
              </label>
            </div>
          </div>
          {customers.isError && (
            <div role="alert" className="p-6 text-sm text-red-800">
              Could not load customers. {customers.error.message}{' '}
              <button type="button" className="font-semibold underline" onClick={() => void customers.refetch()}>Retry</button>
            </div>
          )}
          {customer && <TransferList customerId={customer.id} status={status} onOpen={setTransferId} />}
          {customers.isPending && <p role="status" className="p-8 text-center text-sm text-muted">Loading customers…</p>}
          {customers.isSuccess && !customer && <p role="status" className="p-8 text-center text-sm text-muted">No customers found.</p>}
        </section>
      </main>
      {transferId !== null && (
        <TransferDetails
          key={transferId}
          id={transferId}
          onDismiss={() => {
            setTransferId(null)
            requestAnimationFrame(() => {
              if (document.activeElement === document.body) document.getElementById('history-heading')?.focus()
            })
          }}
          onCancelled={(id) => setNotice(`Transfer #${id} cancelled.`)}
        />
      )}
      {creating && customer && customers.data && (
        <CreateTransfer
          customers={customers.data}
          initialCustomerId={customer.id}
          onDismiss={() => setCreating(false)}
          onCreated={handleCreated}
        />
      )}
    </>
  )
}
