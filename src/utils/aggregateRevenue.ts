import type { ChartDataPoint, ChartPeriod, Order } from '../types/dashboard'
import { formatLocalDateKey, getOrderDateKey } from './ordersStorage'

const MONTH_LABELS = [
  'Янв',
  'Фев',
  'Мар',
  'Апр',
  'Май',
  'Июн',
  'Июл',
  'Авг',
  'Сен',
  'Окт',
  'Ноя',
  'Дек',
]

export function getChartPeriodRange(period: ChartPeriod, today = new Date()): {
  start: string
  end: string
} {
  const end = formatLocalDateKey(today)
  const startDate = new Date(today)

  if (period === 'week') {
    startDate.setDate(startDate.getDate() - 6)
  } else if (period === 'month') {
    startDate.setDate(startDate.getDate() - 29)
  } else {
    startDate.setFullYear(startDate.getFullYear() - 1)
    startDate.setDate(startDate.getDate() + 1)
  }

  return { start: formatLocalDateKey(startDate), end }
}

export function filterOrdersForChartPeriod(
  orders: Order[],
  period: ChartPeriod,
): Order[] {
  const { start, end } = getChartPeriodRange(period)
  return orders.filter((order) => {
    const key = getOrderDateKey(order.date)
    return key >= start && key <= end
  })
}

export const aggregateRevenueByDay = (orders: Order[]): ChartDataPoint[] => {
  const revenueMap: Record<string, number> = {}

  orders.forEach((order) => {
    const dateKey = getOrderDateKey(order.date)
    revenueMap[dateKey] = (revenueMap[dateKey] ?? 0) + order.amount
  })

  const sortedDates = Object.keys(revenueMap).sort()
  if (sortedDates.length === 0) return []

  return sortedDates.map((dateStr) => {
    const [, month, day] = dateStr.split('-')
    return {
      label: `${day}.${month}`,
      revenue: revenueMap[dateStr],
    }
  })
}

export const aggregateRevenueByMonth = (orders: Order[]): ChartDataPoint[] => {
  const revenueMap: Record<string, number> = {}

  orders.forEach((order) => {
    const monthKey = getOrderDateKey(order.date).slice(0, 7)
    revenueMap[monthKey] = (revenueMap[monthKey] ?? 0) + order.amount
  })

  const sortedMonths = Object.keys(revenueMap).sort()
  if (sortedMonths.length === 0) return []

  return sortedMonths.map((monthKey) => {
    const [year, month] = monthKey.split('-')
    const monthIndex = Number(month) - 1
    return {
      label: `${MONTH_LABELS[monthIndex]} ${year.slice(2)}`,
      revenue: revenueMap[monthKey],
    }
  })
}

export function aggregateRevenueForPeriod(
  orders: Order[],
  period: ChartPeriod,
): ChartDataPoint[] {
  const scoped = filterOrdersForChartPeriod(orders, period)
  if (period === 'year') return aggregateRevenueByMonth(scoped)
  return aggregateRevenueByDay(scoped)
}
