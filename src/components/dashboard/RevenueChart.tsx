import { TrendingUp } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { ChartPeriod, Order } from '../../types/dashboard'
import {
  aggregateRevenueByDay,
  aggregateRevenueByMonth,
} from '../../utils/aggregateRevenue'
import { formatCurrency } from '../../utils/format'

interface RevenueChartProps {
  orders: Order[]
  period: ChartPeriod
  onPeriodChange: (period: ChartPeriod) => void
}

const PERIODS: { id: ChartPeriod; label: string }[] = [
  { id: 'week', label: 'Неделя' },
  { id: 'month', label: 'Месяц' },
  { id: 'year', label: 'Год' },
]

export function RevenueChart({
  orders,
  period,
  onPeriodChange,
}: RevenueChartProps) {
  const chartData =
    period === 'year'
      ? aggregateRevenueByMonth(orders)
      : aggregateRevenueByDay(orders)
  const subtitle =
    period === 'year'
      ? 'Продажи по месяцам выбранного диапазона'
      : 'Продажи по дням выбранного диапазона'

  return (
    <div className="h-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Динамика выручки
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg bg-slate-100 p-1 text-xs font-semibold dark:bg-slate-800">
            {PERIODS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onPeriodChange(item.id)}
                className={`rounded-md px-3 py-1.5 transition ${
                  period === item.id
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="hidden rounded-lg bg-blue-50 p-2 text-blue-600 sm:block dark:bg-blue-950/50 dark:text-blue-400">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>
      </div>

      {chartData.length > 0 ? (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#334155"
                opacity={0.15}
              />
              <XAxis
                dataKey="label"
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                tickFormatter={(val: number) =>
                  val >= 1000 ? `${Math.round(val / 1000)}k` : String(val)
                }
              />
              <Tooltip
                formatter={(value) => [
                  formatCurrency(Number(value)),
                  'Выручка',
                ]}
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff',
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#3b82f6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorRevenue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex h-72 w-full flex-col items-center justify-center text-sm text-slate-400">
          <p>Нет данных для построения графика за выбранный период</p>
        </div>
      )}
    </div>
  )
}
