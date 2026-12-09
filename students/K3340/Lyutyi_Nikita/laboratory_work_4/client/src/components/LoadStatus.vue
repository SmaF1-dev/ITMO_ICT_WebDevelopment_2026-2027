<script setup>
defineProps({
  loading: Boolean,
  error: String,
})
defineEmits(['retry'])
</script>

<template>
  <v-progress-linear v-if="loading" indeterminate color="primary" class="status" aria-label="Загрузка" />
  <v-alert v-else-if="error" type="error" variant="tonal" class="status">
    {{ error }}
    <v-btn variant="text" size="small" @click="$emit('retry')">Повторить</v-btn>
  </v-alert>
</template>
