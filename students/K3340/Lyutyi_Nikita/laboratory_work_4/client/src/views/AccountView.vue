<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, errorMessage } from '../api.js'
import { account, canWrite, signOut } from '../auth.js'
import RecordDialog from '../components/RecordDialog.vue'

const router = useRouter()
const editor = ref(null)
const status = ref('')
const error = ref('')
const pending = ref(false)
const current = { name: 'current_password', label: 'Текущий пароль', type: 'password', autocomplete: 'current-password' }

function editEmail() {
  editor.value = {
    title: 'Изменить электронную почту',
    fields: [{ name: 'email', label: 'Электронная почта', type: 'email', required: false }],
    values: { email: account.value.email },
    save: async (values) => {
      const { data } = await api.patch('/auth/users/me/', { email: values.email ?? '' })
      account.value = { ...account.value, ...data }
    },
  }
}

function editUsername() {
  editor.value = {
    title: 'Изменить имя пользователя',
    fields: [{ name: 'new_username', label: 'Новое имя пользователя' }, current],
    save: async (values) => {
      await api.post('/auth/users/set_username/', { ...values, re_new_username: values.new_username })
      account.value = { ...account.value, username: values.new_username }
    },
  }
}

function editPassword() {
  editor.value = {
    title: 'Сменить пароль',
    fields: [
      current,
      { name: 'new_password', label: 'Новый пароль', type: 'password', autocomplete: 'new-password' },
      { name: 're_new_password', label: 'Повтор нового пароля', type: 'password', autocomplete: 'new-password', wide: true },
    ],
    save: (values) => {
      if (values.new_password !== values.re_new_password) throw new Error('Пароли должны совпадать.')
      return api.post('/auth/users/set_password/', values)
    },
  }
}

function saved() {
  editor.value = null
  status.value = 'Учётные данные сохранены.'
}

async function logout() {
  if (pending.value) return
  pending.value = true
  error.value = ''
  try {
    await signOut()
    await router.replace('/login')
  } catch (cause) {
    error.value = errorMessage(cause)
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="page-head"><h1>Учётная запись</h1></div>
  <v-alert v-if="status" type="success" variant="tonal" class="status">{{ status }}</v-alert>
  <v-alert v-if="error" type="error" variant="tonal" class="status">{{ error }}</v-alert>
  <v-card v-if="account" variant="outlined" class="panel stack">
    <dl class="details">
      <dt>Имя пользователя</dt><dd>{{ account.username }}</dd>
      <dt>Электронная почта</dt><dd>{{ account.email || 'Не указана' }}</dd>
      <dt>Режим работы</dt><dd>{{ canWrite ? 'Редактирование и просмотр' : 'Просмотр' }}</dd>
    </dl>
    <div class="action-row">
      <v-btn color="primary" variant="outlined" @click="editEmail">Изменить почту</v-btn>
      <v-btn color="primary" variant="outlined" @click="editUsername">Изменить имя</v-btn>
      <v-btn color="primary" variant="outlined" @click="editPassword">Сменить пароль</v-btn>
      <v-btn color="secondary" variant="text" :loading="pending" @click="logout">Выйти</v-btn>
    </div>
  </v-card>
  <RecordDialog v-if="editor" v-bind="editor" @close="editor = null" @saved="saved" />
</template>
