import { date, money } from './format.js'

export const reports = [
  {
    value: 'completed-works', title: 'Выполненные работы', period: 'По дате полной оплаты',
    key: 'work_id',
    columns: [
      { key: 'paid_at', title: 'Дата оплаты', format: (row) => date(row.paid_at) },
      { key: 'advertiser', title: 'Рекламодатель' },
      { key: 'service_id', title: 'Код услуги' },
      { key: 'service', title: 'Услуга' },
      { key: 'employee_last_name', title: 'Фамилия исполнителя' },
      { key: 'cost', title: 'Стоимость', format: (row) => money(row.cost) },
    ],
  },
  {
    value: 'payment-orders', title: 'Платёжные поручения', period: 'По дате выставления поручения',
    columns: [
      { key: 'number', title: 'Номер' },
      { key: 'issued_at', title: 'Дата выставления', format: (row) => date(row.issued_at) },
      { key: 'advertiser', title: 'Рекламодатель' },
      { key: 'services', title: 'Услуги', format: (row) => row.services.join(', ') },
      { key: 'paid', title: 'Состояние', format: (row) => row.paid ? 'Оплачено ' + date(row.paid_at) : 'Ожидает оплаты' },
      { key: 'amount_due', title: 'Сумма', format: (row) => money(row.amount_due) },
    ],
  },
  {
    value: 'advertiser-requests', title: 'Заявки рекламодателей', period: 'По дате заключения договора',
    key: 'request_id',
    columns: [
      { key: 'request_id', title: 'Заявка' },
      { key: 'advertiser', title: 'Рекламодатель' },
      { key: 'submitted_at', title: 'Дата подачи', format: (row) => date(row.submitted_at) },
      { key: 'contract_number', title: 'Договор' },
      { key: 'signed_at', title: 'Дата подписания', format: (row) => date(row.signed_at) },
    ],
  },
  {
    value: 'employee-workload', title: 'Заявки по исполнителям', period: 'По дате полной оплаты',
    key: 'employee_id',
    columns: [
      { key: 'employee', title: 'Исполнитель' },
      { key: 'request_count', title: 'Количество заявок' },
    ],
  },
  {
    value: 'quarterly', title: 'Стоимость работ за квартал', key: 'employee_id',
    columns: [
      { key: 'employee', title: 'Исполнитель' },
      { key: 'requests', title: 'Количество заявок' },
      { key: 'amount', title: 'Стоимость работ', format: (row) => money(row.amount) },
    ],
  },
]
