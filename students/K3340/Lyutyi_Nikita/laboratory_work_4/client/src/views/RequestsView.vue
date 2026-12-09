<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { list, save } from '../api.js'
import { canWrite } from '../auth.js'
import { date, day, money, phases } from '../format.js'
import { requestFields } from '../requestFields.js'
import { useLoad } from '../useLoad.js'
import DataGrid from '../components/DataGrid.vue'
import LoadStatus from '../components/LoadStatus.vue'
import RecordDialog from '../components/RecordDialog.vue'
import StateLabel from '../components/StateLabel.vue'

const route = useRoute()
const router = useRouter()
const editor = ref(null)
const filters = reactive({ advertiser: null, from: '', to: '', status: null })
const statuses = Object.entries(phases).map(([value, [title]]) => ({ value, title }))
const { data, loading, error, load } = useLoad(async () => {
  const [requests, advertisers] = await Promise.all([list('requests'), list('advertisers')])
  return { requests, advertisers }
})

const advertisers = computed(() => data.value?.advertisers || [])
const advertiserNames = computed(() => new Map(advertisers.value.map(({ id, name }) => [id, name])))
const advertiserItems = computed(() => advertisers.value.map(({ id, name }) => ({ value: id, title: name })))
const badPeriod = computed(() => filters.from && filters.to && filters.from > filters.to)
const rows = computed(() => {
  if (badPeriod.value) return []
  return (data.value?.requests || []).filter((row) =>
    (filters.advertiser == null || row.advertiser === filters.advertiser) &&
    (!filters.status || row.status === filters.status) &&
    (!filters.from || day(row.submitted_at) >= filters.from) &&
    (!filters.to || day(row.submitted_at) <= filters.to))
})

const columns = [
  { key: 'id', title: 'Заявка' },
  { key: 'submitted_at', title: 'Дата подачи', format: (row) => date(row.submitted_at) },
  { key: 'advertiser', title: 'Рекламодатель', format: (row) => advertiserNames.value.get(row.advertiser) ?? '#' + row.advertiser },
  { key: 'contact_person', title: 'Контактное лицо' },
  { key: 'total', title: 'Стоимость', format: (row) => money(row.total) },
  { key: 'status', title: 'Состояние' },
]

function newRequest(preselected = null) {
  editor.value = {
    title: 'Новая заявка',
    fields: requestFields(advertisers.value),
    values: { advertiser: preselected, contact_person: '', contact_phone: '', contact_email: '' },
    save: (values) => save('requests', values),
  }
}

function openCreated(row) {
  editor.value = null
  return router.push('/requests/' + row.id)
}

onMounted(async () => {
  await load()
  const id = Number(route.query.advertiser)
  if (canWrite.value && advertiserNames.value.has(id)) newRequest(id)
})
</script>

<template>
  <div class="page-head">
    <h1>Заявки</h1>
    <v-btn v-if="canWrite" color="primary"
      :disabled="loading || !advertisers.length" @click="newRequest()">Создать заявку</v-btn>
  </div>
  <v-card variant="outlined" class="panel">
    <div class="filters">
      <v-select v-model="filters.advertiser" :items="advertiserItems" label="Рекламодатель"
        clearable variant="outlined" density="comfortable" hide-details />
      <v-select v-model="filters.status" :items="statuses" label="Состояние"
        clearable variant="outlined" density="comfortable" hide-details />
      <v-text-field v-model="filters.from" label="Дата подачи с" type="date"
        variant="outlined" density="comfortable" hide-details />
      <v-text-field v-model="filters.to" label="Дата подачи по" type="date"
        variant="outlined" density="comfortable" hide-details />
    </div>
    <p v-if="badPeriod" class="note" role="alert">Начало периода не может быть позже конца.</p>
  </v-card>
  <LoadStatus :loading="loading" :error="error" @retry="load" />
  <template v-if="data">
    <p v-if="canWrite && !advertisers.length" class="note">
      Для первой заявки <RouterLink class="link" to="/advertisers">добавьте рекламодателя</RouterLink>.
    </p>
    <DataGrid :rows="rows" :columns="columns" empty="Нет заявок по выбранным условиям.">
      <template #cell-id="{ row }">
        <RouterLink class="link" :to="'/requests/' + row.id">№ {{ row.id }}</RouterLink>
      </template>
      <template #cell-status="{ row }"><StateLabel :status="row.status" /></template>
    </DataGrid>
  </template>
  <RecordDialog v-if="editor" v-bind="editor" @close="editor = null" @saved="openCreated" />
</template>
