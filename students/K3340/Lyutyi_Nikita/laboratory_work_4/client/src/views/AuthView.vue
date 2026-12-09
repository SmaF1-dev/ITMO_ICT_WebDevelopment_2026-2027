<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, errorMessage } from '../api.js'
import { signIn } from '../auth.js'

const route = useRoute()
const router = useRouter()
const registering = computed(() => route.name === 'register')
const form = reactive({ username: '', email: '', password: '', re_password: '' })
const pending = ref(false)
const error = ref('')

async function submit() {
  if (pending.value) return
  const username = form.username.trim()
  if (!username) {
    error.value = 'Введите имя пользователя.'
    return
  }
  if (registering.value && form.password !== form.re_password) {
    error.value = 'Пароли должны совпадать.'
    return
  }
  pending.value = true
  error.value = ''
  try {
    const credentials = { username, password: form.password }
    if (registering.value) {
      await api.post('/auth/users/', { ...credentials, email: form.email.trim(), re_password: form.re_password })
      await router.replace({ name: 'login', query: { registered: '1' } })
    } else {
      await signIn(credentials)
      const next = route.query.next
      await router.replace(typeof next === 'string' && /^\/(?!\/)/.test(next) ? next : '/requests')
    }
  } catch (cause) {
    error.value = errorMessage(cause)
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <v-card variant="outlined" class="auth-card">
    <p class="auth-brand">Рекламное агентство "Луч"</p>
    <h1 class="mb-5">{{ registering ? 'Регистрация' : 'Вход' }}</h1>
    <v-alert v-if="route.query.registered === '1'" type="success" variant="tonal" class="status">
      Аккаунт создан. Войдите с новым именем пользователя и паролем.
    </v-alert>
    <v-alert v-if="error" type="error" variant="tonal" class="status">{{ error }}</v-alert>
    <form @submit.prevent="submit">
      <v-text-field v-model="form.username" label="Имя пользователя" required
        autocomplete="username" variant="outlined" :disabled="pending" />
      <v-text-field v-if="registering" v-model="form.email" label="Электронная почта"
        type="email" autocomplete="email" variant="outlined" :disabled="pending" />
      <v-text-field v-model="form.password" label="Пароль" type="password" required
        :autocomplete="registering ? 'new-password' : 'current-password'" variant="outlined" :disabled="pending" />
      <v-text-field v-if="registering" v-model="form.re_password" label="Повтор пароля" type="password"
        required autocomplete="new-password" variant="outlined" :disabled="pending" />
      <v-btn type="submit" color="primary" block :loading="pending">
        {{ registering ? 'Зарегистрироваться' : 'Войти' }}
      </v-btn>
    </form>
    <RouterLink class="link d-inline-block mt-4" :to="registering ? '/login' : '/register'">
      {{ registering ? 'Вернуться ко входу' : 'Создать аккаунт' }}
    </RouterLink>
  </v-card>
</template>
