import type { Order } from '../types/dashboard'

function escapeCsvCell(value: string | number): string {
  const text = String(value)
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export const exportOrdersToCSV = (
  orders: Order[],
  filename: string = 'save_client_orders',
) => {
  if (!orders || orders.length === 0) {
    alert('Нет данных для экспорта с текущими фильтрами.')
    return
  }

  const headers = [
    'ID',
    'Дата',
    'Клиент',
    'Телефон',
    'Услуга',
    'Сумма (₸)',
    'Статус',
    'Примечания',
  ]

  const rows = orders.map((order) =>
    [
      order.id,
      order.date,
      order.clientName,
      order.phone,
      order.service,
      order.amount,
      order.status,
      order.notes ?? '',
    ]
      .map(escapeCsvCell)
      .join(','),
  )

  // BOM (\uFEFF) для корректного открытия кириллицы в Microsoft Excel
  const csvContent = `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\n')}`

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}_${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/** @deprecated Используйте exportOrdersToCSV */
export const exportOrdersToCsv = (orders: Order[]) =>
  exportOrdersToCSV(orders, 'save_client_orders')
