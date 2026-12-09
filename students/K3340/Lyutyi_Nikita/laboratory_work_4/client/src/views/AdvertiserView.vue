<script setup>
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { get } from '../api.js'
import { canWrite } from '../auth.js'
import { date } from '../format.js'
import { useLoad } from '../useLoad.js'
import DataGrid from '../components/DataGrid.vue'
import LoadStatus from '../components/LoadStatus.vue'

const id = useRoute().params.id
const { data, error, loading, load } = useLoad(() => get('advertisers', id))
const columns = [
  { key: 'id', title: 'Заявка' },
  { key: 'submitted_at', title: 'Дата подачи', format: (row) => date(row.submitted_at) },
  { key: 'contact_person', title: 'Контактное лицо' },
  { key: 'contact_phone', title: 'Телефон' },
  { key: 'contact_email', title: 'Электронная почта' },
]

onMounted(load)
</script>

<template>
  <RouterLink to="/advertisers" class="link back">Все рекламодатели</RouterLink>
  <div class="page-head">
    <h1>{{ data?.name || 'Рекламодатель' }}</h1>
    <v-btn v-if="canWrite && data" color="primary"
      :to="{ path: '/requests', query: { advertiser: id } }">Создать заявку</v-btn>
  </div>
  <LoadStatus :loading="loading" :error="error" @retry="load" />
  <section v-if="data" aria-labelledby="advertiser-requests">
    <h2 id="advertiser-requests" class="mb-3">Заявки рекламодателя</h2>
    <DataGrid :rows="data.requests" :columns="columns" empty="У рекламодателя пока нет заявок.">
      <template #cell-id="{ row }">
        <RouterLink class="link" :to="'/requests/' + row.id">№ {{ row.id }}</RouterLink>
      </template>
    </DataGrid>
  </section>
</template>
