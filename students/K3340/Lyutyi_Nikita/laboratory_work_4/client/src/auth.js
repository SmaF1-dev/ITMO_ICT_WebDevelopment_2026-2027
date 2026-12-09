import { computed, shallowRef } from 'vue'
import { api, hasToken, setToken } from './api.js'

export const account = shallowRef(null)
export const canWrite = computed(() => account.value?.can_write === true)
let loadingAccount

export async function loadAccount() {
  const [profile, access] = await Promise.all([
    api.get('/auth/users/me/'),
    api.get('/api/access/'),
  ])
  account.value = { ...profile.data, can_write: access.data.can_write }
}

export function restoreAccount() {
  if (account.value || !hasToken()) return Promise.resolve()
  if (!loadingAccount) {
    loadingAccount = loadAccount()
      .catch(() => clearAccount())
      .finally(() => { loadingAccount = undefined })
  }
  return loadingAccount
}

export async function signIn(credentials) {
  const { data } = await api.post('/auth/token/login/', credentials)
  setToken(data.auth_token)
  try {
    await loadAccount()
  } catch (error) {
    clearAccount()
    throw error
  }
}

export async function signOut() {
  try {
    await api.post('/auth/token/logout/')
  } catch (error) {
    if (error.response?.status !== 401) throw error
  }
  clearAccount()
}

function clearAccount() {
  setToken(null)
  account.value = null
}
