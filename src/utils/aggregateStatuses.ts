import type { Order, OrderStatus } from '../types/dashboard'
import { ORDER_STATUSES } from './orderStatus'

export interface StatusStat {
  status: OrderStatus
  label: string
  colorClass: string
  badgeBg: string
  count: number
  revenue: number
}

const STATUS_META: Record<
  OrderStatus,
  Omit<StatusStat, 'status' | 'count' | 'revenue'>
> = {
  Новый: {
    label: 'Новые',
    colorClass: 'bg-blue-500',
    badgeBg:
      'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400',
  },
  'В работе': {
    label: 'В работе',
    colorClass: 'bg-amber-500',
    badgeBg:
      'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400',
  },
  Оплачен: {
    label: 'Оплачены',
    colorClass: 'bg-emerald-500',
    badgeBg:
      'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
  },
  Отменен: {
    label: 'Отменены',
    colorClass: 'bg-rose-500',
    badgeBg:
      'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400',
  },
}

export const getStatusStats = (orders: Order[]): StatusStat[] => {
  const map = Object.fromEntries(
    ORDER_STATUSES.map((status) => [status, { count: 0, revenue: 0 }]),
  ) as Record<OrderStatus, { count: number; revenue: number }>

  orders.forEach((order) => {
    map[order.status].count += 1
    map[order.status].revenue += order.amount
  })

  return ORDER_STATUSES.map((status) => ({
    status,
    ...STATUS_META[status],
    ...map[status],
  }))
}
