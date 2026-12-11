import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { api } from './api'
import type { Customer, Transfer } from './api'
import { formatUsd } from './format'
import Modal from './Modal'
import { feeCents, parseAmountCents } from './money'
import { recipientsQuery, transferListKey } from './queries'

type Props = {
  customers: Customer[]
  initialCustomerId: number
  onDismiss: () => void
  onCreated: (transfer: Transfer) => void
}

export default function CreateTransfer({ customers, initialCustomerId, onDismiss, onCreated }: Props) {
  const queryClient = useQueryClient()
  const [customerId, setCustomerId] = useState(initialCustomerId)
  const [recipientId, setRecipientId] = useState(0)
  const [amount, setAmount] = useState('')
  const [amountTouched, setAmountTouched] = useState(false)

  const recipients = useQuery(recipientsQuery(customerId))
  const create = useMutation({
    mutationFn: api.createTransfer,
    onSuccess: (transfer) => {
      void queryClient.invalidateQueries({ queryKey: transferListKey(transfer.customerId) })
      onCreated(transfer)
    },
  })

  const amountCents = parseAmountCents(amount)
  const fee = amountCents === null ? null : feeCents(amountCents)
  const validRecipient = recipients.data?.some(({ id }) => id === recipientId)
  const amountInvalid = amountTouched && amountCents === null

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (create.isPending || amountCents === null || !validRecipient) return
    create.mutate({ customerId, recipientId, amount: (amountCents / 100).toFixed(2) })
  }

  return (
    <Modal title="New transfer" onDismiss={onDismiss} busy={create.isPending}>
      <form onSubmit={submit}>
        <fieldset disabled={create.isPending} className="grid gap-4 p-5 sm:px-6">
          <label className="grid gap-1.5 text-sm font-medium">
            Customer
            <select className="field" value={customerId} onChange={(event) => {
              setCustomerId(Number(event.target.value))
              setRecipientId(0)
              create.reset()
            }}>
              {customers.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <div>
            <label className="grid gap-1.5 text-sm font-medium">
              Recipient
              <select
                className="field"
                value={recipientId}
                disabled={recipients.isError || !recipients.data?.length}
                onChange={(event) => {
                  setRecipientId(Number(event.target.value))
                  create.reset()
                }}
                required
              >
                <option value={0} disabled>
                  {recipients.isPending ? 'Loading recipients…' : recipients.isError ? 'Recipients unavailable' :
                    recipients.data?.length ? 'Select recipient' : 'No recipients available'}
                </option>
                {recipients.data?.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            {recipients.isError && (
              <p className="mt-2 text-sm text-red-800" role="alert">
                {recipients.error.message}{' '}
                <button type="button" className="font-semibold underline" onClick={() => void recipients.refetch()}>Retry</button>
              </p>
            )}
          </div>
          <label className="grid gap-1.5 text-sm font-medium">
            Amount (USD)
            <input
              className="field tabular-nums aria-invalid:border-red-600"
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value)
                create.reset()
              }}
              onBlur={() => setAmountTouched(true)}
              aria-invalid={amountInvalid}
              aria-describedby="amount-hint"
              required
            />
            <span id="amount-hint" className={`text-xs font-normal ${amountInvalid ? 'text-red-800' : 'text-muted'}`}>
              Enter $10.00 to $1,000.00 with up to two decimal places.
            </span>
          </label>
          <dl className="grid gap-2 rounded-lg bg-mint p-4 text-sm">
            <div className="flex justify-between gap-3">
              <dt>Transfer fee</dt>
              <dd className="tabular-nums">{fee === null ? '—' : formatUsd(fee / 100)}</dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-accent/20 pt-2 font-semibold">
              <dt>Total to pay</dt>
              <dd className="tabular-nums">{amountCents === null || fee === null ? '—' : formatUsd((amountCents + fee) / 100)}</dd>
            </div>
          </dl>
          {create.isError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{create.error.message}</p>}
        </fieldset>
        <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-4 sm:px-6">
          <button type="button" className="button button-secondary" onClick={onDismiss} disabled={create.isPending}>Close</button>
          <button
            type="submit"
            className="button button-primary"
            disabled={amountCents === null || !validRecipient || recipients.isError || create.isPending}
          >
            {create.isPending ? 'Creating…' : 'Create transfer'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
