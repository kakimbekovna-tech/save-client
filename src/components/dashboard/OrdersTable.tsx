import { Pencil, Search, Trash2 } from 'lucide-react'
import type { Order, OrderStatus } from '../../types/dashboard'
import { formatCurrency } from '../../utils/format'
import { getStatusBadgeClass, ORDER_STATUSES } from '../../utils/orderStatus'

type StatusTab = 'Все' | OrderStatus

interface OrdersTableProps {
  orders: Order[]
  statusFilter: OrderStatus | null
  onStatusFilterChange: (status: OrderStatus | null) => void
  searchQuery: string
  onSearchQueryChange: (query: string) => void
  onEditOrder: (order: Order) => void
  onDeleteOrder: (order: Order) => void
  onStatusChange: (orderId: string, status: OrderStatus) => void
}

export function OrdersTable({
  orders,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchQueryChange,
  onEditOrder,
  onDeleteOrder,
  onStatusChange,
}: OrdersTableProps) {
  const statuses: StatusTab[] = ['Все', ...ORDER_STATUSES]
  const activeTab: StatusTab = statusFilter ?? 'Все'

  const handleTabChange = (tab: StatusTab) => {
    onStatusFilterChange(tab === 'Все' ? null : tab)
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col items-stretch justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center dark:border-slate-800">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Последние заказы
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Управление заявками: клиент, услуга, сумма, дата и статус
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Поиск по имени, ID, услуге..."
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-4 pl-9 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-slate-200 px-5 pt-3 dark:border-slate-800">
        {statuses.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => handleTabChange(status)}
            className={`border-b-2 px-3 pb-3 text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === status
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-[750px] w-full border-collapse text-left">
          <thead>
            <tr className="bg-slate-50 text-xs tracking-wider text-slate-500 uppercase dark:bg-slate-800/50 dark:text-slate-400">
              <th className="px-5 py-3 font-semibold">ID</th>
              <th className="px-5 py-3 font-semibold">Клиент</th>
              <th className="px-5 py-3 font-semibold">Услуга/Товар</th>
              <th className="px-5 py-3 font-semibold">Сумма</th>
              <th className="px-5 py-3 font-semibold">Дата</th>
              <th className="px-5 py-3 font-semibold">Статус</th>
              <th className="px-5 py-3 text-right font-semibold">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm dark:divide-slate-800">
            {orders.length > 0 ? (
              orders.map((order) => (
                <tr
                  key={order.id}
                  className="transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-800/30"
                >
                  <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-white">
                    {order.id}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-800 dark:text-slate-200">
                    <div>{order.clientName}</div>
                    <div className="text-xs font-normal text-slate-400">
                      {order.phone}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300">
                    {order.service}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                    {formatCurrency(order.amount)}
                  </td>
                  <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">
                    {order.date}
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        onStatusChange(order.id, e.target.value as OrderStatus)
                      }
                      aria-label={`Статус заказа ${order.id}`}
                      title="Изменить статус прямо в таблице"
                      className={`cursor-pointer rounded-full px-2.5 py-1.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none ${getStatusBadgeClass(order.status)}`}
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEditOrder(order)}
                        title="Редактировать"
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteOrder(order)}
                        title="Удалить"
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500">
                  Заказы не найдены
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
