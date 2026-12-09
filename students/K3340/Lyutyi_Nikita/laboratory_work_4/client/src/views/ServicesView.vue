<script setup>
import { computed, onMounted, ref } from 'vue'
import { list, save } from '../api.js'
import { canWrite } from '../auth.js'
import { deleteDialog } from '../deleteDialog.js'
import { money } from '../format.js'
import { serviceFields } from '../serviceFields.js'
import { useLoad } from '../useLoad.js'
import DataGrid from '../components/DataGrid.vue'
import LoadStatus from '../components/LoadStatus.vue'
import RecordDialog from '../components/RecordDialog.vue'

const editor = ref(null)
const categoryFilter = ref(null)
const { data, error, loading, load } = useLoad(async () => {
  const [categories, services] = await Promise.all([list('categories'), list('services')])
  return { categories, services }
}, { categories: [], services: [] })

const categoryItems = computed(() => data.value.categories.map((row) => ({ title: row.name, value: row.id })))
const groups = computed(() => data.value.categories
  .filter((category) => categoryFilter.value == null || categoryFilter.value === category.id)
  .map((category) => ({ ...category, services: data.value.services.filter((row) => row.category === category.id) })))
const columns = [
  { key: 'name', title: 'Услуга' },
  { key: 'unit', title: 'Единица измерения' },
  { key: 'current_price', title: 'Текущая цена', format: (row) => money(row.current_price) },
]

function editCategory(category = null) {
  editor.value = {
    title: category ? 'Редактировать категорию' : 'Добавить категорию',
    fields: [{ name: 'name', label: 'Название категории', maxlength: 150, wide: true }],
    values: { name: category?.name ?? '' },
    save: (values) => save('categories', values, category?.id),
  }
}

function addService() {
  editor.value = {
    title: 'Добавить услугу',
    fields: serviceFields(data.value.categories),
    values: { category: categoryFilter.value, name: '', unit: '', current_price: '' },
    save: (values) => save('services', values),
  }
}

async function refresh() {
  editor.value = null
  await load()
  if (categoryFilter.value != null && !data.value.categories.some((row) => row.id === categoryFilter.value)) {
    categoryFilter.value = null
  }
}

function deleteCategory(category) {
  editor.value = deleteDialog(
    'categories', category.id, 'Удалить категорию?',
    category.name + '. Категорию можно удалить после удаления её услуг.',
  )
}

onMounted(load)
</script>

<template>
  <div class="page-head">
    <h1>Прайс-лист</h1>
    <div v-if="canWrite" class="action-row">
      <v-btn variant="outlined" color="primary" @click="editCategory()">Добавить категорию</v-btn>
      <v-btn color="primary" :disabled="loading || !data.categories.length"
        @click="addService">Добавить услугу</v-btn>
    </div>
  </div>
  <v-card v-if="categoryItems.length" variant="outlined" class="panel">
    <v-select v-model="categoryFilter" :items="categoryItems" label="Категория" clearable
      variant="outlined" density="comfortable" hide-details />
  </v-card>
  <LoadStatus :loading="loading" :error="error" @retry="load" />
  <p v-if="!groups.length && !loading && !error" class="note">Категорий пока нет.</p>
  <section v-for="group in groups" :key="group.id" class="mb-5">
    <div class="section-head">
      <h2>{{ group.name }}</h2>
      <div v-if="canWrite" class="action-row">
        <v-btn color="primary" variant="text" size="small" @click="editCategory(group)">Редактировать категорию</v-btn>
        <v-btn color="error" variant="text" size="small" :disabled="loading" @click="deleteCategory(group)">Удалить категорию</v-btn>
      </div>
    </div>
    <DataGrid :rows="group.services" :columns="columns" empty="В категории пока нет услуг.">
      <template #cell-name="{ row }">
        <RouterLink class="link" :to="'/services/' + row.id">{{ row.name }}</RouterLink>
      </template>
    </DataGrid>
  </section>
  <RecordDialog v-if="editor" v-bind="editor" @close="editor = null" @saved="refresh" />
</template>
