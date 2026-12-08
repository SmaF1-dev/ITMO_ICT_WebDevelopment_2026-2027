<script setup>
import { reactive } from 'vue'

defineProps({
  professions: { type: Array, required: true },
  skills: { type: Array, required: true },
  disabled: Boolean,
  saving: Boolean,
})

const emit = defineEmits(['create'])
const form = reactive({
  name: '',
  level: 1,
  profession: '',
  skills: [],
})

function submit() {
  emit('create', {
    name: form.name.trim(),
    level: form.level,
    profession: form.profession,
    skills: [...form.skills],
  })
}
</script>

<template>
  <form @submit.prevent="submit">
    <fieldset :disabled="disabled">
      <div class="form-fields">
        <label>
          Имя
          <input
            v-model.trim="form.name"
            type="text"
            required
            maxlength="120"
            pattern=".*\S.*"
            title="Введите хотя бы один непробельный символ"
          >
        </label>
        <label>
          Уровень
          <input v-model.number="form.level" type="number" min="1" max="2147483647" required>
        </label>
        <label>
          Профессия
          <select v-model="form.profession" required>
            <option disabled value="">Выбери профессию</option>
            <option v-for="profession in professions" :key="profession.id" :value="profession.id">
              {{ profession.title }}
            </option>
          </select>
        </label>
        <fieldset v-if="skills.length" class="skill-options">
          <legend>Навыки</legend>
          <label v-for="skill in skills" :key="skill.id">
            <input v-model="form.skills" type="checkbox" :value="skill.id">
            {{ skill.title }}
          </label>
        </fieldset>
        <button type="submit">{{ saving ? 'Сохранение...' : 'Создать' }}</button>
      </div>
    </fieldset>
  </form>
</template>
