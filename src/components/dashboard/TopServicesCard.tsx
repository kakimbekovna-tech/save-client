import { Award, ShoppingCart } from 'lucide-react'
import type { Order } from '../../types/dashboard'
import { getTopServices } from '../../utils/aggregateServices'
import { formatCurrency } from '../../utils/format'

interface TopServicesCardProps {
  orders: Order[]
}

export function TopServicesCard({ orders }: TopServicesCardProps) {
  const topServices = getTopServices(orders, 5)
  const maxRevenue = topServices.length > 0 ? topServices[0].revenue : 1

  return (
    <div className="h-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Топ популярных услуг
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Лидеры по суммарной выручке и заказам
          </p>
        </div>
        <div className="rounded-lg bg-amber-50 p-2 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
          <Award className="h-5 w-5" />
        </div>
      </div>

      {topServices.length > 0 ? (
        <div className="space-y-4">
          {topServices.map((item, index) => {
            const percentage = Math.round((item.revenue / maxRevenue) * 100)
            return (
              <div key={item.serviceName} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="truncate pr-2 font-semibold text-slate-900 dark:text-white">
                    {index + 1}. {item.serviceName}
                  </span>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <ShoppingCart className="h-3 w-3" />
                      {item.count} зак.
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatCurrency(item.revenue)}
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="flex h-40 items-center justify-center text-sm text-slate-400">
          Нет данных для отображения статистики услуг
        </div>
      )}
    </div>
  )
}
