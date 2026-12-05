import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import type { Order } from '../../types/dashboard'
import { getWeeklyStats } from '../../utils/aggregateDaysOfWeek'
import { formatCurrency } from '../../utils/format'

type StatsMode = 'revenue' | 'count'

interface WeeklyStatsCardProps {
  orders: Order[]
}

export function WeeklyStatsCard({ orders }: WeeklyStatsCardProps) {
  const [mode, setMode] = useState<StatsMode>('revenue')
  const stats = getWeeklyStats(orders)

  const maxVal = Math.max(
    ...stats.map((stat) => (mode === 'revenue' ? stat.revenue : stat.count)),
    1,
  )
  const totalPeriodRevenue = orders.reduce((sum, order) => sum + order.amount, 0)
  const totalPeriodCount = orders.length

  const peakDay = stats.reduce((prev, curr) => {
    const currVal = mode === 'revenue' ? curr.revenue : curr.count
    const prevVal = mode === 'revenue' ? prev.revenue : prev.count
    return currVal > prevVal ? curr : prev
  }, stats[0])

  return (
    <div className="h-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Активность по дням недели
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Динамика по выбранному периоду
            </p>
          </div>
        </div>

        <div className="flex items-center rounded-lg bg-slate-100 p-1 text-xs font-medium dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setMode('revenue')}
            className={`rounded-md px-3 py-1.5 transition ${
              mode === 'revenue'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Выручка
          </button>
          <button
            type="button"
            onClick={() => setMode('count')}
            className={`rounded-md px-3 py-1.5 transition ${
              mode === 'count'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Заказы
          </button>
        </div>
      </div>

      <div className="grid h-36 grid-cols-7 items-end gap-2 border-b border-slate-100 pt-6 pb-2 dark:border-slate-800">
        {stats.map((stat) => {
          const currentVal = mode === 'revenue' ? stat.revenue : stat.count
          const heightPercent = Math.round((currentVal / maxVal) * 100)
          const isPeak =
            peakDay.dayIndex === stat.dayIndex && currentVal > 0

          return (
            <div
              key={stat.dayName}
              className="group relative flex h-full flex-col items-center justify-end"
            >
              <div className="pointer-events-none absolute -top-12 z-10 rounded-md bg-slate-900 px-2.5 py-1 text-xs whitespace-nowrap text-white opacity-0 shadow-lg transition group-hover:opacity-100">
                {stat.dayName}: {stat.count} зак. • {formatCurrency(stat.revenue)}
              </div>

              <div className="flex h-full w-full max-w-[36px] items-end overflow-hidden rounded-t-md bg-slate-100 dark:bg-slate-800">
                <div
                  className={`w-full rounded-t-md transition-all duration-500 ${
                    isPeak
                      ? 'bg-emerald-600 hover:bg-emerald-500'
                      : 'bg-blue-600 hover:bg-blue-500 dark:bg-blue-500'
                  }`}
                  style={{ height: `${Math.max(heightPercent, 4)}%` }}
                />
              </div>
              <span className="mt-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                {stat.dayName}
              </span>
            </div>
          )
        })}
      </div>

      <div className="mt-4 flex flex-col items-start justify-between gap-2 text-xs text-slate-500 sm:flex-row sm:items-center dark:text-slate-400">
        <div>
          Пиковый день:{' '}
          <b className="text-slate-900 dark:text-white">
            {peakDay.dayName} (
            {mode === 'revenue'
              ? formatCurrency(peakDay.revenue)
              : `${peakDay.count} зак.`}
            )
          </b>
        </div>
        <div>
          Всего за выборку:{' '}
          <b className="text-slate-900 dark:text-white">
            {mode === 'revenue'
              ? formatCurrency(totalPeriodRevenue)
              : `${totalPeriodCount} зак.`}
          </b>
        </div>
      </div>
    </div>
  )
}
