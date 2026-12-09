import Decimal from 'decimal.js'

const integerFormat = new Intl.NumberFormat('ru-RU')
const MaterialDecimal = Decimal.clone({ precision: 24 })

export function money(value) {
  if (value == null) return '-'
  const [rubles, kopecks] = new Decimal(value).toFixed(2).split('.')
  const groupedRubles = integerFormat.format(BigInt(rubles)).replace(/\s/g, ' ')
  return groupedRubles + ',' + kopecks + ' ₽'
}

export const date = (value) => value ? value.slice(0, 10).split('-').reverse().join('.') : '-'
export const day = (value) => value?.slice(0, 10) || ''
export const employeeName = (employee) => [employee?.last_name, employee?.first_name].filter(Boolean).join(' ')
export const multiply = (left, right) => new MaterialDecimal(left).times(right).toFixed()

export function today() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const dayOfMonth = String(now.getDate()).padStart(2, '0')
  return [now.getFullYear(), month, dayOfMonth].join('-')
}

export const units = ['шт.', 'м²', 'час', 'м', 'пог. м', 'кг', 'г', 'л', 'мл', 'м³', 'ед.', 'экз.']

export function labelWithUnit(name, unit) {
  const label = name.trim()
  const existingUnit = label.match(/\(([^()]*)\)$/)?.[1].trim()
  if (existingUnit?.toLocaleLowerCase('ru') === unit.toLocaleLowerCase('ru')) return label
  return label + ' (' + unit + ')'
}

export const phases = {
  new: ['Новая', 'grey-darken-1'],
  contracted: ['Договор заключён', 'blue-darken-2'],
  awaiting_payment: ['Ожидает оплаты', 'amber-darken-4'],
  completed: ['Выполнена', 'green-darken-3'],
}
