<script setup>
import { ref } from 'vue'
import { RouterView } from 'vue-router'
import { account, canWrite } from './auth.js'

const drawer = ref(null)
const links = [
  ['/requests', 'Заявки'],
  ['/advertisers', 'Рекламодатели'],
  ['/documents', 'Договоры и платежи'],
  ['/services', 'Прайс-лист'],
  ['/materials', 'Материалы'],
  ['/employees', 'Сотрудники'],
  ['/reports', 'Отчёты'],
]
</script>

<template>
  <v-app>
    <v-app-bar v-if="account" flat border="b" class="app-bar">
      <v-btn class="d-md-none" variant="text" aria-controls="app-navigation"
        :aria-expanded="Boolean(drawer)" @click="drawer = !drawer">Меню</v-btn>
      <span class="brand-name">Рекламное агентство "Луч"</span>
      <v-btn to="/account" class="account-link">
        {{ account.username }}
      </v-btn>
    </v-app-bar>

    <v-navigation-drawer v-if="account" id="app-navigation" v-model="drawer" :width="248" class="navigation">
      <v-list nav aria-label="Разделы приложения">
        <v-list-item
          v-for="[to, title] in links" :key="to"
          :to="to" :title="title" color="primary"
        />
      </v-list>
      <template #append>
        <div class="access-label">{{ canWrite ? 'Рабочее место сотрудника' : 'Режим просмотра' }}</div>
      </template>
    </v-navigation-drawer>

    <v-main>
      <div :class="account ? 'workspace' : 'unauthenticated'">
        <RouterView :key="$route.path" />
      </div>
    </v-main>
  </v-app>
</template>
