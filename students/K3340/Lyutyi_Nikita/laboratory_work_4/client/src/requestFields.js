export function requestFields(advertisers) {
  return [
    { name: 'advertiser', label: 'Рекламодатель', items: advertisers.map(({ id, name }) => ({ value: id, title: name })), wide: true },
    { name: 'contact_person', label: 'Контактное лицо', maxlength: 150, wide: true },
    { name: 'contact_phone', label: 'Телефон', type: 'tel', maxlength: 30 },
    { name: 'contact_email', label: 'Электронная почта', type: 'email' },
  ]
}
