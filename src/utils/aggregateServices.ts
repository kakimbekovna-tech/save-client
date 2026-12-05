import type { Order } from '../types/dashboard'

export interface ServiceStat {
  serviceName: string
  count: number
  revenue: number
}

export const getTopServices = (
  orders: Order[],
  limit: number = 5,
): ServiceStat[] => {
  const serviceMap: Record<string, { count: number; revenue: number }> = {}

  orders.forEach((order) => {
    const name = order.service.trim()
    if (!name) return

    if (!serviceMap[name]) {
      serviceMap[name] = { count: 0, revenue: 0 }
    }
    serviceMap[name].count += 1
    serviceMap[name].revenue += order.amount
  })

  const stats: ServiceStat[] = Object.keys(serviceMap).map((serviceName) => ({
    serviceName,
    count: serviceMap[serviceName].count,
    revenue: serviceMap[serviceName].revenue,
  }))

  stats.sort((a, b) => b.revenue - a.revenue)

  return stats.slice(0, limit)
}
