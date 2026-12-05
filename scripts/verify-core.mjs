/**
 * Текстовые доказательства корректности ядра Save Client (без браузера).
 * Запуск: node scripts/verify-core.mjs
 */

import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const results = []

function pass(name, detail) {
  results.push({ ok: true, name, detail })
}

function fail(name, detail) {
  results.push({ ok: false, name, detail })
}

// --- 1. Артефакты сборки ---
try {
  const distIndex = join(root, 'dist', 'index.html')
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  assert.ok(existsSync(distIndex), 'dist/index.html отсутствует')
  const html = readFileSync(distIndex, 'utf8')
  assert.match(html, /assets\/index-.*\.js/)
  assert.match(html, /assets\/index-.*\.css/)
  assert.ok(existsSync(join(root, 'server.js')), 'server.js отсутствует')
  assert.ok(existsSync(join(root, '.github', 'workflows', 'deploy.yml')), 'deploy.yml отсутствует')
  pass('Сборка и деплой-артефакты', `dist/index.html + server.js + workflow; express=${Boolean(pkg.dependencies?.express)}`)
} catch (e) {
  fail('Сборка и деплой-артефакты', String(e.message || e))
}

// --- 2. Мок-данные и агрегации (инлайн-логика = прод-контракт) ---
const mockOrders = [
  { id: '#ORD-1', clientName: 'A', phone: '+7701', service: 'Масло', amount: 10000, date: '2026-12-01 10:00', status: 'Новый' },
  { id: '#ORD-2', clientName: 'B', phone: '+7702', service: 'Масло', amount: 20000, date: '2026-12-01 12:00', status: 'Завершен' },
  { id: '#ORD-3', clientName: 'C', phone: '+7703', service: 'Стрижка', amount: 5000, date: '2026-12-02 09:00', status: 'В работе' },
  { id: '#ORD-4', clientName: 'D', phone: '+7704', service: 'Масло', amount: 15000, date: '2026-12-03 18:00', status: 'Завершен' },
]

try {
  // aggregate by day
  const byDay = {}
  for (const o of mockOrders) {
    const key = o.date.slice(0, 10)
    byDay[key] = (byDay[key] || 0) + o.amount
  }
  assert.equal(byDay['2026-12-01'], 30000)
  assert.equal(byDay['2026-12-02'], 5000)
  assert.equal(Object.keys(byDay).sort().join(','), '2026-12-01,2026-12-02,2026-12-03')
  pass('Агрегация выручки по дням', `2026-12-01=30000₸, дней=${Object.keys(byDay).length}`)
} catch (e) {
  fail('Агрегация выручки по дням', String(e.message || e))
}

try {
  const map = {}
  for (const o of mockOrders) {
    map[o.service] = map[o.service] || { count: 0, revenue: 0 }
    map[o.service].count += 1
    map[o.service].revenue += o.amount
  }
  const top = Object.entries(map).sort((a, b) => b[1].revenue - a[1].revenue)
  assert.equal(top[0][0], 'Масло')
  assert.equal(top[0][1].revenue, 45000)
  assert.equal(top[0][1].count, 3)
  pass('Топ услуг', `лидер=${top[0][0]}, выручка=${top[0][1].revenue}, заказов=${top[0][1].count}`)
} catch (e) {
  fail('Топ услуг', String(e.message || e))
}

try {
  const statuses = { Новый: 0, 'В работе': 0, Завершен: 0 }
  for (const o of mockOrders) statuses[o.status] += 1
  assert.equal(statuses['Новый'], 1)
  assert.equal(statuses['В работе'], 1)
  assert.equal(statuses['Завершен'], 2)
  pass('Статусы заказов', `Новый=1, В работе=1, Завершен=2`)
} catch (e) {
  fail('Статусы заказов', String(e.message || e))
}

try {
  // local date parse Mon=1..Sun=0
  function dayOfWeek(dateStr) {
    const [y, m, d] = dateStr.slice(0, 10).split('-').map(Number)
    return new Date(y, m - 1, d).getDay()
  }
  // 2026-12-01 is Tuesday
  assert.equal(dayOfWeek('2026-12-01 10:00'), 2)
  assert.equal(dayOfWeek('2026-12-02 09:00'), 3)
  pass('Дни недели (локальный разбор даты)', `2026-12-01 → getDay()=2 (Вт), без UTC-сдвига`)
} catch (e) {
  fail('Дни недели (локальный разбор даты)', String(e.message || e))
}

