export type OrderStatus = 'Новый' | 'В работе' | 'Оплачен' | 'Отменен'

export type ChartPeriod = 'week' | 'month' | 'year'

export interface Order {
  id: string
  clientName: string
  phone: string
  service: string
  amount: number
  date: string
  status: OrderStatus
  notes?: string
}

export interface ChartDataPoint {
  label: string
  revenue: number
}
