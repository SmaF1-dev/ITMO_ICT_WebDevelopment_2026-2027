<script setup>
import { computed, onMounted, ref } from 'vue'
import { list, save } from '../api.js'
import { canWrite } from '../auth.js'
import { deleteDialog } from '../deleteDialog.js'
import { directoryData } from '../directories.js'
import { useLoad } from '../useLoad.js'
import DataGrid from '../components/DataGrid.vue'
import LoadStatus from '../components/LoadStatus.vue'
import RecordDialog from '../components/RecordDialog.vue'

const { resource } = defineProps({ resource: { type: String, required: true } })
const config = directoryData[resource]
const editor = ref(null)
const query = ref('')
const { data, loading, error, load } = useLoad(() => list(resource), [])
const rows = computed(() => {
  const needle = (query.value || '').trim().toLocaleLowerCase('ru')
  return data.value.filter((row) => config.nameOf(row).toLocaleLowerCase('ru').includes(needle))
})
const columns = computed(() => [
  ...config.columns,
  ...(canWrite.value ? [{ key: 'actions', title: 'Действия' }] : []),
])

function edit(row = null) {
  editor.value = {
    title: (row ? 'Редактировать ' : 'Добавить ') + config.singular,
    fields: config.fields,
    values: Object.fromEntries(config.fields.map(({ name }) => [name, row?.[name] ?? ''])),
    save: (values) => save(resource, values, row?.id),
  }
}

function refresh() {
  editor.value = null
  return load()
}

function deleteEntry(row) {
  editor.value = deleteDialog(resource, row.id, 'Удалить ' + config.singular + '?', config.nameOf(row))
}

onMounted(load)
</script>

<template>
  <div class="page-head">
    <h1>{{ config.title }}</h1>
    <v-btn v-if="canWrite" color="primary" @click="edit()">Добавить {{ config.singular }}</v-btn>
  </div>
  <v-card variant="outlined" class="panel">
    <v-text-field v-model="query" label="Поиск по названию или имени"
      variant="outlined" density="comfortable" hide-details clearable @click:clear="query = ''" />
  </v-card>
  <LoadStatus :loading="loading" :error="error" @retry="load" />
  <DataGrid :rows="rows" :columns="columns">
    <template #cell-name="{ row }">
      <RouterLink v-if="resource === 'advertisers'" class="link" :to="'/advertisers/' + row.id">{{ row.name }}</RouterLink>
      <span v-else>{{ row.name }}</span>
    </template>
    <template #cell-actions="{ row }">
      <v-btn color="primary" variant="text" size="small" :disabled="loading" @click="edit(row)">Редактировать</v-btn>
      <v-btn color="error" variant="text" size="small" :disabled="loading" @click="deleteEntry(row)">Удалить</v-btn>
    </template>
  </DataGrid>
  <RecordDialog v-if="editor" v-bind="editor" @close="editor = null" @saved="refresh" />
</template>
