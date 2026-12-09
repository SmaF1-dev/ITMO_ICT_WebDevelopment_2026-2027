<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { api, list } from '../api.js'
import { date, money } from '../format.js'
import { reports } from '../reports.js'
import { useLoad } from '../useLoad.js'
import DataGrid from '../components/DataGrid.vue'
import LoadStatus from '../components/LoadStatus.vue'

const reportKey = ref(reports[0].value)
const selected = computed(() => reports.find(({ value }) => value === reportKey.value))
const filters = reactive({ date_from: '', date_to: '', advertiser_id: null, year: '', quarter: null })
const quarters = [1, 2, 3, 4]
const isQuarterly = computed(() => reportKey.value === 'quarterly')
const badPeriod = computed(() => !isQuarterly.value && filters.date_from && filters.date_to && filters.date_from > filters.date_to)
const badQuarter = computed(() => isQuarterly.value && Boolean(filters.year) !== Boolean(filters.quarter))
const { data: advertisers, loading: fetchingAdvertisers, error: advertisersError, load: loadAdvertisers } =
  useLoad(() => list('advertisers'), [])
const advertiserItems = computed(() => advertisers.value.map((row) => ({ title: row.name, value: row.id })))

const { data, error, loading, load } = useLoad(async () => {
  const report = selected.value
  const fields = report.value === 'quarterly' ? ['year', 'quarter'] : ['date_from', 'date_to']
  if (report.value === 'advertiser-requests') fields.push('advertiser_id')
  const params = Object.fromEntries(fields.filter((key) => filters[key]).map((key) => [key, filters[key]]))
  const { data: result } = await api.get('/api/reports/' + report.value + '/', { params })
  return { report, result }
})

const rows = computed(() => isQuarterly.value ? data.value?.result.employees || [] : data.value?.result || [])

function showReport() {
  if (badPeriod.value || badQuarter.value) return
  return load()
}

watch(reportKey, () => {
  data.value = null
  Object.assign(filters, { date_from: '', date_to: '', advertiser_id: null, year: '', quarter: null })
  if (reportKey.value === 'advertiser-requests' && !advertisers.value.length) loadAdvertisers()
  showReport()
})

onMounted(showReport)
</script>

<template>
  <div class="page-head"><h1>Отчёты</h1></div>
  <v-card variant="outlined" class="panel">
    <form @submit.prevent="showReport">
      <v-select v-model="reportKey" :items="reports" label="Отчёт" variant="outlined" density="comfortable" />
      <p class="note">
        {{ isQuarterly ? 'По умолчанию выбран последний завершённый квартал.' : selected.period }}
      </p>
      <div v-if="isQuarterly" class="filters">
        <v-text-field v-model="filters.year" label="Год" type="number" min="2000" max="9998" variant="outlined" />
        <v-select v-model="filters.quarter" :items="quarters" label="Квартал" clearable variant="outlined" />
      </div>
      <div v-else class="filters">
        <v-text-field v-model="filters.date_from" label="С даты" type="date" variant="outlined" />
        <v-text-field v-model="filters.date_to" label="По дату" type="date" variant="outlined" />
        <v-select v-if="reportKey === 'advertiser-requests'" v-model="filters.advertiser_id"
          :items="advertiserItems" :loading="fetchingAdvertisers" label="Рекламодатель" clearable variant="outlined" />
      </div>
      <p v-if="badPeriod" class="note" role="alert">Начало периода не может быть позже конца.</p>
      <p v-if="badQuarter" class="note" role="alert">Укажите год и квартал или оставьте оба поля пустыми.</p>
      <v-btn type="submit" color="primary" :disabled="Boolean(badPeriod || badQuarter)" :loading="loading">Сформировать отчёт</v-btn>
    </form>
  </v-card>
  <LoadStatus v-if="reportKey === 'advertiser-requests'"
    :loading="fetchingAdvertisers" :error="advertisersError" @retry="loadAdvertisers" />
  <LoadStatus :loading="loading" :error="error" @retry="showReport" />
  <template v-if="data && data.report.value === reportKey">
    <p v-if="isQuarterly" class="summary mb-3">
      {{ data.result.quarter }} квартал {{ data.result.year }} года, с {{ date(data.result.start_date) }}.
      Итого <strong>{{ money(data.result.total) }}</strong>
    </p>
    <DataGrid :rows="rows" :columns="data.report.columns" :row-key="data.report.key || 'id'"
      empty="За выбранный период записей нет.">
      <template #cell-request_id="{ row }">
        <RouterLink class="link" :to="'/requests/' + row.request_id">№ {{ row.request_id }}</RouterLink>
      </template>
    </DataGrid>
  </template>
</template>
