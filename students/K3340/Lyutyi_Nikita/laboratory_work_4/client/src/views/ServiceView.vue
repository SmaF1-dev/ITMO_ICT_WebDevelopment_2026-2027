<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { get, list, save } from '../api.js'
import { canWrite } from '../auth.js'
import { deleteDialog } from '../deleteDialog.js'
import { labelWithUnit, money } from '../format.js'
import { serviceFields } from '../serviceFields.js'
import { useLoad } from '../useLoad.js'
import DataGrid from '../components/DataGrid.vue'
import LoadStatus from '../components/LoadStatus.vue'
import RecordDialog from '../components/RecordDialog.vue'

const id = useRoute().params.id
const router = useRouter()
const editor = ref(null)
const deletion = ref(null)
const { data, error, loading, load } = useLoad(async () => {
  const [service, categories, materials] = await Promise.all([
    get('services', id), list('categories'), list('materials'),
  ])
  return { service, categories, materials }
})
const category = computed(() => data.value?.categories.find((row) => row.id === data.value.service.category))
const norms = computed(() => (data.value?.service.norms || []).map((row) => ({ ...row, id: row.material.id })))
const available = computed(() => (data.value?.materials || []).filter((row) => !norms.value.some((norm) => norm.id === row.id)))
const columns = computed(() => [
  { key: 'material', title: 'Материал', format: (row) => row.material.name },
  { key: 'quantity_per_unit', title: 'Расход на единицу услуги', format: (row) => row.quantity_per_unit + ' ' + row.material.unit },
  ...(canWrite.value ? [{ key: 'actions', title: 'Действия' }] : []),
])

function editService() {
  const { category, name, unit, current_price } = data.value.service
  editor.value = {
    title: 'Редактировать услугу',
    fields: serviceFields(data.value.categories),
    values: { category, name, unit, current_price },
    save: (values) => save('services', values, id),
  }
}

function editNorm(norm = null) {
  const items = (norm ? [norm.material] : available.value).map((row) => ({
    title: labelWithUnit(row.name, row.unit), value: row.id,
  }))
  editor.value = {
    title: norm ? 'Изменить норму расхода' : 'Добавить норму расхода',
    fields: [
      { name: 'material', label: 'Материал', items, wide: true, disabled: Boolean(norm) },
      { name: 'quantity_per_unit', label: 'Расход на единицу услуги', type: 'number', min: '0.001', step: '0.001', wide: true },
    ],
    values: { material: norm?.id ?? null, quantity_per_unit: norm?.quantity_per_unit ?? '' },
    save: ({ material, quantity_per_unit }) => norm
      ? save('material-norms', { quantity_per_unit }, id + '-' + norm.id)
      : save('material-norms', { service: Number(id), material, quantity_per_unit }),
  }
}

function refresh() {
  editor.value = null
  return load()
}

function deleteService() {
  deletion.value = deleteDialog(
    'services', id, 'Удалить услугу?',
    data.value.service.name + '. Нормы расхода этой услуги тоже удалятся. Услугу, связанную со строкой работ, можно удалить после удаления этой строки.',
  )
}

function deleteNorm(norm) {
  editor.value = deleteDialog('material-norms', id + '-' + norm.id, 'Удалить норму расхода?', norm.material.name)
}

onMounted(load)
</script>

<template>
  <RouterLink class="link back" to="/services">К прайс-листу</RouterLink>
  <div class="page-head">
    <h1>{{ data?.service.name || 'Услуга' }}</h1>
    <div v-if="canWrite && data" class="action-row">
      <v-btn color="primary" variant="outlined" :disabled="loading" @click="editService">Редактировать услугу</v-btn>
      <v-btn color="error" variant="text" :disabled="loading" @click="deleteService">Удалить услугу</v-btn>
    </div>
  </div>
  <LoadStatus :loading="loading" :error="error" @retry="load" />
  <template v-if="data">
    <v-card variant="outlined" class="panel">
      <dl class="details">
        <dt>Категория</dt><dd>{{ category?.name }}</dd>
        <dt>Единица измерения</dt><dd>{{ data.service.unit }}</dd>
        <dt>Текущая цена</dt><dd>{{ money(data.service.current_price) }}</dd>
      </dl>
    </v-card>
    <section aria-labelledby="norms-title">
      <div class="section-head">
        <h2 id="norms-title">Нормы расхода материалов</h2>
        <v-btn v-if="canWrite" color="primary"
          :disabled="loading || !available.length" @click="editNorm()">Добавить норму</v-btn>
      </div>
      <p v-if="canWrite && !data.materials.length" class="note">
        Сначала добавьте запись в справочник <RouterLink class="link" to="/materials">материалов</RouterLink>.
      </p>
      <DataGrid :rows="norms" :columns="columns" empty="Для услуги пока нет норм расхода.">
        <template #cell-actions="{ row }">
          <v-btn color="primary" variant="text" size="small" :disabled="loading" @click="editNorm(row)">Изменить</v-btn>
          <v-btn color="error" variant="text" size="small" :disabled="loading" @click="deleteNorm(row)">Удалить норму</v-btn>
        </template>
      </DataGrid>
    </section>
  </template>
  <RecordDialog v-if="editor" v-bind="editor" @close="editor = null" @saved="refresh" />
  <RecordDialog v-if="deletion" v-bind="deletion" @close="deletion = null" @saved="router.replace('/services')" />
</template>
