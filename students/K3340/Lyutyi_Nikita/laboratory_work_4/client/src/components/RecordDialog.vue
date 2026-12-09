<script setup>
import { ref } from 'vue'
import { errorMessage } from '../api.js'

const props = defineProps({
  title: { type: String, required: true },
  fields: { type: Array, default: () => [] },
  values: { type: Object, default: () => ({}) },
  save: { type: Function, required: true },
  button: { type: String, default: 'Сохранить' },
  color: { type: String, default: 'primary' },
  message: { type: String, default: '' },
})
const emit = defineEmits(['close', 'saved'])
const draft = ref({ ...props.values })
const pending = ref(false)
const error = ref('')

function update(field, value) {
  draft.value[field.name] = value
  field.change?.(draft.value, value)
}

async function submit() {
  if (pending.value) return
  const values = { ...draft.value }
  for (const field of props.fields) {
    if (typeof values[field.name] === 'string' && field.type !== 'password') {
      values[field.name] = values[field.name].trim()
    }
    const value = values[field.name]
    if (field.required !== false && (value == null || value === '')) {
      error.value = 'Заполните поле "' + field.label + '".'
      return
    }
  }

  error.value = ''
  pending.value = true
  try {
    const saved = await props.save(values)
    emit('saved', saved)
  } catch (cause) {
    error.value = errorMessage(cause)
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <v-dialog :model-value="true" max-width="640" persistent aria-labelledby="editor-title">
    <v-card class="dialog-card">
      <h2 id="editor-title">{{ title }}</h2>
      <p v-if="message" class="note">{{ message }}</p>
      <v-alert v-if="error" type="error" variant="tonal" class="status">{{ error }}</v-alert>
      <form @submit.prevent="submit">
        <div class="fields-grid">
          <template v-for="field in fields" :key="field.name">
            <v-select
              v-if="field.items"
              :label="field.label"
              :items="field.items"
              :model-value="draft[field.name]"
              :disabled="pending || field.disabled"
              :class="{ wide: field.wide }"
              :aria-required="field.required !== false"
              variant="outlined" density="comfortable"
              @update:model-value="update(field, $event)"
            />
            <v-textarea
              v-else-if="field.type === 'textarea'"
              :label="field.label" v-model="draft[field.name]"
              :disabled="pending || field.disabled"
              :required="field.required !== false"
              variant="outlined" rows="3" class="wide"
            />
            <v-text-field
              v-else
              v-model="draft[field.name]"
              :label="field.label"
              :type="field.type || 'text'"
              :min="field.min"
              :step="field.step"
              :autocomplete="field.autocomplete"
              :maxlength="field.maxlength"
              :class="{ wide: field.wide }"
              :disabled="pending || field.disabled"
              :required="field.required !== false"
              variant="outlined" density="comfortable"
            />
          </template>
        </div>
        <div class="action-row dialog-actions">
          <v-btn type="button" variant="text" :disabled="pending" @click="emit('close')">Отмена</v-btn>
          <v-btn type="submit" :color="color" :loading="pending">{{ button }}</v-btn>
        </div>
      </form>
    </v-card>
  </v-dialog>
</template>
