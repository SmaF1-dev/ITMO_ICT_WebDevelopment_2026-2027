import { remove } from './api.js'

export function deleteDialog(resource, id, title, message = '') {
  return {
    title,
    message,
    button: 'Удалить',
    color: 'error',
    save: () => remove(resource, id),
  }
}
