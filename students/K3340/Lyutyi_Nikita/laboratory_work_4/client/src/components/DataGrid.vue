<script setup>
defineProps({
  rows: { type: Array, required: true },
  columns: { type: Array, required: true },
  rowKey: { type: String, default: 'id' },
  empty: { type: String, default: 'Записей пока нет.' },
})
</script>

<template>
  <v-card variant="outlined" class="table-panel">
    <v-table v-if="rows.length">
      <thead>
        <tr><th v-for="column in columns" :key="column.key" scope="col">{{ column.title }}</th></tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in rows" :key="row[rowKey] ?? index">
          <td v-for="column in columns" :key="column.key">
            <slot :name="'cell-' + column.key" :row="row">
              {{ column.format ? column.format(row) : (row[column.key] ?? '-') }}
            </slot>
          </td>
        </tr>
      </tbody>
    </v-table>
    <p v-else class="empty">{{ empty }}</p>
  </v-card>
</template>
