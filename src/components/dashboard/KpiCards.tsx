import { useMemo } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  DollarSign,
  ShoppingBag,
  TrendingUp,
  UserPlus,
  type LucideIcon,
} from 'lucide-react'
import type { Order } from '../../types/dashboard'
import { formatCurrency, formatGrowthPercent } from '../../utils/format'
import { buildKpiMetrics } from '../../utils/kpiMetrics'

interface KpiCardsProps {
  orders: Order[]
  allOrders: Order[]
  startDate: string
  endDate: string
}

interface KpiCard {
  title: string
  value: string
  growth: number | null
  icon: LucideIcon
  color: string
}

export function KpiCards({
  orders,
  allOrders,
  startDate,
  endDate,
}: KpiCardsProps) {
  const cards = useMemo<KpiCard[]>(() => {
    const { current, growth } = buildKpiMetrics(
      allOrders,
      orders,
      startDate,
      endDate,
    )

    return [
      {
        title: 'Выручка за период',
        value: formatCurrency(current.revenue),
        growth: growth.revenue,
        icon: DollarSign,
        color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30',
      },
      {
        title: 'Число заказов',
        value: String(current.ordersCount),
        growth: growth.ordersCount,
        icon: ShoppingBag,
        color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/30',
      },
      {
        title: 'Средний чек',
        value: formatCurrency(current.avgCheck),
        growth: growth.avgCheck,
        icon: TrendingUp,
        color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/30',
      },
      {
        title: 'Новые лиды',
        value: String(current.newLeads),
        growth: growth.newLeads,
        icon: UserPlus,
        color: 'text-violet-600 bg-violet-50 dark:bg-violet-950/30',
      },
    ]
  }, [allOrders, orders, startDate, endDate])

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon
        const isPositive = (card.growth ?? 0) >= 0
        const TrendIcon = isPositive ? ArrowUpRight : ArrowDownRight

        return (
          <div
            key={card.title}
            className="rounded-xl border border-slate-200/80 bg-white/90 p-5 shadow-sm backdrop-blur-sm transition-shadow hover:shadow dark:border-slate-800 dark:bg-slate-900/90"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {card.title}
              </span>
              <div className={`rounded-lg p-2.5 ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                {card.value}
              </h3>
              <span
                className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold ${
                  card.growth === null
                    ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    : isPositive
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                      : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                }`}
                title="Изменение к предыдущему периоду той же длины"
              >
                {card.growth !== null && <TrendIcon className="h-3.5 w-3.5" />}
                {formatGrowthPercent(card.growth)}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
