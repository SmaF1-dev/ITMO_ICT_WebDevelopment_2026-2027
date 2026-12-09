import { units } from './format.js'

export function serviceFields(categories) {
  return [
    { name: 'category', label: 'Категория', items: categories.map((row) => ({ title: row.name, value: row.id })), wide: true },
    { name: 'name', label: 'Название услуги', maxlength: 255, wide: true },
    { name: 'unit', label: 'Единица измерения', items: units },
    { name: 'current_price', label: 'Текущая цена', type: 'number', min: '0', step: '0.01' },
  ]
}
