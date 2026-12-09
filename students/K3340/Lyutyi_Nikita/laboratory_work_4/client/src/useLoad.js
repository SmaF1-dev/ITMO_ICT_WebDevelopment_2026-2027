import { onScopeDispose, ref, shallowRef } from 'vue'
import { errorMessage } from './api.js'

export function useLoad(fetchData, initial = null) {
  const data = shallowRef(initial)
  const loading = ref(false)
  const error = ref('')
  let revision = 0

  async function load() {
    const current = ++revision
    loading.value = true
    error.value = ''
    try {
      const result = await fetchData()
      if (current === revision) data.value = result
    } catch (cause) {
      if (current === revision) error.value = errorMessage(cause)
    } finally {
      if (current === revision) loading.value = false
    }
  }

  onScopeDispose(() => { revision += 1 })
  return { data, loading, error, load }
}
