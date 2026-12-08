<script setup>
import { onMounted, ref } from 'vue'
import { createWarrior, getWarriorData } from '../api.js'
import WarriorForm from '../components/WarriorForm.vue'
import WarriorList from '../components/WarriorList.vue'

const warriors = ref([])
const professions = ref([])
const skills = ref([])
const loading = ref(false)
const loaded = ref(false)
const saving = ref(false)
const loadError = ref('')
const saveError = ref('')
const createdWarrior = ref(null)

async function load() {
  if (loading.value || saving.value) return

  loading.value = true
  loadError.value = ''
  try {
    const data = await getWarriorData()
    warriors.value = data.warriors
    professions.value = data.professions
    skills.value = data.skills
    loaded.value = true
  } catch {
    loadError.value = 'Не удалось загрузить данные. Проверь, запущен ли учебный API, и повтори запрос.'
  } finally {
    loading.value = false
  }
}

async function save(warrior) {
  if (loading.value || saving.value) return

  saving.value = true
  saveError.value = ''
  try {
    const savedWarrior = await createWarrior(warrior)
    warriors.value.push(savedWarrior)
    createdWarrior.value = savedWarrior
  } catch (error) {
    saveError.value = error.response?.status === 400
      ? 'Сервер отклонил данные. Проверь поля формы и обнови список, если справочник изменился.'
      : 'Не удалось подтвердить создание персонажа. Обнови список перед повторной отправкой.'
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <h1>Персонажи</h1>
  <div class="warriors-layout">
    <section aria-labelledby="create-heading">
      <h2 id="create-heading">Новый персонаж</h2>
      <p v-if="loaded && !professions.length">
        Добавь профессию в учебном API, затем обнови список.
      </p>
      <WarriorForm
        :key="createdWarrior?.id"
        :professions="professions"
        :skills="skills"
        :disabled="loading || saving || !professions.length"
        :saving="saving"
        @create="save"
      />
      <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>
      <p v-else-if="createdWarrior && !saving" role="status">Персонаж «{{ createdWarrior.name }}» создан.</p>
    </section>
    <section aria-labelledby="list-heading">
      <div class="section-header">
        <h2 id="list-heading">Список персонажей</h2>
        <button class="secondary" :disabled="loading || saving" type="button" @click="load">
          Обновить список
        </button>
      </div>
      <p v-if="loading" role="status">Загрузка...</p>
      <p v-if="loadError" class="error" role="alert">{{ loadError }}</p>
      <WarriorList v-if="loaded" :warriors="warriors" />
    </section>
  </div>
</template>
