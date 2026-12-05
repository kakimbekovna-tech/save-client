import { useCallback, useEffect, useMemo, useState } from 'react'
import { FileDown, Plus, Printer } from 'lucide-react'
import type { ChartPeriod, Order, OrderStatus } from '../../types/dashboard'
import { getChartPeriodRange } from '../../utils/aggregateRevenue'
import { exportOrdersToCSV } from '../../utils/exportCsv'
import {
  getOrderDateKey,
  loadOrders,
  saveOrders,
} from '../../utils/ordersStorage'
import { printOrdersReport } from '../../utils/printReport'
import { BackupRestoreCard } from './BackupRestoreCard'
import { DateFilter } from './DateFilter'
import { DeleteConfirmModal } from './DeleteConfirmModal'
import { KpiCards } from './KpiCards'
import { OrderModal } from './OrderModal'
import { OrdersTable } from './OrdersTable'
import { OrderStatusCard } from './OrderStatusCard'
import { RevenueChart } from './RevenueChart'
import { TopServicesCard } from './TopServicesCard'
import { WeeklyStatsCard } from './WeeklyStatsCard'

export function Dashboard() {
  const [orders, setOrders] = useState<Order[]>(() => loadOrders())
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingOrder, setEditingOrder] = useState<Order | null>(null)
  const [deleteModalOrder, setDeleteModalOrder] = useState<Order | null>(null)
  const [chartPeriod, setChartPeriod] = useState<ChartPeriod>('week')
  const [startDate, setStartDate] = useState(() => getChartPeriodRange('week').start)
  const [endDate, setEndDate] = useState(() => getChartPeriodRange('week').end)
  const [statusFilter, setStatusFilter] = useState<OrderStatus | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    saveOrders(orders)
  }, [orders])

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false)
    setEditingOrder(null)
  }, [])

  const handleSaveOrder = (savedOrder: Order) => {
    setOrders((prev) => {
      const exists = prev.some((order) => order.id === savedOrder.id)
      if (exists) {
        return prev.map((order) =>
          order.id === savedOrder.id ? savedOrder : order,
        )
      }
      return [savedOrder, ...prev]
    })
  }

  const handleStatusChange = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status } : order,
      ),
    )
  }

  const handleDeleteClick = (order: Order) => {
    setDeleteModalOrder(order)
  }

  const handleConfirmDelete = (orderId: string) => {
    setOrders((prev) => prev.filter((order) => order.id !== orderId))
  }

  const handleOpenCreateModal = () => {
    setEditingOrder(null)
    setIsModalOpen(true)
  }

  const handleOpenEditModal = (order: Order) => {
    setEditingOrder(order)
    setIsModalOpen(true)
  }

  const handleRestoreOrders = (restoredOrders: Order[]) => {
    setOrders(restoredOrders)
    const range = getChartPeriodRange('week')
    setChartPeriod('week')
    setStartDate(range.start)
    setEndDate(range.end)
    setStatusFilter(null)
    setSearchQuery('')
  }

  const handleChartPeriodChange = (period: ChartPeriod) => {
    const range = getChartPeriodRange(period)
    setChartPeriod(period)
    setStartDate(range.start)
    setEndDate(range.end)
  }

  const filteredByDateOrders = useMemo(() => {
    const from = startDate && endDate && startDate > endDate ? endDate : startDate
    const to = startDate && endDate && startDate > endDate ? startDate : endDate

    return orders.filter((order) => {
      const orderDate = getOrderDateKey(order.date)
      if (from && orderDate < from) return false
      if (to && orderDate > to) return false
      return true
    })
  }, [orders, startDate, endDate])

  const filteredOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return filteredByDateOrders.filter((order) => {
      if (statusFilter && order.status !== statusFilter) return false
      if (!query) return true

      return (
        order.clientName.toLowerCase().includes(query) ||
        order.id.toLowerCase().includes(query) ||
        order.service.toLowerCase().includes(query) ||
        order.phone.toLowerCase().includes(query)
      )
    })
  }, [filteredByDateOrders, statusFilter, searchQuery])

  const reportFilterTitle = useMemo(() => {
    const parts: string[] = []
    if (startDate || endDate) {
      parts.push(`даты ${startDate || '…'} — ${endDate || '…'}`)
    }
    parts.push(statusFilter ?? 'Все статусы')
    if (searchQuery.trim()) {
      parts.push(`поиск «${searchQuery.trim()}»`)
    }
    return parts.join(' · ')
  }, [startDate, endDate, statusFilter, searchQuery])

  const availableServices = useMemo(() => {
    const fromOrders = orders
      .map((order) => order.service.trim())
      .filter(Boolean)
    const defaults = [
      'Диагностика авто',
      'Замена масла',
      'Стрижка и укладка',
      'Консультация курса',
      'Маникюр комплекс',
      'Шиномонтаж 4 колеса',
    ]
    return [...new Set([...fromOrders, ...defaults])].sort((a, b) =>
      a.localeCompare(b, 'ru'),
    )
  }, [orders])

  return (
    <div className="dashboard-shell min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Save Client · Analytics
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Панель управления операциями и ключевыми метриками бизнеса
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                exportOrdersToCSV(filteredOrders, 'save_client_report')
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
              title="Скачать отфильтрованный список в CSV"
            >
              <FileDown className="h-4 w-4" />
              Экспорт в CSV ({filteredOrders.length})
            </button>

            <button
              type="button"
              onClick={() =>
                printOrdersReport(filteredOrders, reportFilterTitle)
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
              title="Печать или сохранение отчета в PDF"
            >
              <Printer className="h-4 w-4" />
              Печать
            </button>

            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Добавить заказ
            </button>
          </div>
        </header>

        <BackupRestoreCard orders={orders} onRestore={handleRestoreOrders} />

        <DateFilter
          startDate={startDate}
          endDate={endDate}
          activePeriod={chartPeriod}
          onPeriodChange={handleChartPeriodChange}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          onReset={() => handleChartPeriodChange('week')}
        />

        <KpiCards
          orders={filteredByDateOrders}
          allOrders={orders}
          startDate={startDate}
          endDate={endDate}
        />

        <div className="mb-6">
          <RevenueChart
            orders={filteredByDateOrders}
            period={chartPeriod}
            onPeriodChange={handleChartPeriodChange}
          />
        </div>

        <div className="mb-6">
          <TopServicesCard orders={filteredByDateOrders} />
        </div>

        <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <OrderStatusCard
            orders={filteredByDateOrders}
            selectedStatus={statusFilter}
            onSelectStatus={setStatusFilter}
          />
          <WeeklyStatsCard orders={filteredByDateOrders} />
        </div>

        <OrdersTable
          orders={filteredOrders}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          onEditOrder={handleOpenEditModal}
          onDeleteOrder={handleDeleteClick}
          onStatusChange={handleStatusChange}
        />

        <OrderModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSave={handleSaveOrder}
          editingOrder={editingOrder}
          existingOrders={orders}
          availableServices={availableServices}
        />

        <DeleteConfirmModal
          isOpen={Boolean(deleteModalOrder)}
          order={deleteModalOrder}
          onClose={() => setDeleteModalOrder(null)}
          onConfirm={handleConfirmDelete}
        />
      </div>
    </div>
  )
}

export default Dashboard
