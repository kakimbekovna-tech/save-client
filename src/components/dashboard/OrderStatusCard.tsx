import { Filter, PieChart } from 'lucide-react'
import type { Order, OrderStatus } from '../../types/dashboard'
import { getStatusStats } from '../../utils/aggregateStatuses'
import { formatCurrency } from '../../utils/format'

interface OrderStatusCardProps {
  orders: Order[]
  selectedStatus: OrderStatus | null
  onSelectStatus: (status: OrderStatus | null) => void
}

export function OrderStatusCard({
  orders,
  selectedStatus,
  onSelectStatus,
}: OrderStatusCardProps) {
  const stats = getStatusStats(orders)
  const totalOrders = orders.length

  return (
    <div className="h-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Статусы заказов
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Кликните для фильтрации таблицы
          </p>
        </div>
        <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
          <PieChart className="h-5 w-5" />
        </div>
      </div>

      <div className="space-y-3">
        {stats.map((item) => {
          const percent =
            totalOrders > 0 ? Math.round((item.count / totalOrders) * 100) : 0
          const isSelected = selectedStatus === item.status

          return (
            <button
              key={item.status}
              type="button"
              onClick={() => onSelectStatus(isSelected ? null : item.status)}
              className={`w-full rounded-lg border p-2.5 text-left transition-all ${
                isSelected
                  ? 'border-blue-300 bg-blue-50/80 shadow-xs dark:border-blue-700 dark:bg-blue-950/40'
                  : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${item.colorClass}`}
                  />
                  <span
                    className={`font-semibold ${
                      isSelected
                        ? 'text-blue-700 dark:text-blue-300'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {item.label}
                  </span>
                  {isSelected && (
                    <Filter className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {item.count} зак. ({percent}%)
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {formatCurrency(item.revenue)}
                  </span>
                </div>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${item.colorClass}`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </button>
          )
        })}
      </div>

      {selectedStatus && (
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
          <span className="text-slate-500">
            Фильтр: <b>{selectedStatus}</b>
          </span>
          <button
            type="button"
            onClick={() => onSelectStatus(null)}
            className="font-medium text-blue-600 hover:underline"
          >
            Сбросить фильтр
          </button>
        </div>
      )}
    </div>
  )
}
