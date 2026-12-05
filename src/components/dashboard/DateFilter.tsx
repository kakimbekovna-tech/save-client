import { Calendar, X } from 'lucide-react'
import type { ChartPeriod } from '../../types/dashboard'
import { getChartPeriodRange } from '../../utils/aggregateRevenue'

interface DateFilterProps {
  startDate: string
  endDate: string
  activePeriod: ChartPeriod | null
  onPeriodChange: (period: ChartPeriod) => void
  onStartDateChange: (val: string) => void
  onEndDateChange: (val: string) => void
  onReset: () => void
}

const PRESETS: { id: ChartPeriod; label: string }[] = [
  { id: 'week', label: 'Неделя' },
  { id: 'month', label: 'Месяц' },
  { id: 'year', label: 'Год' },
]

export function DateFilter({
  startDate,
  endDate,
  activePeriod,
  onPeriodChange,
  onStartDateChange,
  onEndDateChange,
  onReset,
}: DateFilterProps) {
  const hasRange = Boolean(startDate || endDate)

  return (
    <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200/80 bg-white/90 p-4 shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
        <Calendar className="h-4 w-4 text-blue-500" />
        <span>Диапазон дат:</span>
      </div>

      <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
        {PRESETS.map((preset) => {
          const range = getChartPeriodRange(preset.id)
          const isActive =
            activePeriod === preset.id ||
            (startDate === range.start && endDate === range.end)

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onPeriodChange(preset.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {preset.label}
            </button>
          )
        })}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="date"
          value={startDate}
          max={endDate || undefined}
          onChange={(e) => onStartDateChange(e.target.value)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        <span className="text-slate-400">—</span>
        <input
          type="date"
          value={endDate}
          min={startDate || undefined}
          onChange={(e) => onEndDateChange(e.target.value)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
      </div>

      {hasRange && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
          Сбросить
        </button>
      )}
    </div>
  )
}
