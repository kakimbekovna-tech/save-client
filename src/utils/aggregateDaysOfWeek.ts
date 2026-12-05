import type { Order } from '../types/dashboard'
import { getOrderDateKey } from './ordersStorage'

export interface DayOfWeekStat {
  dayIndex: number
  dayName: string
  count: number
  revenue: number
}

function parseLocalDate(orderDate: string): Date | null {
  const key = getOrderDateKey(orderDate)
  const [year, month, day] = key.split('-').map(Number)
  if (!year || !month || !day) return null
  return new Date(year, month - 1, day)
}

export const getWeeklyStats = (orders: Order[]): DayOfWeekStat[] => {
  const daysMap: Record<
    number,
    { name: string; count: number; revenue: number }
  > = {
    1: { name: 'Пн', count: 0, revenue: 0 },
    2: { name: 'Вт', count: 0, revenue: 0 },
    3: { name: 'Ср', count: 0, revenue: 0 },
    4: { name: 'Чт', count: 0, revenue: 0 },
    5: { name: 'Пт', count: 0, revenue: 0 },
    6: { name: 'Сб', count: 0, revenue: 0 },
    0: { name: 'Вс', count: 0, revenue: 0 },
  }

  orders.forEach((order) => {
    const dateObj = parseLocalDate(order.date)
    if (!dateObj || Number.isNaN(dateObj.getTime())) return

    const day = dateObj.getDay()
    daysMap[day].count += 1
    daysMap[day].revenue += order.amount
  })

  const orderedKeys = [1, 2, 3, 4, 5, 6, 0]
  return orderedKeys.map((key) => ({
    dayIndex: key,
    dayName: daysMap[key].name,
    count: daysMap[key].count,
    revenue: daysMap[key].revenue,
  }))
}
