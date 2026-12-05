import { useEffect } from 'react'
import { AlertTriangle, Trash2, X } from 'lucide-react'
import type { Order } from '../../types/dashboard'
import { formatCurrency } from '../../utils/format'

interface DeleteConfirmModalProps {
  isOpen: boolean
  order: Order | null
  onClose: () => void
  onConfirm: (orderId: string) => void
}

export function DeleteConfirmModal({
  isOpen,
  order,
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  useEffect(() => {
    if (!isOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen || !order) return null

  return (
    <div
      className="animate-fadeIn fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-xs"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-confirm-title"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:items-start sm:text-left">
          <div className="shrink-0 rounded-2xl bg-red-50 p-3 text-red-600 dark:bg-red-950/50 dark:text-red-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-3">
              <h3
                id="delete-confirm-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                Удалить заказ {order.id}?
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть"
                className="hidden rounded-lg p-1.5 text-slate-400 transition hover:text-slate-600 sm:block dark:hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Вы собираетесь удалить заказ клиента{' '}
              <b className="text-slate-700 dark:text-slate-300">
                {order.clientName}
              </b>{' '}
              на сумму{' '}
              <b className="text-slate-700 dark:text-slate-300">
                {formatCurrency(order.amount)}
              </b>
              . Это действие нельзя будет отменить.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-800/50">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Отмена
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm(order.id)
              onClose()
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-red-700"
          >
            <Trash2 className="h-4 w-4" />
            Удалить заказ
          </button>
        </div>
      </div>
    </div>
  )
}
