import { units } from './format.js'

const name = { name: 'name', label: 'Название', maxlength: 255, wide: true }
export const directoryData = {
  advertisers: {
    title: 'Рекламодатели',
    singular: 'рекламодателя',
    nameOf: (row) => row.name,
    fields: [name],
    columns: [{ key: 'name', title: 'Рекламодатель' }],
  },
  employees: {
    title: 'Сотрудники',
    singular: 'сотрудника',
    nameOf: (row) => row.last_name + ' ' + row.first_name,
    fields: [
      { name: 'last_name', label: 'Фамилия', maxlength: 100 },
      { name: 'first_name', label: 'Имя', maxlength: 100 },
      { name: 'phone', label: 'Телефон', type: 'tel', maxlength: 30 },
      { name: 'email', label: 'Электронная почта', type: 'email', required: false },
    ],
    columns: [
      { key: 'last_name', title: 'Фамилия' }, { key: 'first_name', title: 'Имя' },
      { key: 'phone', title: 'Телефон' }, { key: 'email', title: 'Электронная почта' },
    ],
  },
  materials: {
    title: 'Материалы',
    singular: 'материал',
    nameOf: (row) => row.name,
    fields: [name, { name: 'unit', label: 'Единица измерения', items: units, wide: true }],
    columns: [{ key: 'name', title: 'Материал' }, { key: 'unit', title: 'Единица измерения' }],
  },
}
