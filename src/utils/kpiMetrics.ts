import type { Order } from '../types/dashboard'
import { getOrderDateKey } from './ordersStorage'

export interface KpiSnapshot {
  revenue: number
  ordersCount: number
  avgCheck: number
  newLeads: number
}

export interface KpiGrowth {
  revenue: number | null
  ordersCount: number | null
  avgCheck: number | null
  newLeads: number | null
}

function snapshot(orders: Order[]): KpiSnapshot {
  const revenue = orders.reduce((sum, order) => sum + order.amount, 0)
  const ordersCount = orders.length
  const avgCheck = ordersCount > 0 ? Math.round(revenue / ordersCount) : 0
  const newLeads = orders.filter((order) => order.status === 'Новый').length
  return { revenue, ordersCount, avgCheck, newLeads }
}

function growthPercent(current: number, previous: number): number | null {
  if (previous === 0) {
    if (current === 0) return 0
    return null
  }
  return Math.round(((current - previous) / previous) * 1000) / 10
}

function shiftDateKey(dateKey: string, days: number): string {
  const date = new Date(`${dateKey}T12:00:00`)
  date.setDate(date.getDate() + days)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function filterOrdersByRange(
  orders: Order[],
  from: string,
  to: string,
): Order[] {
  return orders.filter((order) => {
    const key = getOrderDateKey(order.date)
    return key >= from && key <= to
  })
}

/**
 * Builds current KPI values and period-over-period growth.
 * If the date filter is empty, compares the last 7 days to the prior 7 days.
 */
export function buildKpiMetrics(
  allOrders: Order[],
  currentOrders: Order[],
  startDate: string,
  endDate: string,
): { current: KpiSnapshot; growth: KpiGrowth } {
  const current = snapshot(currentOrders)

  let prevFrom = ''
  let prevTo = ''

  if (startDate || endDate) {
    const from =
      startDate && endDate && startDate > endDate ? endDate : startDate
    const to = startDate && endDate && startDate > endDate ? startDate : endDate

    if (from && to) {
      const start = new Date(`${from}T12:00:00`)
      const end = new Date(`${to}T12:00:00`)
      const days =
        Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1
      prevTo = shiftDateKey(from, -1)
      prevFrom = shiftDateKey(prevTo, -(days - 1))
    } else if (from) {
      prevTo = shiftDateKey(from, -1)
      prevFrom = shiftDateKey(prevTo, -6)
    } else if (to) {
      prevTo = shiftDateKey(to, -1)
      prevFrom = shiftDateKey(prevTo, -6)
    }
  } else {
    const todayKeys = allOrders.map((order) => getOrderDateKey(order.date))
    const anchor =
      todayKeys.sort().at(-1) ??
      new Date().toISOString().slice(0, 10)
    prevTo = shiftDateKey(anchor, -7)
    prevFrom = shiftDateKey(prevTo, -6)
  }

  const previousOrders =
    prevFrom && prevTo
      ? filterOrdersByRange(allOrders, prevFrom, prevTo)
      : []
  const previous = snapshot(previousOrders)

  return {
    current,
    growth: {
      revenue: growthPercent(current.revenue, previous.revenue),
      ordersCount: growthPercent(current.ordersCount, previous.ordersCount),
      avgCheck: growthPercent(current.avgCheck, previous.avgCheck),
      newLeads: growthPercent(current.newLeads, previous.newLeads),
    },
  }
}
