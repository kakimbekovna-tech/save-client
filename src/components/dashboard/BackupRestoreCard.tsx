import { useRef, type ChangeEvent } from 'react'
import { Database, Download, Upload } from 'lucide-react'
import type { Order } from '../../types/dashboard'
import {
  exportOrdersBackup,
  parseOrdersBackup,
} from '../../utils/backupRestore'

interface BackupRestoreCardProps {
  orders: Order[]
  onRestore: (restoredOrders: Order[]) => void
}

export function BackupRestoreCard({
  orders,
  onRestore,
}: BackupRestoreCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (
      !window.confirm(
        'Внимание! Восстановление данных из бэкапа заменит текущий список заказов. Продолжить?',
      )
    ) {
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    try {
      const loadedOrders = await parseOrdersBackup(file)
      onRestore(loadedOrders)
      alert(`Успешно восстановлено заказов: ${loadedOrders.length}`)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Неизвестная ошибка'
      alert(`Ошибка импорта: ${message}`)
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
          <Database className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Резервная копия базы (JSON)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Бэкап и восстановление всех данных заказов · сейчас {orders.length}{' '}
            зак.
          </p>
        </div>
      </div>

      <div className="flex w-full items-center gap-2.5 sm:w-auto">
        <button
          type="button"
          onClick={() => exportOrdersBackup(orders)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200 sm:flex-none dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          title="Скачать JSON-файл бэкапа"
        >
          <Download className="h-4 w-4" />
          Скачать бэкап
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-blue-200/60 bg-blue-50 px-4 py-2.5 text-sm font-medium text-blue-700 transition hover:bg-blue-100 sm:flex-none dark:border-blue-800/50 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-900/50"
          title="Загрузить данные из бэкапа"
        >
          <Upload className="h-4 w-4" />
          Восстановить
        </button>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".json,application/json"
          className="hidden"
        />
      </div>
    </div>
  )
}
