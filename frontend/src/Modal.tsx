import { X } from 'lucide-react'
import { useId, useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'

type Props = {
  title: string
  children: ReactNode
  onDismiss: () => void
  busy?: boolean
}

export default function Modal({ title, children, onDismiss, busy = false }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  useLayoutEffect(() => {
    headingRef.current?.focus()
  }, [title])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          if (!busy && !event.repeat) onDismiss()
        }
      }}
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) onDismiss()
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border border-line bg-white text-ink shadow-xl backdrop:bg-ink/55"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
        <h2 ref={headingRef} id={titleId} tabIndex={-1} className="text-xl font-semibold tracking-tight focus:outline-none">{title}</h2>
        <button
          type="button"
          className="grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-slate-100 disabled:opacity-50"
          aria-label="Close dialog"
          disabled={busy}
          onClick={onDismiss}
        >
          <X size={19} aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
