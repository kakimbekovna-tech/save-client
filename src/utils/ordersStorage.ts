import { mockOrders } from '../data/mockData'
import type { Order } from '../types/dashboard'
import { coerceOrderStatus } from './orderStatus'

export const STORAGE_KEY = 'save_client_orders_v1'

export function normalizeOrder(value: unknown): Order | null {
  if (!value || typeof value !== 'object') return null

  const raw = value as Record<string, unknown>
  const amount = Number(raw.amount)

  if (
    typeof raw.id !== 'string' ||
    typeof raw.clientName !== 'string' ||
    typeof raw.phone !== 'string' ||
    typeof raw.service !== 'string' ||
    typeof raw.date !== 'string' ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return null
  }

  const order: Order = {
    id: raw.id,
    clientName: raw.clientName,
    phone: raw.phone,
    service: raw.service,
    amount,
    date: raw.date,
    status: coerceOrderStatus(raw.status),
  }

  if (typeof raw.notes === 'string' && raw.notes.trim()) {
    order.notes = raw.notes
  }

  return order
}

export function loadOrders(): Order[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return mockOrders

    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) return mockOrders

    const orders = parsed
      .map(normalizeOrder)
      .filter((order): order is Order => order !== null)

    return orders.length > 0 ? orders : mockOrders
  } catch (error) {
    console.error('Ошибка загрузки заказов из localStorage:', error)
    return mockOrders
  }
}

export function saveOrders(orders: Order[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
  } catch (error) {
    console.error('Ошибка сохранения заказов в localStorage:', error)
  }
}

export function createOrderId(existing: Order[]): string {
  const used = new Set(existing.map((order) => order.id))

  for (let attempt = 0; attempt < 50; attempt += 1) {
    const candidate = `#ORD-${Math.floor(1000 + Math.random() * 9000)}`
    if (!used.has(candidate)) return candidate
  }

  return `#ORD-${Date.now().toString().slice(-8)}`
}

/** Local calendar date as `YYYY-MM-DD` (not UTC). */
export function formatLocalDateKey(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Local wall-clock timestamp as `YYYY-MM-DD HH:mm` (not UTC). */
export function formatLocalDateTime(date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${formatLocalDateKey(date)} ${hours}:${minutes}`
}

export function getOrderDateKey(orderDate: string): string {
  return orderDate.slice(0, 10)
}
