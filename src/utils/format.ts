export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('ru-RU').format(amount) + ' ₸'
}

export const formatGrowthPercent = (value: number | null): string => {
  if (value === null) return 'н/д'
  const sign = value > 0 ? '+' : ''
  return `${sign}${value}%`
}
