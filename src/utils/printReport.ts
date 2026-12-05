import type { Order } from '../types/dashboard'

function escapeHtml(value: string | number): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export const printOrdersReport = (
  orders: Order[],
  filterTitle: string = 'Все заказы',
) => {
  if (!orders || orders.length === 0) {
    alert('Нет данных для печати с текущими фильтрами.')
    return
  }

  const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0)
  const totalCount = orders.length

  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    alert(
      'Пожалуйста, разрешите всплывающие окна в браузере для печати отчета.',
    )
    return
  }

  const rowsHtml = orders
    .map(
      (order) => `
            <tr>
              <td>${escapeHtml(order.id)}</td>
              <td>${escapeHtml(order.date)}</td>
              <td>${escapeHtml(order.clientName)}</td>
              <td>${escapeHtml(order.phone)}</td>
              <td>${escapeHtml(order.service)}</td>
              <td>${escapeHtml(order.status)}</td>
              <td class="amount">${escapeHtml(order.amount.toLocaleString('ru-RU'))} ₸</td>
            </tr>`,
    )
    .join('')

  const html = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>Отчет по заказам — Save Client</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1e293b; margin: 30px; font-size: 13px; }
    h1 { font-size: 20px; margin-bottom: 4px; color: #0f172a; }
    .meta { color: #64748b; margin-bottom: 20px; font-size: 12px; }
    .summary { display: flex; gap: 30px; margin-bottom: 20px; background: #f8fafc; padding: 12px 16px; border-radius: 8px; border: 1px solid #e2e8f0; }
    .summary-block div { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
    .summary-block span { font-size: 16px; font-weight: bold; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
    th { background-color: #f1f5f9; font-weight: 600; color: #334155; font-size: 12px; }
    td.amount { text-align: right; font-weight: 600; }
    .footer { margin-top: 30px; font-size: 11px; color: #94a3b8; text-align: right; border-top: 1px solid #e2e8f0; padding-top: 10px; }
    @media print {
      body { margin: 10px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <h1>Отчет по заказам — Save Client</h1>
  <div class="meta">Фильтр / Статус: <b>${escapeHtml(filterTitle)}</b> &bull; Сформировано: ${escapeHtml(new Date().toLocaleString('ru-RU'))}</div>

  <div class="summary">
    <div class="summary-block">
      <div>Всего заказов</div>
      <span>${totalCount}</span>
    </div>
    <div class="summary-block">
      <div>Общая выручка</div>
      <span>${escapeHtml(totalRevenue.toLocaleString('ru-RU'))} ₸</span>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>ID</th>
        <th>Дата</th>
        <th>Клиент</th>
        <th>Телефон</th>
        <th>Услуга</th>
        <th>Статус</th>
        <th style="text-align: right;">Сумма</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="footer">Save Client Management System &bull; Казахстан (UTC+5)</div>

  <script>
    window.onload = function () {
      window.setTimeout(function () { window.print(); }, 300);
    };
  </script>
</body>
</html>`

  printWindow.document.write(html)
  printWindow.document.close()
}
