import { useEffect, useId, useMemo, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  Briefcase,
  DollarSign,
  FileText,
  Phone,
  Plus,
  Save,
  User,
  X,
} from 'lucide-react'
import type { Order, OrderStatus } from '../../types/dashboard'
import { createOrderId, formatLocalDateTime } from '../../utils/ordersStorage'

interface OrderModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (order: Order) => void
  editingOrder?: Order | null
  existingOrders: Order[]
  availableServices: string[]
}

interface FormState {
  clientName: string
  phone: string
  service: string
  customService: string
  amount: string
  status: OrderStatus
  notes: string
}

const CUSTOM_SERVICE = '__custom__'

function createEmptyForm(defaultService: string): FormState {
  return {
    clientName: '',
    phone: '+7 ',
    service: defaultService || CUSTOM_SERVICE,
    customService: '',
    amount: '',
    status: 'Новый',
    notes: '',
  }
}

function createFormFromOrder(
  order: Order,
  availableServices: string[],
): FormState {
  const known = availableServices.includes(order.service)
  return {
    clientName: order.clientName,
    phone: order.phone,
    service: known ? order.service : CUSTOM_SERVICE,
    customService: known ? '' : order.service,
    amount: String(order.amount),
    status: order.status,
    notes: order.notes ?? '',
  }
}

function isPhoneFilled(phone: string): boolean {
  const digits = phone.replace(/\D/g, '')
  return digits.length >= 11
}

interface OrderModalFormProps {
  onClose: () => void
  onSave: (order: Order) => void
  editingOrder?: Order | null
  existingOrders: Order[]
  availableServices: string[]
}

function OrderModalForm({
  onClose,
  onSave,
  editingOrder,
  existingOrders,
  availableServices,
}: OrderModalFormProps) {
  const titleId = useId()
  const defaultService = availableServices[0] ?? CUSTOM_SERVICE
  const [form, setForm] = useState<FormState>(() =>
    editingOrder
      ? createFormFromOrder(editingOrder, availableServices)
      : createEmptyForm(defaultService),
  )
  const [error, setError] = useState('')

  const serviceOptions = useMemo(() => {
    const unique = [...new Set(availableServices.filter(Boolean))]
    return unique
  }, [availableServices])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const resolveService = () => {
    if (form.service === CUSTOM_SERVICE) {
      return form.customService.trim()
    }
    return form.service.trim()
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setError('')

    const service = resolveService()

    if (!form.clientName.trim() || !form.amount.trim() || !service) {
      setError('Пожалуйста, заполните обязательные поля (имя, услуга, сумма).')
      return
    }

    if (!isPhoneFilled(form.phone)) {
      setError('Укажите полный номер телефона Казахстана (+7 и 10 цифр).')
      return
    }

    const numericAmount = Number(form.amount)
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Сумма должна быть положительным числом в тенге.')
      return
    }

    const order: Order = {
      id: editingOrder
        ? editingOrder.id
        : createOrderId(existingOrders),
      clientName: form.clientName.trim(),
      phone: form.phone.trim(),
      service,
      amount: numericAmount,
      date: editingOrder ? editingOrder.date : formatLocalDateTime(),
      status: form.status,
      notes: form.notes.trim() || undefined,
    }

    onSave(order)
    onClose()
  }

  return (
    <div
      className="animate-fadeIn fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-xs"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="my-4 w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <h3
              id={titleId}
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              {editingOrder
                ? `Редактирование заказа ${editingOrder.id}`
                : 'Новый заказ'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {editingOrder
                ? 'Измените данные существующего заказа'
                : 'Заполните информацию для добавления в базу'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="rounded-lg p-2 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Имя клиента *
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <User className="h-4 w-4" />
              </span>
              <input
                type="text"
                autoFocus
                value={form.clientName}
                onChange={(e) => updateField('clientName', e.target.value)}
                placeholder="Имя Фамилия"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Телефон *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Phone className="h-4 w-4" />
                </span>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+7 (701) 000-00-00"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Сумма (₸) *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <DollarSign className="h-4 w-4" />
                </span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={form.amount}
                  onChange={(e) => updateField('amount', e.target.value)}
                  placeholder="50000"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Услуга / Товар *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Briefcase className="h-4 w-4" />
                </span>
                <select
                  value={form.service}
                  onChange={(e) => updateField('service', e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {serviceOptions.map((service) => (
                    <option key={service} value={service}>
                      {service}
                    </option>
                  ))}
                  <option value={CUSTOM_SERVICE}>Другая услуга…</option>
                </select>
              </div>
              {form.service === CUSTOM_SERVICE && (
                <input
                  type="text"
                  value={form.customService}
                  onChange={(e) => updateField('customService', e.target.value)}
                  placeholder="Название услуги"
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Статус
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  updateField('status', e.target.value as OrderStatus)
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="Новый">Новый</option>
                <option value="В работе">В работе</option>
                <option value="Оплачен">Оплачен</option>
                <option value="Отменен">Отменен</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Примечания / Комментарий
            </label>
            <div className="relative">
              <span className="absolute top-3 left-3 text-slate-400">
                <FileText className="h-4 w-4" />
              </span>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="Дополнительные детали заказа..."
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
            >
              {editingOrder ? (
                <Save className="h-4 w-4" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              {editingOrder ? 'Сохранить изменения' : 'Создать заказ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function OrderModal({
  isOpen,
  onClose,
  onSave,
  editingOrder,
  existingOrders,
  availableServices,
}: OrderModalProps) {
  if (!isOpen) return null

  return (
    <OrderModalForm
      key={editingOrder?.id ?? 'create'}
      onClose={onClose}
      onSave={onSave}
      editingOrder={editingOrder}
      existingOrders={existingOrders}
      availableServices={availableServices}
    />
  )
}
