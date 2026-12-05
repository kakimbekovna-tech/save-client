import type { OrderStatus } from '../types/dashboard'

export const ORDER_STATUSES: OrderStatus[] = [
  'Новый',
  'В работе',
  'Оплачен',
  'Отменен',
]

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && ORDER_STATUSES.includes(value as OrderStatus)
}

/** Maps legacy / unknown labels to the current status set. */
export function coerceOrderStatus(value: unknown): OrderStatus {
  if (isOrderStatus(value)) return value
  if (value === 'Завершен' || value === 'Завершён') return 'Оплачен'
  if (value === 'Отменён') return 'Отменен'
  return 'Новый'
}

export function getStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case 'Новый':
      return 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/50 dark:text-blue-400 dark:border-blue-800'
    case 'В работе':
      return 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-800'
    case 'Оплачен':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800'
    case 'Отменен':
      return 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-400 dark:border-rose-800'
  }
}
