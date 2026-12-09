import axios from 'axios'

const tokenKey = 'luch-session-token'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000',
  timeout: 10000,
  headers: { Accept: 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(tokenKey)
  if (token) config.headers.Authorization = 'Token ' + token
  return config
})

export function setToken(token) {
  if (token) sessionStorage.setItem(tokenKey, token)
  else sessionStorage.removeItem(tokenKey)
}

export function hasToken() {
  return Boolean(sessionStorage.getItem(tokenKey))
}

export async function list(resource) {
  const url = '/api/' + resource + '/'
  const { data } = await api.get(url)
  if (Array.isArray(data)) return data

  const rows = [...data.results]
  let next = data.next
  while (next) {
    // Берём параметры из next и сохраняем исходный адрес ресурса.
    const page = new URL(next, window.location.origin)
    const { data: result } = await api.get(url + page.search)
    rows.push(...result.results)
    next = result.next
  }
  return rows
}

export async function get(resource, id) {
  const { data } = await api.get('/api/' + resource + '/' + encodeURIComponent(id) + '/')
  return data
}

export async function save(resource, values, id) {
  const collection = '/api/' + resource + '/'
  const response = id == null
    ? await api.post(collection, values)
    : await api.patch(collection + encodeURIComponent(id) + '/', values)
  return response.data
}

export async function remove(resource, id) {
  await api.delete('/api/' + resource + '/' + encodeURIComponent(id) + '/')
}

const labels = {
  advertiser: 'Рекламодатель', name: 'Название', username: 'Имя пользователя',
  email: 'Электронная почта', phone: 'Телефон', contact_person: 'Контактное лицо',
  contact_phone: 'Телефон', contact_email: 'Электронная почта', quantity: 'Количество',
  agreed_unit_price: 'Согласованная цена', current_price: 'Цена', unit: 'Единица измерения',
  signed_at: 'Дата подписания', issued_at: 'Дата выставления', paid_at: 'Дата оплаты',
  contract_number: 'Номер договора', document_number: 'Номер поручения',
  quantity_per_unit: 'Норма расхода', current_password: 'Текущий пароль',
  new_password: 'Новый пароль', password: 'Пароль', re_password: 'Повтор пароля',
}

export function errorMessage(error) {
  const status = error.response?.status
  const data = error.response?.data
  if (status === 401) return 'Войдите в систему, чтобы продолжить.'
  if (status === 403) return 'Для этого действия нужны права сотрудника.'
  if (status === 404) return 'Запись не найдена.'
  if (status >= 500) return 'Ошибка сервера. Повторите попытку позже.'
  if (typeof data === 'string') return data
  if (Array.isArray(data)) return data.join(' ')
  if (data && typeof data === 'object') {
    return Object.entries(data).map(([field, messages]) => {
      const message = [messages].flat().join(' ')
      if (field === 'detail' || field === 'non_field_errors') return message
      return (labels[field] || field) + ': ' + message
    }).join(' ')
  }
  if (!error.isAxiosError && error.message) return error.message
  return 'Не удалось связаться с сервером. Проверьте его запуск и повторите попытку.'
}
