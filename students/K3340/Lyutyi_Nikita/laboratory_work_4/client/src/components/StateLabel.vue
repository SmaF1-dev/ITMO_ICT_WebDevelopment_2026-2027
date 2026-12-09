<script setup>
import { phases } from '../format.js'

defineProps({ status: { type: String, required: true } })
</script>

<template>
  <v-chip :color="phases[status][1]" size="small" variant="tonal">{{ phases[status][0] }}</v-chip>
</template>
