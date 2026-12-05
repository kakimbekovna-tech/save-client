import type { Order } from '../types/dashboard'
import { coerceOrderStatus } from './orderStatus'
import { normalizeOrder } from './ordersStorage'

export const exportOrdersBackup = (orders: Order[]) => {
  if (!orders || orders.length === 0) {
    alert('Нет данных для создания резервной копии.')
    return
  }

  const backupData = {
    version: '1.0.0',
    app: 'Save Client',
    exportDate: new Date().toISOString(),
    totalOrders: orders.length,
    orders,
  }

  const jsonString = JSON.stringify(backupData, null, 2)
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  const dateStr = new Date().toISOString().slice(0, 10)
  link.download = `save_client_backup_${dateStr}.json`

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function coerceOrder(item: unknown, index: number): Order {
  if (!item || typeof item !== 'object') {
    throw new Error(`Ошибка в строке ${index + 1}: повреждена структура заказа.`)
  }

  const normalized = normalizeOrder(item)
  if (normalized) return normalized

  const raw = item as Record<string, unknown>
  if (!raw.id || !raw.clientName || typeof raw.amount !== 'number') {
    throw new Error(
      `Ошибка в строке ${index + 1}: повреждены обязательные поля (id, clientName, amount).`,
    )
  }

  return {
    id: String(raw.id),
    date: String(raw.date || new Date().toISOString().slice(0, 10)),
    clientName: String(raw.clientName),
    phone: String(raw.phone || ''),
    service: String(raw.service || 'Услуга'),
    amount: Number(raw.amount) || 0,
    status: coerceOrderStatus(raw.status),
    notes: String(raw.notes || ''),
  }
}

export const parseOrdersBackup = async (file: File): Promise<Order[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (event) => {
      try {
        const content = event.target?.result
        if (typeof content !== 'string') {
          throw new Error('Не удалось прочитать содержимое файла.')
        }

        const parsed: unknown = JSON.parse(content)
        let ordersList: unknown[] = []

        if (Array.isArray(parsed)) {
          ordersList = parsed
        } else if (
          parsed &&
          typeof parsed === 'object' &&
          Array.isArray((parsed as { orders?: unknown }).orders)
        ) {
          ordersList = (parsed as { orders: unknown[] }).orders
        } else {
          throw new Error('Неверный формат файла: отсутствует массив заказов.')
        }

        const validOrders = ordersList.map((item, index) =>
          coerceOrder(item, index),
        )

        if (validOrders.length === 0) {
          throw new Error('В файле нет корректных заказов.')
        }

        resolve(validOrders)
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Ошибка при чтении JSON-файла.'
        reject(new Error(message))
      }
    }

    reader.onerror = () => reject(new Error('Не удалось прочитать файл.'))
    reader.readAsText(file)
  })
}