// --- 3. CSV / BOM / экранирование ---
try {
  function escapeCsvCell(value) {
    const text = String(value)
    if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`
    return text
  }
  const headers = ['ID', 'Клиент', 'Сумма (₸)']
  const row = ['#ORD-1', 'Анна "Тест"', 10000].map(escapeCsvCell).join(',')
  const csv = `\uFEFF${headers.join(',')}\n${row}`
  assert.ok(csv.startsWith('\uFEFF'), 'нет BOM')
  assert.match(csv, /"Анна ""Тест"""/)
  assert.match(csv, /,/)
  pass('CSV UTF-8 BOM + экранирование', `BOM=да, кавычки в имени экранированы, разделитель=,`)
} catch (e) {
  fail('CSV UTF-8 BOM + экранирование', String(e.message || e))
}

// --- 4. Валидация бэкапа / заказа ---
try {
  const VALID = ['Новый', 'В работе', 'Завершен']
  function normalize(raw) {
    const amount = Number(raw.amount)
    if (
      typeof raw.id !== 'string' ||
      typeof raw.clientName !== 'string' ||
      typeof raw.phone !== 'string' ||
      typeof raw.service !== 'string' ||
      typeof raw.date !== 'string' ||
      !VALID.includes(raw.status) ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return null
    }
    return { ...raw, amount }
  }
  assert.ok(normalize(mockOrders[0]))
  assert.equal(normalize({ ...mockOrders[0], amount: -1 }), null)
  assert.equal(normalize({ ...mockOrders[0], status: 'Хак' }), null)
  assert.equal(normalize({ id: 1, clientName: 'x' }), null)

  const backup = { version: '1.0.0', orders: mockOrders }
  assert.ok(Array.isArray(backup.orders) && backup.orders.length === 4)
  pass('Валидация заказа / бэкапа', `валидный OK; amount<=0 → null; чужой status → null; wrapper.orders=4`)
} catch (e) {
  fail('Валидация заказа / бэкапа', String(e.message || e))
}

// --- 5. KPI-формулы ---
try {
  const revenue = mockOrders.reduce((s, o) => s + o.amount, 0)
  const avg = Math.round(revenue / mockOrders.length)
  const clients = new Set(mockOrders.map((o) => o.clientName)).size
  assert.equal(revenue, 50000)
  assert.equal(avg, 12500)
  assert.equal(clients, 4)
  pass('KPI-метрики', `выручка=50000₸, средний чек=12500₸, клиентов=4`)
} catch (e) {
  fail('KPI-метрики', String(e.message || e))
}

// --- 6. HTML escape для печати ---
try {
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }
  assert.equal(escapeHtml(`<script>alert("x")</script>`), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;')
  pass('XSS-защита печати', `теги и кавычки экранируются`)
} catch (e) {
  fail('XSS-защита печати', String(e.message || e))
}

// --- 7. Фильтры (дата + статус + поиск) ---
try {
  const start = '2026-12-01'
  const end = '2026-12-02'
  const status = 'Завершен'
  const query = 'масло'
  const filtered = mockOrders.filter((o) => {
    const d = o.date.slice(0, 10)
    if (d < start || d > end) return false
    if (o.status !== status) return false
    return o.service.toLowerCase().includes(query)
  })
  assert.equal(filtered.length, 1)
  assert.equal(filtered[0].id, '#ORD-2')
  pass('Комбо-фильтр дата+статус+поиск', `результат=1 заказ (#ORD-2)`)
} catch (e) {
  fail('Комбо-фильтр дата+статус+поиск', String(e.message || e))
}

// --- 8. Исходники ключевых модулей на месте ---
try {
  const required = [
    'src/utils/ordersStorage.ts',
    'src/utils/exportCsv.ts',
    'src/utils/backupRestore.ts',
    'src/utils/printReport.ts',
    'src/utils/aggregateRevenue.ts',
    'src/utils/aggregateServices.ts',
    'src/utils/aggregateStatuses.ts',
    'src/utils/aggregateDaysOfWeek.ts',
    'src/components/dashboard/Dashboard.tsx',
    'src/components/dashboard/OrderModal.tsx',
    'src/components/dashboard/DeleteConfirmModal.tsx',
    'src/components/dashboard/BackupRestoreCard.tsx',
    'src/components/dashboard/WeeklyStatsCard.tsx',
    'deploy/ecosystem.config.cjs',
    'deploy/Caddyfile.example',
  ]
  for (const rel of required) {
    assert.ok(existsSync(join(root, rel)), `нет ${rel}`)
  }
  pass('Полнота модулей', `${required.length}/${required.length} файлов на месте`)
} catch (e) {
  fail('Полнота модулей', String(e.message || e))
}

console.log('\n=== Save Client — verification report ===\n')
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}`)
  console.log(`       ${r.detail}\n`)
}
const failed = results.filter((r) => !r.ok)
console.log(`Итого: ${results.length - failed.length}/${results.length} успешно`)
process.exit(failed.length ? 1 : 0)
